const classMap: Record<string, string> = {
  Active: "active",
  Expiring: "expiring",
  Expired: "expired",
  "Dues pending": "dues",
  Paid: "paid",
  Partial: "partial",
  Pending: "pending",
  Approved: "approved",
  Rejected: "rejected",
  Consented: "consented",
  "No consent": "no-consent",
  Sent: "sent",
};

export function Badge({ status }: { status: string }) {
  return (
    <span className={`badge ${classMap[status] ?? "dues"}`}>
      <i />
      {status}
    </span>
  );
}
