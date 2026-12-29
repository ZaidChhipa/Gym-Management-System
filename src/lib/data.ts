export type Status = "Active" | "Expiring" | "Expired" | "Dues pending";
export type Member = { id: string; name: string; phone: string; plan: string; expiry: string; status: Status; color: string; initials: string; dues: number };
export const initialMembers: Member[] = [
  { id: "M-001", name: "Ahmed Khan", phone: "+92 300 1234567", plan: "Monthly", expiry: "2027-01-28", status: "Active", color: "violet", initials: "AK", dues: 0 },
  { id: "M-002", name: "Sara Ali", phone: "+92 321 9876543", plan: "Quarterly", expiry: "2027-01-02", status: "Expiring", color: "pink", initials: "SA", dues: 0 },
  { id: "M-003", name: "Usman Malik", phone: "+92 333 4567890", plan: "Monthly", expiry: "2026-12-28", status: "Expired", color: "blue", initials: "UM", dues: 0 },
  { id: "M-004", name: "Ayesha Siddiqui", phone: "+92 301 2345678", plan: "Monthly", expiry: "2027-01-19", status: "Active", color: "green", initials: "AS", dues: 0 },
  { id: "M-005", name: "Bilal Ahmed", phone: "+92 345 6789012", plan: "Annual", expiry: "2027-08-14", status: "Dues pending", color: "orange", initials: "BA", dues: 2500 },
  { id: "M-006", name: "Fatima Noor", phone: "+92 310 7654321", plan: "Quarterly", expiry: "2027-02-06", status: "Active", color: "pink", initials: "FN", dues: 0 },
  { id: "M-007", name: "Hassan Raza", phone: "+92 311 2233445", plan: "Monthly", expiry: "2027-01-01", status: "Expiring", color: "blue", initials: "HR", dues: 0 },
  { id: "M-008", name: "Zainab Shah", phone: "+92 322 5566778", plan: "Monthly", expiry: "2026-12-25", status: "Expired", color: "violet", initials: "ZS", dues: 0 },
];

export const initialPlans = [
  { name: "Monthly", duration: "30 days", fee: 5000, admission: 1000, active: true },
  { name: "Quarterly", duration: "3 months", fee: 13500, admission: 0, active: true },
  { name: "Annual", duration: "12 months", fee: 48000, admission: 0, active: true },
];

export const activity = [
  { name: "Ahmed Khan", action: "checked in", detail: "QR scan", time: "2 min ago", color: "violet", icon: "entry" },
  { name: "Sara Ali", action: "made a payment", detail: "PKR 5,000 • Cash", time: "14 min ago", color: "pink", icon: "payment" },
  { name: "Usman Malik", action: "membership expired", detail: "Monthly plan", time: "32 min ago", color: "blue", icon: "expired" },
  { name: "Ayesha Siddiqui", action: "joined the gym", detail: "Monthly plan", time: "48 min ago", color: "green", icon: "member" },
  { name: "Bilal Ahmed", action: "uploaded a slip", detail: "Pending approval", time: "1 hour ago", color: "orange", icon: "slip" },
];

export const initialPayments = [
  { id: "INV-00124", member: "Sara Ali", plan: "Monthly", amount: 5000, method: "Cash", date: "Dec 30, 2026", status: "Paid" },
  { id: "INV-00123", member: "Bilal Ahmed", plan: "Annual", amount: 45000, method: "Bank transfer", date: "Dec 29, 2026", status: "Partial" },
  { id: "INV-00122", member: "Ahmed Khan", plan: "Monthly", amount: 5000, method: "JazzCash", date: "Dec 29, 2026", status: "Paid" },
  { id: "INV-00121", member: "Fatima Noor", plan: "Quarterly", amount: 13500, method: "Cash", date: "Dec 28, 2026", status: "Paid" },
];

export const initialExpenses = [
  { name: "December rent", category: "Rent", amount: 45000, date: "Dec 28, 2026", method: "Bank transfer" },
  { name: "Equipment maintenance", category: "Maintenance", amount: 4500, date: "Dec 27, 2026", method: "Cash" },
  { name: "Electricity bill", category: "Utilities", amount: 12500, date: "Dec 26, 2026", method: "Easypaisa" },
];

export const initialSlips = [
  { id: "SL-001", name: "Bilal Ahmed", type: "Member fee", amount: 2500, method: "Bank transfer", date: "Dec 30, 2026", status: "Pending" },
  { id: "SL-002", name: "Equipment maintenance", type: "Gym expense", amount: 4500, method: "Cash", date: "Dec 29, 2026", status: "Pending" },
];

export const chart = [38, 62, 45, 76, 57, 87, 68, 83, 62, 74, 51, 96, 73, 84, 66, 92, 70, 85, 59, 78, 68, 95, 75, 89, 70, 82, 63, 98, 81, 88];
export const statuses: Status[] = ["Active", "Expiring", "Expired", "Dues pending"];
export const expenseCategories = ["Rent", "Maintenance", "Utilities", "Supplies", "Other"];
export const paymentMethods = ["Cash", "Bank transfer", "JazzCash", "Easypaisa"];

export function formatMoney(amount: number) { return `PKR ${amount.toLocaleString("en-PK")}`; }
export function initials(name: string) { return name.split(" ").filter(Boolean).slice(0, 2).map(part => part[0].toUpperCase()).join(""); }
export function statusClass(status: string) { return status.toLowerCase().replaceAll(" ", "-"); }
export function formatDate(date: string) { return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }
