import assert from "node:assert/strict";
import test from "node:test";
import { Prisma } from "@prisma/client";
import {
  parseManualPaymentAmount,
  validateManualPaymentAmount,
} from "./payment-validation.ts";

test("manual payment amount accepts positive values with at most two decimals", () => {
  assert.equal(parseManualPaymentAmount("12500.50").toFixed(2), "12500.50");
  assert.equal(parseManualPaymentAmount(12500)?.toFixed(2), "12500.00");
  assert.equal(parseManualPaymentAmount("1.234"), null);
  assert.equal(parseManualPaymentAmount("-1"), null);
  assert.equal(parseManualPaymentAmount("0"), null);
});

test("manual payment amount cannot exceed an open invoice balance", () => {
  const remaining = new Prisma.Decimal("100.00");
  assert.equal(
    validateManualPaymentAmount(
      new Prisma.Decimal("100.00"),
      remaining,
      "PARTIAL",
    ),
    null,
  );
  assert.equal(
    validateManualPaymentAmount(
      new Prisma.Decimal("100.01"),
      remaining,
      "PARTIAL",
    )?.status,
    400,
  );
  assert.equal(
    validateManualPaymentAmount(
      new Prisma.Decimal("1.00"),
      new Prisma.Decimal("0.00"),
      "PAID",
    )?.status,
    409,
  );
  assert.equal(
    validateManualPaymentAmount(
      new Prisma.Decimal("1.00"),
      remaining,
      "VOID",
    )?.status,
    409,
  );
});
