export type MemberStatus = "Active" | "Expiring" | "Expired" | "Dues pending";

export type GymSettings = {
  name: string;
  ownerName: string;
  ownerRole: string;
  currency: string;
  timezone: string;
};

export type PrototypeMember = {
  id: string;
  name: string;
  phone: string;
  plan: string;
  expiry: string;
  status: MemberStatus;
  dues: number;
  photo?: string;
};

export type CheckIn = {
  id: string;
  memberId: string;
  method: "QR" | "Manual";
  time: string;
};

export type PaymentRecord = {
  id: string;
  memberId: string;
  amount: number;
  method: string;
  status: "Paid" | "Partial" | "Pending";
};

export type ExpenseRecord = {
  id: string;
  category: string;
  amount: number;
};

export type SlipRecord = {
  id: string;
  title: string;
  amount: number;
  type: "Member fee" | "Gym expense";
  status: "Pending";
};

export const gymSettings: GymSettings = {
  name: "FORM Fitness",
  ownerName: "Ayesha Khan",
  ownerRole: "Gym owner",
  currency: "PKR",
  timezone: "Asia/Karachi",
};

export const members: PrototypeMember[] = [
  { id: "M-001", name: "Ahmed Khan", phone: "+92 300 1234567", plan: "Monthly", expiry: "2027-01-28", status: "Active", dues: 0 },
  { id: "M-002", name: "Sara Ali", phone: "+92 321 9876543", plan: "Quarterly", expiry: "2027-01-02", status: "Expiring", dues: 0 },
  { id: "M-003", name: "Usman Malik", phone: "+92 333 4567890", plan: "Monthly", expiry: "2026-12-28", status: "Expired", dues: 0 },
  { id: "M-004", name: "Ayesha Siddiqui", phone: "+92 301 2345678", plan: "Monthly", expiry: "2027-01-19", status: "Active", dues: 0 },
  { id: "M-005", name: "Bilal Ahmed", phone: "+92 345 6789012", plan: "Annual", expiry: "2027-08-14", status: "Dues pending", dues: 2500 },
  { id: "M-006", name: "Fatima Noor", phone: "+92 310 7654321", plan: "Quarterly", expiry: "2027-02-06", status: "Active", dues: 0 },
  { id: "M-007", name: "Hassan Raza", phone: "+92 311 2233445", plan: "Monthly", expiry: "2027-01-01", status: "Expiring", dues: 0 },
  { id: "M-008", name: "Zainab Shah", phone: "+92 322 5566778", plan: "Monthly", expiry: "2026-12-25", status: "Expired", dues: 1500 },
];

export const membershipCounts = {
  total: 120,
  active: 98,
  expiring: 9,
  expired: 13,
};

export const checkIns: CheckIn[] = [
  { id: "C-1", memberId: "M-001", method: "QR", time: "2 min ago" },
  { id: "C-2", memberId: "M-004", method: "Manual", time: "11 min ago" },
  { id: "C-3", memberId: "M-006", method: "QR", time: "24 min ago" },
  { id: "C-4", memberId: "M-002", method: "QR", time: "38 min ago" },
  { id: "C-5", memberId: "M-007", method: "Manual", time: "51 min ago" },
];

export const payments: PaymentRecord[] = [
  { id: "INV-00124", memberId: "M-002", amount: 5000, method: "Cash", status: "Paid" },
  { id: "INV-00123", memberId: "M-005", amount: 45000, method: "Bank", status: "Partial" },
  { id: "INV-00122", memberId: "M-001", amount: 5000, method: "JazzCash", status: "Paid" },
  { id: "INV-00121", memberId: "M-006", amount: 13500, method: "Cash", status: "Paid" },
  { id: "INV-00120", memberId: "M-008", amount: 1500, method: "Easypaisa", status: "Pending" },
];

export const expenses: ExpenseRecord[] = [
  { id: "E-1", category: "Rent", amount: 45000 },
  { id: "E-2", category: "Utilities", amount: 12500 },
  { id: "E-3", category: "Maintenance", amount: 4500 },
];

export const slips: SlipRecord[] = [
  { id: "SL-001", title: "Bilal Ahmed", amount: 2500, type: "Member fee", status: "Pending" },
  { id: "SL-002", title: "Equipment maintenance", amount: 4500, type: "Gym expense", status: "Pending" },
  { id: "SL-003", title: "Fatima Noor", amount: 13500, type: "Member fee", status: "Pending" },
];

export const attendanceTrend = [
  { day: "01", value: 38 }, { day: "04", value: 52 }, { day: "07", value: 45 }, { day: "10", value: 61 },
  { day: "13", value: 57 }, { day: "16", value: 70 }, { day: "19", value: 64 }, { day: "22", value: 73 },
  { day: "25", value: 68 }, { day: "28", value: 81 }, { day: "30", value: 42 },
];

export const financeTrend = [
  { month: "Jul", income: 392000, expenses: 168000 },
  { month: "Aug", income: 418000, expenses: 172000 },
  { month: "Sep", income: 401000, expenses: 181000 },
  { month: "Oct", income: 446000, expenses: 176000 },
  { month: "Nov", income: 462000, expenses: 189000 },
  { month: "Dec", income: 485000, expenses: 198000 },
];

export const memberById = Object.fromEntries(members.map((member) => [member.id, member]));

export function dashboardMetrics() {
  const monthlyIncome = financeTrend.at(-1)?.income ?? 0;
  const monthlyExpenses = expenses.reduce((sum, item) => sum + item.amount, 0) + 136000;
  const pendingDues = members.reduce((sum, member) => sum + member.dues, 0) + 18500;
  return {
    totalMembers: membershipCounts.total,
    activeMemberships: membershipCounts.active,
    attendanceToday: 42,
    monthlyRevenue: monthlyIncome,
    pendingDues,
    expiringMemberships: membershipCounts.expiring,
    expenses: monthlyExpenses,
    netIncome: monthlyIncome - monthlyExpenses,
    pendingApprovals: slips.length,
  };
}
