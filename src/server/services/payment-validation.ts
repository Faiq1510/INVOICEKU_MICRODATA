import { Prisma } from "@prisma/client";

export function parseManualPaymentAmount(value: unknown): Prisma.Decimal | null {
  const raw =
    typeof value === "number"
      ? String(value)
      : typeof value === "string"
        ? value.trim()
        : "";

  if (!/^\d+(?:\.\d{1,2})?$/.test(raw)) return null;

  const amount = new Prisma.Decimal(raw);
  return amount.greaterThan(0) ? amount : null;
}

export function validateManualPaymentAmount(
  amount: Prisma.Decimal,
  remaining: Prisma.Decimal,
  invoiceStatus: string,
) {
  if (invoiceStatus === "VOID") {
    return {
      message: "Invoice yang dibatalkan tidak dapat menerima pembayaran",
      status: 409,
    };
  }
  if (!remaining.greaterThan(0)) {
    return { message: "Invoice sudah lunas", status: 409 };
  }
  if (amount.greaterThan(remaining)) {
    return {
      message: "Nominal pembayaran melebihi sisa tagihan",
      status: 400,
    };
  }

  return null;
}
