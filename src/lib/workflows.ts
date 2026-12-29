export type Registration = {
  id: string;
  token: string;
  name: string;
  phone: string;
  plan: string;
  gender: string;
  notes: string;
  consent: boolean;
  status: "Pending" | "Approved" | "Rejected";
  created: string;
};

export type Reminder = { key: string; memberId: string; expiry: string; sentAt: string };

export const registrationKey = "form.registrations";
export const reminderKey = "form.reminders";
export const tokenKey = "form.registration-token";
export const plansKey = "form.plans";

export const initialRegistrations: Registration[] = [{
  id: "REG-001", token: "sample-registration", name: "Omar Farooq", phone: "+92 300 7654321",
  plan: "Monthly", gender: "Male", notes: "Interested in evening sessions.", consent: true,
  status: "Pending", created: "2026-12-30",
}];

export function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch (error) {
    console.warn(`Could not read ${key} from local storage`, error);
    return fallback;
  }
}

export function saveStored(key: string, value: unknown) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (error) { console.warn(`Could not save ${key} to local storage`, error); return false; }
}

export function gymToday(timezone = "Asia/Karachi") {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const part = (type: string) => parts.find(item => item.type === type)?.value || "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function reminderState(expiry: string, today = gymToday()) {
  const days = Math.round((Date.parse(`${expiry}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86400000);
  if (!Number.isFinite(days)) return { days: null, label: "Unknown", category: "Unknown" };
  if (days < 0) return { days, label: `${Math.abs(days)} day${days === -1 ? "" : "s"} overdue`, category: "Expired" };
  if (days === 0) return { days, label: "Expires today", category: "Expiring" };
  return { days, label: `${days} day${days === 1 ? "" : "s"} left`, category: "Expiring" };
}

export function reminderId(memberId: string, expiry: string) { return `${memberId}:${expiry}`; }

export function whatsappNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("92") && digits.length === 12) return digits;
  if (digits.startsWith("0") && digits.length === 11) return `92${digits.slice(1)}`;
  return "";
}

export function whatsappUrl(phone: string, message: string) {
  const number = whatsappNumber(phone);
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : "";
}

export function personalMessage(template: string, name: string, expiry: string, dues = 0) {
  return template.replaceAll("{name}", name).replaceAll("{expiry}", expiry).replaceAll("{dues}", String(dues));
}
