/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

async function main() {
  console.log("Memulai seeding basis data InvoiceKu...");

  // 1. Bersihkan data lama jika ada (opsional)
  await prisma.auditLog.deleteMany({});
  await prisma.catalogItem.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.invoiceItem.deleteMany({});
  await prisma.invoice.deleteMany({});
  await prisma.project.deleteMany({});
  await prisma.bankAccount.deleteMany({});
  await prisma.client.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.tenant.deleteMany({});

  // 2. Buat Tenant Khusus Super Admin Platform (SRS Bab 2.4)
  const platformTenant = await prisma.tenant.create({
    data: {
      id: "tenant-superadmin-001",
      name: "PT Microdata Platform Admin",
      slug: "platform-admin",
      businessType: "Platform SaaS",
      subscriptionPlan: "ENTERPRISE",
      monthlyInvoiceQuota: 99999,
      logoUrl: "/icon.svg",
    },
  });

  const superAdminHash = await bcrypt.hash("superadmin123", 12);
  const superAdminUser = await prisma.user.create({
    data: {
      id: "user-superadmin-001",
      tenantId: platformTenant.id,
      name: "Super Admin Microdata",
      email: "superadmin@microdata.id",
      passwordHash: superAdminHash,
      role: "SUPER_ADMIN",
    },
  });
  console.log("User Super Admin dibuat:", superAdminUser.email);

  // 2b. Buat Tenant Utama (PT Microdata Indonesia - SRS Bab 1 & 7)
  const tenant = await prisma.tenant.create({
    data: {
      id: "tenant-microdata-001",
      name: "PT Microdata Indonesia",
      slug: "microdata",
      businessType: "Digital Agency",
      subscriptionPlan: "PRO",
      monthlyInvoiceQuota: 250,
      logoUrl: "/icon.svg",
    },
  });
  console.log("Tenant dibuat:", tenant.name);

  // 2c. Buat Akun Pengguna Utama (Admin/Owner)
  const passwordHash = await bcrypt.hash("password123", 10);
  const defaultUser = await prisma.user.create({
    data: {
      id: "user-admin-001",
      tenantId: tenant.id,
      name: "Admin Microdata",
      email: "admin@microdata.id",
      passwordHash,
      role: "OWNER",
    },
  });
  console.log("User Admin dibuat:", defaultUser.email);

  // 3. Buat Rekening Bank Pembayaran Manual (SRS FR-03)
  const bca = await prisma.bankAccount.create({
    data: {
      id: "bank-bca-001",
      tenantId: tenant.id,
      bankName: "Bank Central Asia (BCA)",
      accountNumber: "8410294821",
      accountHolder: "PT MICRODATA INDONESIA",
      isActive: true,
    },
  });

  const mandiri = await prisma.bankAccount.create({
    data: {
      id: "bank-mandiri-002",
      tenantId: tenant.id,
      bankName: "Bank Mandiri",
      accountNumber: "1310029384721",
      accountHolder: "PT MICRODATA INDONESIA",
      isActive: true,
    },
  });
  console.log("Rekening Bank dibuat: BCA & Mandiri");

  // 4. Buat Master Data Pelanggan (SRS FR-05)
  const clientBali = await prisma.client.create({
    data: {
      id: "client-bali-001",
      tenantId: tenant.id,
      name: "Ahmad Fauzi",
      companyName: "Studio Kreatif Bali",
      email: "ahmad@studiokreatif.id",
      phone: "+6281234567890",
      address: "Jl. Sunset Road No. 88, Kuta, Bali",
    },
  });

  const clientMaju = await prisma.client.create({
    data: {
      id: "client-maju-002",
      tenantId: tenant.id,
      name: "Budi Santoso",
      companyName: "PT Maju Bersama",
      email: "budi@majubersama.co.id",
      phone: "+6281987654321",
      address: "Gedung Cyber 2 Lt. 15, Jl. HR Rasuna Said, Jakarta",
    },
  });

  const clientKopi = await prisma.client.create({
    data: {
      id: "client-kopi-003",
      tenantId: tenant.id,
      name: "Citra Lestari",
      companyName: "Kopi Dapur App",
      email: "citra@kopidapur.id",
      phone: "+6285712349876",
      address: "Jl. Riau No. 12, Bandung, Jawa Barat",
    },
  });
  console.log("3 Klien dibuat.");

  // 5. Buat Sampel Invoice
  // Invoice 1: Mode Jasa (Service) - Status VIEWED
  await prisma.invoice.create({
    data: {
      id: "inv-001",
      tenantId: tenant.id,
      clientId: clientBali.id,
      bankAccountId: bca.id,
      invoiceNumber: "INV/2026/11/012",
      publicToken: "a4f89d30-b19e-4e6a-93f5-7c3902f8319e",
      invoiceMode: "service",
      status: "VIEWED",
      issueDate: new Date("2026-11-20"),
      dueDate: new Date("2026-11-30"),
      subtotal: 4500000,
      discountAmount: 0,
      taxEnabled: false,
      taxRate: 0,
      taxAmount: 0,
      totalAmount: 4500000,
      paidAmount: 0,
      viewedAt: new Date("2026-11-21T09:30:00Z"),
      items: {
        create: [
          {
            title: "Desain UI/UX & High-Fidelity Prototype",
            description: "Pengerjaan 12 Halaman User Flow Mobile & Desktop",
            quantity: 1,
            unit: "paket",
            unitPrice: 4500000,
            discountPercent: 0,
            amount: 4500000,
          },
        ],
      },
    },
  });

  // Invoice 2: Mode Proyek/Termin - Status PENDING_VERIFICATION (Ada Bukti Bayar)
  await prisma.invoice.create({
    data: {
      id: "inv-002",
      tenantId: tenant.id,
      clientId: clientMaju.id,
      bankAccountId: mandiri.id,
      invoiceNumber: "INV/2026/11/011",
      publicToken: "b5g91e41-c20f-5f7b-04g6-8d4013g9420f",
      invoiceMode: "project_milestone",
      status: "PENDING_VERIFICATION",
      issueDate: new Date("2026-11-10"),
      dueDate: new Date("2026-11-25"),
      subtotal: 12000000,
      discountAmount: 0,
      taxEnabled: true,
      taxRate: 11,
      taxAmount: 1320000,
      totalAmount: 13320000,
      paidAmount: 0,
      projectName: "Aplikasi ERP Distribusi",
      contractTotal: 40000000,
      items: {
        create: [
          {
            title: "Termin 1 (DP 30%) - Analisis & Arsitektur",
            description: "Penyusunan SRS, ERD, dan setup infrastruktur cloud",
            quantity: 1,
            unit: "termin",
            unitPrice: 12000000,
            discountPercent: 0,
            amount: 12000000,
          },
        ],
      },
      payments: {
        create: [
          {
            amount: 13320000,
            paymentDate: new Date("2026-11-24"),
            senderBankName: "Bank Mandiri",
            senderAccountName: "PT MAJU BERSAMA",
            proofMinioPath: "proofs/mandiri-transfer-inv011.jpg",
            verificationStatus: "PENDING",
          },
        ],
      },
    },
  });

  // Invoice 3: Mode Produk - Status PAID
  await prisma.invoice.create({
    data: {
      id: "inv-003",
      tenantId: tenant.id,
      clientId: clientKopi.id,
      bankAccountId: bca.id,
      invoiceNumber: "INV/2026/11/010",
      publicToken: "c6h02f52-d31g-6g8c-15h7-9e5124h0531g",
      invoiceMode: "product",
      status: "PAID",
      issueDate: new Date("2026-11-05"),
      dueDate: new Date("2026-11-20"),
      subtotal: 2750000,
      discountAmount: 0,
      taxEnabled: false,
      taxRate: 0,
      taxAmount: 0,
      totalAmount: 2750000,
      paidAmount: 2750000,
      items: {
        create: [
          {
            title: "Biji Kopi Arabika House Blend (10kg)",
            description: "Roast level medium, kemasan zipper valve",
            quantity: 10,
            unit: "kg",
            unitPrice: 275000,
            discountPercent: 0,
            amount: 2750000,
          },
        ],
      },
      payments: {
        create: [
          {
            amount: 2750000,
            paymentDate: new Date("2026-11-18"),
            senderBankName: "BCA",
            senderAccountName: "Citra Lestari",
            proofMinioPath: "proofs/bca-transfer-inv010.jpg",
            verificationStatus: "VERIFIED",
            verifiedAt: new Date("2026-11-18T14:20:00Z"),
          },
        ],
      },
    },
  });

  // Invoice 4: Mode Jasa - Status OVERDUE
  await prisma.invoice.create({
    data: {
      id: "inv-004",
      tenantId: tenant.id,
      clientId: clientBali.id,
      bankAccountId: bca.id,
      invoiceNumber: "INV/2026/11/009",
      publicToken: "d7i13g63-e42h-7h9d-26i8-0f6235i1642h",
      invoiceMode: "service",
      status: "OVERDUE",
      issueDate: new Date("2026-11-01"),
      dueDate: new Date("2026-11-15"),
      subtotal: 1800000,
      discountAmount: 0,
      taxEnabled: false,
      taxRate: 0,
      taxAmount: 0,
      totalAmount: 1800000,
      paidAmount: 0,
      items: {
        create: [
          {
            title: "Maintenance & Security Patching Server (November 2026)",
            description: "Backup database, upgrade kernel Linux, SSL renewal",
            quantity: 1,
            unit: "paket",
            unitPrice: 1800000,
            discountPercent: 0,
            amount: 1800000,
          },
        ],
      },
    },
  });

  console.log("Seeding selesai! 4 Invoice berhasil dibuat.");
}

main()
  .catch((e) => {
    console.error("Gagal melakukan seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
