type TrackingInvoice = {
  status: string;
  totalAmount: number | string;
  paidAmount: number | string;
  dueDate: string | Date;
};

export function hasOutstanding(invoice: TrackingInvoice) {
  return (
    !["PAID", "VOID"].includes(invoice.status) &&
    Number(invoice.totalAmount) > Number(invoice.paidAmount)
  );
}

export function isDueToday(invoice: TrackingInvoice, now = new Date()) {
  if (!hasOutstanding(invoice)) return false;

  const due = new Date(invoice.dueDate);
  if (!Number.isFinite(due.getTime())) return false;

  return (
    due.getFullYear() === now.getFullYear() &&
    due.getMonth() === now.getMonth() &&
    due.getDate() === now.getDate()
  );
}

export function getDaysOverdue(dueDate: string | Date, now = new Date()) {
  const due = new Date(dueDate);
  if (!Number.isFinite(due.getTime())) return 0;

  due.setHours(0, 0, 0, 0);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  return Math.max(0, Math.floor((today.getTime() - due.getTime()) / 86_400_000));
}
