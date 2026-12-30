import { initialExpenses, initialMembers, initialPayments, initialPlans, initialSlips, type Member, type Status } from "@/lib/data";
import { formatDate, initials } from "@/lib/format";
import { gymToday, plansKey, readStored, reminderState, saveStored } from "@/lib/workflows";

export type Plan = { name: string; duration: string; fee: number; admission: number; active: boolean };
export type Payment = { id: string; member: string; plan: string; amount: number; method: string; date: string; status: "Paid" | "Partial" | "Pending" };
export type Expense = { id: string; name: string; category: string; amount: number; date: string; method: string };
export type Slip = { id: string; name: string; type: string; amount: number; method: string; date: string; status: "Pending" | "Approved" | "Rejected" };
export type Attendance = { id: string; memberId: string; member: string; time: string; method: "QR scan" | "Manual"; date: string; checkedAt?: string; overrideReason?: string };
export type StaffMember = { id: string; name: string; role: "Admin" | "Staff"; email: string; active: boolean; permissions: Record<string, boolean> };
export type GymSettings = {
  name: string;
  phone: string;
  address: string;
  invoicePrefix: string;
  currency: string;
  timezone: string;
  reminderDays: number;
  reminderText: string;
  ownerName: string;
  ownerRole: string;
  logo: string;
};

export type GymDatabase = {
  members: Member[];
  plans: Plan[];
  payments: Payment[];
  expenses: Expense[];
  slips: Slip[];
  attendance: Attendance[];
  staff: StaffMember[];
  consent: string[];
  qrTokens: Record<string, string>;
  settings: GymSettings;
};

export const gymDbKey = "form.gym-db";

const permissionDefaults = {
  members: true,
  checkIn: true,
  payments: true,
  slips: true,
};

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const seedDatabase = (): GymDatabase => ({
  members: initialMembers.map((member) => ({ ...member })),
  plans: initialPlans.map((plan) => ({ ...plan })),
  payments: initialPayments.map((payment) => ({ ...payment, status: payment.status as Payment["status"] })),
  expenses: initialExpenses.map((expense, index) => ({ id: `E-${index + 1}`, ...expense })),
  slips: initialSlips.map((slip) => ({ ...slip, status: slip.status as Slip["status"] })),
  attendance: [
    { id: "A-1", memberId: "M-001", member: "Ahmed Khan", time: "09:42 AM", method: "QR scan", date: "2026-12-30", checkedAt: "2026-12-30T09:42:00+05:00" },
    { id: "A-2", memberId: "M-002", member: "Sara Ali", time: "09:28 AM", method: "Manual", date: "2026-12-30", checkedAt: "2026-12-30T09:28:00+05:00" },
    { id: "A-3", memberId: "M-004", member: "Ayesha Siddiqui", time: "09:15 AM", method: "QR scan", date: "2026-12-30", checkedAt: "2026-12-30T09:15:00+05:00" },
  ],
  staff: [
    { id: "S-1", name: "Ayesha Khan", role: "Admin", email: "owner@example.com", active: true, permissions: { ...permissionDefaults } },
    { id: "S-2", name: "Reception desk", role: "Staff", email: "staff@example.com", active: true, permissions: { ...permissionDefaults } },
  ],
  consent: ["M-001", "M-002", "M-003", "M-005", "M-007"],
  qrTokens: Object.fromEntries(initialMembers.map((member) => [member.id, `qr-${member.id.toLowerCase()}`])),
  settings: {
    name: "FORM Fitness",
    phone: "+92 300 1234567",
    address: "Karachi, Pakistan",
    invoicePrefix: "INV-",
    currency: "PKR",
    timezone: "Asia/Karachi",
    reminderDays: 2,
    reminderText: "Hi {name}! Your gym membership expires on {expiry}. Please contact us to renew.",
    ownerName: "Ayesha Khan",
    ownerRole: "Gym owner",
    logo: "",
  },
});

