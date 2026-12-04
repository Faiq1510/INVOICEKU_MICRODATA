import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { hash } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { createSession } from "@/lib/auth";

const registerSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").optional(),
  companyName: z.string().min(2, "Nama usaha minimal 2 karakter").optional(),
  ownerName: z.string().min(2, "Nama pemilik minimal 2 karakter").optional(),
  businessType: z.string().max(60).optional(),
  slug: z
    .string()
    .min(3, "Slug minimal 3 karakter")
    .regex(/^[a-z0-9-]+$/, "Hanya huruf kecil, angka, dan tanda -")
    .optional(),
  email: z.string().trim().toLowerCase().email("Format email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
})
  .refine((data) => Boolean(data.companyName || data.name), {
    path: ["companyName"],
    message: "Nama usaha wajib diisi",
  })
  .refine((data) => Boolean(data.ownerName || data.name), {
    path: ["ownerName"],
    message: "Nama pemilik wajib diisi",
  });

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = registerSchema.parse(body);
    const tenantName = data.companyName || data.name;
    const ownerName = data.ownerName || data.name;
    if (!tenantName || !ownerName) {
      return NextResponse.json(
        { error: "Nama usaha dan nama pemilik wajib diisi" },
        { status: 400 },
      );
    }
    const slugBase =
      tenantName
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 40) || "business";
    const slug = data.slug || `${slugBase}-${randomUUID().slice(0, 8)}`;

    // Cek duplikat email & slug
    const [existingEmail, existingSlug] = await Promise.all([
      prisma.user.findUnique({ where: { email: data.email } }),
      prisma.tenant.findUnique({ where: { slug } }),
    ]);

    if (existingEmail) {
      return NextResponse.json(
        { error: "Email sudah terdaftar" },
        { status: 400 }
      );
    }
    if (existingSlug) {
      return NextResponse.json(
        { error: "Slug sudah digunakan, coba yang lain" },
        { status: 400 }
      );
    }

    const passwordHash = await hash(data.password, 12);

    // Buat Tenant + User dalam satu transaksi
    const { tenant, user } = await prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: tenantName,
          slug,
          businessType: data.businessType?.trim() || null,
        },
      });
      const user = await tx.user.create({
        data: {
          tenantId: tenant.id,
          name: ownerName,
          email: data.email,
          passwordHash,
          role: "OWNER",
        },
      });
      return { tenant, user };
    });

    // Buat session JWT
    const token = await createSession({
      userId: user.id,
      tenantId: tenant.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const response = NextResponse.json(
      { success: true, message: "Akun berhasil dibuat" },
      { status: 201 }
    );
    response.cookies.set("ik_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 hari
      path: "/",
    });
    return response;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message || "Input tidak valid" },
        { status: 400 }
      );
    }
    console.error("[REGISTER]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}
