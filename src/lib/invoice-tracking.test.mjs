import assert from "node:assert/strict";
import test from "node:test";
import {
  getDaysOverdue,
  hasOutstanding,
  isDueToday,
} from "./invoice-tracking.ts";

const now = new Date(2026, 11, 11, 14, 0);

test("due-today filter only includes unpaid invoices due on the current local date", () => {
  const invoice = {
    status: "SENT",
    totalAmount: "100.00",
    paidAmount: "0.00",
    dueDate: new Date(2026, 11, 11, 0, 0),
  };

  assert.equal(isDueToday(invoice, now), true);
  assert.equal(isDueToday({ ...invoice, status: "PAID" }, now), false);
  assert.equal(
    isDueToday(
      { ...invoice, dueDate: new Date(2026, 11, 10, 0, 0) },
      now,
    ),
    false,
  );
});

test("overdue days are non-negative and paid invoices have no outstanding balance", () => {
  assert.equal(getDaysOverdue(new Date(2026, 11, 8), now), 3);
  assert.equal(getDaysOverdue(new Date(2026, 11, 12), now), 0);
  assert.equal(
    hasOutstanding({
      status: "PAID",
      totalAmount: "100.00",
      paidAmount: "100.00",
      dueDate: now,
    }),
    false,
  );
});