export function parseRecordDate(value: string) {
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
    const parsed = new Date(`${value.slice(0, 10)}T00:00:00`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : new Date(parsed);
}

export function displayDate(value: string, timeZone = "Asia/Karachi") {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return formatDate(value, timeZone);
  return value;
}

export function monthKeyFromValue(value: string, timeZone: string) {
  const parsed = parseRecordDate(value);
  if (!parsed) return "";
  return parsed.toLocaleDateString("en-CA", { timeZone, year: "numeric", month: "2-digit" }).slice(0, 7);
}

function ensureTokens(members: Member[], tokens: Record<string, string>) {
  const next = { ...tokens };
  for (const member of members) {
    if (!next[member.id]) next[member.id] = `qr-${crypto.randomUUID()}`;
  }
  return next;
}

export function loadDatabase(): GymDatabase {
  const seed = seedDatabase();
  const stored = readStored<Partial<GymDatabase> | null>(gymDbKey, null);
  const storedPlans = readStored<Plan[] | null>(plansKey, null);
  const merged: GymDatabase = stored ? {
    ...seed,
    ...stored,
    members: stored.members?.length ? stored.members : seed.members,
    plans: storedPlans?.length ? storedPlans : stored.plans?.length ? stored.plans : seed.plans,
    payments: stored.payments ?? seed.payments,
    expenses: stored.expenses ?? seed.expenses,
    slips: stored.slips ?? seed.slips,
    attendance: stored.attendance ?? seed.attendance,
    staff: stored.staff?.length ? stored.staff : seed.staff,
    consent: stored.consent ?? seed.consent,
    qrTokens: stored.qrTokens ?? seed.qrTokens,
    settings: { ...seed.settings, ...stored.settings },
  } : { ...seed, plans: storedPlans?.length ? storedPlans : seed.plans };
  return { ...merged, qrTokens: ensureTokens(merged.members, merged.qrTokens) };
}

export function saveDatabase(db: GymDatabase) {
  saveStored(plansKey, db.plans);
  return saveStored(gymDbKey, db);
}

export function memberStatus(member: Pick<Member, "expiry" | "dues">, today: string, reminderDays: number): Status {
  if (member.dues > 0) return "Dues pending";
  const state = reminderState(member.expiry, today);
  if (state.days === null) return "Active";
  if (state.days < 0) return "Expired";
  if (state.days <= reminderDays) return "Expiring";
  return "Active";
}

export function withComputedStatus(members: Member[], today: string, reminderDays: number): Member[] {
  return members.map((member) => ({ ...member, status: memberStatus(member, today, reminderDays), initials: member.initials || initials(member.name) }));
}

export function nextMemberId(members: Member[]) {
  const numbers = members.map((member) => Number(member.id.replace(/\D/g, ""))).filter((value) => Number.isFinite(value));
  const next = (numbers.length ? Math.max(...numbers) : 0) + 1;
  return `M-${String(next).padStart(3, "0")}`;
}

export function recentlyCheckedIn(entries: Attendance[], memberId: string, now = Date.now()) {
  const windowMs = 2 * 60 * 60 * 1000;
  return entries.some((entry) => {
    if (entry.memberId !== memberId) return false;
    const at = entry.checkedAt ? Date.parse(entry.checkedAt) : Date.parse(`${entry.date} ${entry.time}`);
    return Number.isFinite(at) && now - at >= 0 && now - at < windowMs;
  });
}

export function dashboardFromRecords(db: GymDatabase) {
  const today = gymToday(db.settings.timezone);
  const members = withComputedStatus(db.members, today, db.settings.reminderDays);
  const approvedPayments = db.payments.filter((payment) => payment.status !== "Pending");
  const currentMonth = today.slice(0, 7);
  const monthlyPayments = approvedPayments.filter((payment) => monthKeyFromValue(payment.date, db.settings.timezone) === currentMonth || (!monthKeyFromValue(payment.date, db.settings.timezone) && payment.date.includes(monthNames[Number(today.slice(5, 7)) - 1])));
  const monthlyExpenses = db.expenses.filter((expense) => monthKeyFromValue(expense.date, db.settings.timezone) === currentMonth || (!monthKeyFromValue(expense.date, db.settings.timezone) && expense.date.includes(monthNames[Number(today.slice(5, 7)) - 1])));
  const monthlyRevenue = monthlyPayments.reduce((sum, payment) => sum + payment.amount, 0);
  const expensesTotal = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const todayAttendance = db.attendance.filter((entry) => entry.date === today);
  const financeTrend = monthNames.map((month, index) => {
    const key = `${today.slice(0, 4)}-${String(index + 1).padStart(2, "0")}`;
    return {
      month,
      income: approvedPayments.filter((payment) => monthKeyFromValue(payment.date, db.settings.timezone) === key || payment.date.includes(month)).reduce((sum, payment) => sum + payment.amount, 0),
      expenses: db.expenses.filter((expense) => monthKeyFromValue(expense.date, db.settings.timezone) === key || expense.date.includes(month)).reduce((sum, expense) => sum + expense.amount, 0),
    };
  }).filter((item) => item.income || item.expenses);
  const attendanceTrend = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(`${today}T00:00:00`);
    date.setDate(date.getDate() - (6 - index));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return { day: key.slice(8), value: db.attendance.filter((entry) => entry.date === key).length };
  });

  return {
    members,
    today,
    metrics: {
      totalMembers: members.length,
      activeMemberships: members.filter((member) => member.status === "Active").length,
      attendanceToday: todayAttendance.length,
      monthlyRevenue,
      pendingDues: members.reduce((sum, member) => sum + member.dues, 0),
      expiringMemberships: members.filter((member) => member.status === "Expiring").length,
      expenses: expensesTotal,
      netIncome: monthlyRevenue - expensesTotal,
    },
    recentCheckIns: todayAttendance.slice(0, 5),
    expiring: members.filter((member) => member.status === "Expiring" || member.status === "Expired"),
    pendingPayments: db.payments.filter((payment) => payment.status !== "Paid"),
    pendingSlips: db.slips.filter((slip) => slip.status === "Pending"),
    financeTrend,
    attendanceTrend,
    expensesByCategory: Object.entries(monthlyExpenses.reduce<Record<string, number>>((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {})).map(([category, amount]) => ({ category, amount })),
  };
}

export function nextInvoiceId(payments: Payment[], prefix: string) {
  const numbers = payments.map((payment) => Number(payment.id.replace(/\D/g, ""))).filter((value) => Number.isFinite(value));
  const next = (numbers.length ? Math.max(...numbers) : 0) + 1;
  return `${prefix}${String(next).padStart(5, "0")}`;
}

export function displayToday(timezone: string) {
  return formatDate(gymToday(timezone), timezone);
}

export function hasConsent(consent: string[], member: Pick<Member, "id" | "phone">) {
  return consent.includes(member.id) || consent.includes(member.phone);
}
