"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Bell, CalendarDays, Check, ChevronLeft, ChevronRight, Copy, CreditCard, Download, Dumbbell, FileText,
  LayoutDashboard, LogOut, Menu, MessageCircle, MoreHorizontal, Plus, Printer, QrCode, RefreshCw, Search, Settings,
  ShieldCheck, UploadCloud, UserPlus, Users, Wallet, X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import RegistrationQr from "@/components/registration-qr";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { expenseCategories, paymentMethods, statuses, type Member } from "@/lib/data";
import { formatMoney, greetingForHour, initials } from "@/lib/format";
import { readLogoFile } from "@/lib/logo";
import {
  dashboardFromRecords, displayDate, hasConsent, loadDatabase, nextInvoiceId, nextMemberId,
  recentlyCheckedIn, saveDatabase, withComputedStatus, type GymDatabase, type Payment,
} from "@/lib/gym-db";
import {
  gymToday, initialRegistrations, personalMessage, readStored, registrationKey, reminderId,
  reminderKey, reminderState, saveStored, tokenKey, whatsappNumber, whatsappUrl,
} from "@/lib/workflows";
import type { Registration, Reminder } from "@/lib/workflows";

type Page = "Dashboard" | "Members" | "Member profile" | "Registrations" | "Check in" | "Attendance" | "Payments" | "Invoices" | "Dues" | "Expenses" | "Slip upload" | "Approvals" | "Reminders" | "Reports" | "Plans" | "Staff" | "Settings";
type Modal = "member" | "payment" | "expense" | "plan" | "confirm" | "invoice" | null;

const nav: { title: Page; icon: LucideIcon }[] = [
  { title: "Dashboard", icon: LayoutDashboard }, { title: "Members", icon: Users }, { title: "Registrations", icon: UserPlus },
  { title: "Check in", icon: QrCode }, { title: "Attendance", icon: CalendarDays }, { title: "Payments", icon: CreditCard },
  { title: "Invoices", icon: FileText }, { title: "Dues", icon: Wallet }, { title: "Expenses", icon: Wallet },
  { title: "Slip upload", icon: UploadCloud }, { title: "Approvals", icon: ShieldCheck }, { title: "Reports", icon: FileText },
  { title: "Reminders", icon: MessageCircle }, { title: "Plans", icon: Dumbbell }, { title: "Staff", icon: Users }, { title: "Settings", icon: Settings },
];
const mobileNav = [
  { title: "Dashboard" as Page, icon: LayoutDashboard }, { title: "Members" as Page, icon: Users },
  { title: "Check in" as Page, icon: QrCode }, { title: "Payments" as Page, icon: CreditCard }, { title: "More" as const, icon: MoreHorizontal },
];
const pageCopy: Record<Page, { title: string; text: string }> = {
  Dashboard: { title: "Dashboard", text: "A live view of members, attendance and money." },
  Members: { title: "Members", text: "Search, filter and manage everyone in your gym." },
  "Member profile": { title: "Member profile", text: "Plan, QR code, payments and attendance." },
  Registrations: { title: "Registrations", text: "Share a QR so customers can register themselves." },
  "Check in": { title: "Check in", text: "Scan a QR or search by name or phone." },
  Attendance: { title: "Attendance", text: "See who checked in and when." },
  Payments: { title: "Payments", text: "Record fees and review payment history." },
  Invoices: { title: "Invoices", text: "Open, print or save invoices." },
  Dues: { title: "Dues", text: "Follow up on unpaid balances." },
  Expenses: { title: "Expenses", text: "Track gym spending by category." },
  "Slip upload": { title: "Slip upload", text: "Send a fee or expense slip for approval." },
  Approvals: { title: "Approvals", text: "Review registrations and slips before they count." },
  Reminders: { title: "Reminders", text: "Open WhatsApp and mark messages after you send them." },
  Reports: { title: "Reports", text: "Income, expenses, dues and category totals from your records." },
  Plans: { title: "Membership plans", text: "Create plans and turn them on or off." },
  Staff: { title: "Staff", text: "Set who can add members, check in, take payments and upload slips." },
  Settings: { title: "Settings", text: "Gym logo, details, currency, timezone and reminder text." },
};

function Empty({ title, text }: { title: string; text: string }) {
  return <div className="empty"><span className="icon-circle"><Search size={18} /></span><h2>{title}</h2><p>{text}</p></div>;
}

export default function FormApp() {
  const [db, setDb] = useState<GymDatabase | null>(null);
  const [page, setPage] = useState<Page>("Dashboard");
  const [loggedIn, setLoggedIn] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [filter, setFilter] = useState("All members");
  const [toast, setToast] = useState("");
  const [modal, setModal] = useState<Modal>(null);
  const [selectedId, setSelectedId] = useState("");
  const [invoice, setInvoice] = useState<Payment | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [registrations, setRegistrations] = useState<Registration[]>(initialRegistrations);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [token, setToken] = useState("");
  const [origin, setOrigin] = useState("");
  const [checkInMode, setCheckInMode] = useState("Manual entry");
  const [approvalTab, setApprovalTab] = useState("Registrations");
  const [reminderFilter, setReminderFilter] = useState("All due");
  const [invoiceFilter, setInvoiceFilter] = useState("All invoices");
  const [slipType, setSlipType] = useState("Member fee");
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipError, setSlipError] = useState("");
  const [logoError, setLogoError] = useState("");
  const [paymentMember, setPaymentMember] = useState("");
  const [greeting, setGreeting] = useState("Welcome back");
  const [dateLabel, setDateLabel] = useState("Today");
  const [pendingCheckIn, setPendingCheckIn] = useState<Member | null>(null);
  const [overrideReason, setOverrideReason] = useState("");
  const [cameraNote, setCameraNote] = useState("");
  const [scanToken, setScanToken] = useState("");

  const currency = db?.settings.currency || "PKR";
  const timezone = db?.settings.timezone || "Asia/Karachi";
  const today = gymToday(timezone);
  const members = useMemo(() => db ? withComputedStatus(db.members, today, db.settings.reminderDays) : [], [db, today]);
  const selected = members.find((member) => member.id === selectedId) || null;
  const registrationUrl = origin && token ? `${origin}/join?token=${token}` : "";
  const query = search.trim().toLowerCase();

  function persist(next: GymDatabase) {
    setDb(next);
    if (!saveDatabase(next)) notify("Could not save gym records in this browser.");
  }
  function notify(text: string) { setToast(text); }
  function closeOverlays() { setModal(null); setInvoice(null); setPendingCheckIn(null); setOverrideReason(""); setNotesOpen(false); setSearchOpen(false); setMoreOpen(false); }
  function go(target: Page) {
    setPage(target); setMoreOpen(false); setNotesOpen(false); setSearchOpen(false); setSearch(""); setFilter("All members");
  }
  function openMember(member: Member) { setSelectedId(member.id); go("Member profile"); }
  function openPayment(memberName = "") { setPaymentMember(memberName); setModal("payment"); }

  useEffect(() => {
    const loaded = loadDatabase();
    setDb(loaded);
    saveDatabase(loaded);
    setRegistrations(readStored(registrationKey, initialRegistrations));
    setReminders(readStored(reminderKey, []));
    setOrigin(window.location.origin);
    const existing = readStored(tokenKey, "");
    if (existing) setToken(existing); else { const value = crypto.randomUUID(); setToken(value); saveStored(tokenKey, value); }
    const now = new Date();
    setGreeting(greetingForHour(now.getHours()));
    setDateLabel(now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: loaded.settings.timezone }));
    const checkin = new URLSearchParams(window.location.search).get("checkin");
    if (checkin) { setScanToken(checkin); setCheckInMode("QR scan"); setPage("Check in"); }
    const sync = (event: StorageEvent) => {
      if (event.key === registrationKey) setRegistrations(readStored(registrationKey, initialRegistrations));
      if (event.key === reminderKey) setReminders(readStored(reminderKey, []));
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(""), 3200); return () => window.clearTimeout(timer); }, [toast]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") closeOverlays(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!db) return <div className="page-wrap"><div className="skeleton" style={{ height: 180 }} /></div>;

  const pendingSlips = db.slips.filter((slip) => slip.status === "Pending");
  const pendingRegistrations = registrations.filter((item) => item.status === "Pending");
  const filteredMembers = members.filter((member) => (!query || `${member.name} ${member.phone}`.toLowerCase().includes(query)) && (filter === "All members" || member.status === filter));
  const searchResults = query ? members.filter((member) => `${member.name} ${member.phone}`.toLowerCase().includes(query)) : [];
  const report = dashboardFromRecords({ ...db, members });
  const reminderCandidates = members.filter((member) => {
    const state = reminderState(member.expiry, today);
    return member.status === "Expired" || member.dues > 0 || (state.days !== null && state.days >= 0 && state.days <= db.settings.reminderDays);
  });

  function saveRegistrations(items: Registration[]) {
    setRegistrations(items);
    if (!saveStored(registrationKey, items)) notify("Could not save the registration in this browser.");
  }

  function decideRegistration(item: Registration, decision: "Approved" | "Rejected") {
    if (!db || item.status !== "Pending") return;
    if (decision === "Approved") {
      if (members.some((member) => whatsappNumber(member.phone) && whatsappNumber(member.phone) === whatsappNumber(item.phone))) { notify("A member with this phone number already exists."); return; }
      const member: Member = { id: `M-${item.id}`, name: item.name, phone: item.phone, plan: item.plan, expiry: today, status: "Expired", color: "violet", initials: initials(item.name), dues: 0 };
      persist({
        ...db,
        members: [member, ...db.members],
        consent: item.consent ? [...db.consent, member.id, member.phone] : db.consent,
        qrTokens: { ...db.qrTokens, [member.id]: `qr-${crypto.randomUUID()}` },
      });
    }
    saveRegistrations(registrations.map((entry) => entry.id === item.id ? { ...entry, status: decision } : entry));
    notify(decision === "Approved" ? `${item.name} was approved and added. Membership starts after payment.` : `${item.name}'s registration was rejected.`);
  }

  function addMember(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!db) return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    if (!name) return;
    if (phone && members.some((member) => whatsappNumber(member.phone) && whatsappNumber(member.phone) === whatsappNumber(phone))) { notify("A member with this phone number already exists."); return; }
    const id = nextMemberId(db.members);
    const member: Member = { id, name, phone, plan: String(data.get("plan") || db.plans.find((plan) => plan.active)?.name || ""), expiry: String(data.get("expiry") || today), status: "Active", color: "violet", initials: initials(name), dues: 0 };
    persist({
      ...db,
      members: [member, ...db.members],
      consent: data.get("consent") === "on" ? [...db.consent, member.id] : db.consent,
      qrTokens: { ...db.qrTokens, [id]: `qr-${crypto.randomUUID()}` },
    });
    setModal(null); notify(`${name} was added.`); go("Members");
  }

  function addPayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!db) return;
    const data = new FormData(event.currentTarget);
    const memberName = String(data.get("member") || "");
    const amount = Number(data.get("amount"));
    const status = data.get("status") === "Partial" ? "Partial" : "Paid";
    if (!memberName || amount <= 0) return;
    const member = members.find((item) => item.name === memberName);
    const payment: Payment = { id: nextInvoiceId(db.payments, db.settings.invoicePrefix), member: memberName, plan: member?.plan || "", amount, method: String(data.get("method") || "Cash"), date: today, status };
    persist({
      ...db,
      payments: [payment, ...db.payments],
      members: db.members.map((item) => item.name === memberName ? { ...item, dues: Math.max(0, item.dues - amount) } : item),
    });
    setModal(null); setPaymentMember(""); notify("Payment recorded.");
  }

  function addExpense(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!db) return;
    const data = new FormData(event.currentTarget);
    const amount = Number(data.get("amount"));
    if (amount <= 0) return;
    persist({ ...db, expenses: [{ id: `E-${Date.now()}`, name: String(data.get("name") || ""), category: String(data.get("category") || ""), amount, date: String(data.get("date") || today), method: String(data.get("method") || "Cash") }, ...db.expenses] });
    setModal(null); notify("Expense recorded.");
  }

  function addPlan(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!db) return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const fee = Number(data.get("fee"));
    if (!name || fee <= 0) return;
    if (db.plans.some((plan) => plan.name.toLowerCase() === name.toLowerCase())) { notify("A plan with this name already exists."); return; }
    persist({ ...db, plans: [...db.plans, { name, duration: String(data.get("duration") || ""), fee, admission: Number(data.get("admission") || 0), active: true }] });
    setModal(null); notify("Plan created.");
  }

  function checkIn(member: Member, override = false, reason = "") {
    if (!db) return;
    if (recentlyCheckedIn(db.attendance, member.id)) { notify(`${member.name} was already checked in within 2 hours.`); return; }
    if (member.status === "Expired" && !override) { setPendingCheckIn(member); setModal("confirm"); return; }
    if (member.status === "Expired" && override && !reason.trim()) { notify("Add a short reason before allowing expired entry."); return; }
    const now = new Date();
    persist({
      ...db,
      attendance: [{
        id: `A-${Date.now()}`,
        memberId: member.id,
        member: member.name,
        time: now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: timezone }),
        method: checkInMode === "QR scan" ? "QR scan" : "Manual",
        date: today,
        checkedAt: now.toISOString(),
        overrideReason: reason.trim() || undefined,
      }, ...db.attendance],
    });
    setPendingCheckIn(null); setOverrideReason(""); setModal(null); setScanToken(""); notify(`${member.name} checked in.`);
  }

  function scanMember(value: string) {
    if (!db) return;
    const memberId = Object.entries(db.qrTokens).find(([, qr]) => qr === value.trim())?.[0];
    const member = members.find((item) => item.id === memberId);
    if (!member) { notify("That QR code does not match a current member."); return; }
    checkIn(member);
  }

  function uploadSlip(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!db) return;
    if (!slipFile) { setSlipError("Please choose a slip image before submitting."); return; }
    if (!slipFile.type.startsWith("image/") || slipFile.size > 10 * 1024 * 1024) { setSlipError("Use a PNG, JPG or WEBP image under 10 MB."); return; }
    const data = new FormData(event.currentTarget);
    persist({ ...db, slips: [{ id: `SL-${String(db.slips.length + 1).padStart(3, "0")}`, name: String(data.get("name") || ""), type: slipType, amount: Number(data.get("amount") || 0), method: String(data.get("method") || ""), date: today, status: "Pending" }, ...db.slips] });
    setSlipFile(null); setSlipError(""); notify("Slip submitted for approval."); go("Approvals"); setApprovalTab("Slips");
  }

  function markReminder(member: Member) {
    const key = reminderId(member.id, member.expiry);
    if (reminders.some((item) => item.key === key)) return;
    const next = [{ key, memberId: member.id, expiry: member.expiry, sentAt: new Date().toISOString() }, ...reminders];
    setReminders(next);
    if (!saveStored(reminderKey, next)) notify("Could not save the reminder in this browser.");
    else notify("Marked as sent. This reminder will not be listed as due again for this expiry.");
  }

  function exportCsv(filename: string, rows: (string | number)[][]) {
    const url = URL.createObjectURL(new Blob([rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n")], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a"); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url); notify("Export downloaded.");
  }

  async function copyRegistration() {
    if (!registrationUrl) return;
    try { await navigator.clipboard.writeText(registrationUrl); notify("Registration link copied."); }
    catch { notify("Could not copy automatically. Select and copy the link shown below."); }
  }

  if (!loggedIn) {
    return (
      <div className="login-screen login-screen-photo">
        <Image
          src="/login-bg.jpg"
          alt=""
          fill
          sizes="100vw"
          preload
          fetchPriority="high"
          className="login-bg"
        />
        <section className="login-card-new">
          <div className="login-toolbar"><ThemeToggle /></div>
          <div className="brand"><BrandMark logo={db.settings.logo} /><span className="brand-copy"><strong>FORM</strong><small>GYM MANAGEMENT</small></span></div>
          <h1>Welcome back.</h1>
          <p>Sign in to manage members, check-ins and payments.</p>
          <form className="stack" onSubmit={(event) => { event.preventDefault(); setLoggedIn(true); notify("Welcome back to FORM."); }}>
            <label className="field"><span>Email address</span><input type="email" defaultValue="owner@example.com" required autoComplete="username" /></label>
            <label className="field"><span>Password</span><input type="password" defaultValue="preview-only" required autoComplete="current-password" /></label>
            <Button type="submit">Sign in</Button>
          </form>
          <p className="muted">This preview does not require a real password.</p>
        </section>
      </div>
    );
  }

  const copy = pageCopy[page];

  return (
    <div className={`app-frame ${collapsed ? "collapsed" : ""}`}>
      <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
        <button className="brand" onClick={() => go("Dashboard")} aria-label="FORM dashboard"><BrandMark logo={db.settings.logo} /><span className="brand-copy"><strong>FORM</strong><small>GYM MANAGEMENT</small></span></button>
        <div className="nav-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Workspace">
          {nav.map((item) => (
            <button key={item.title} className={page === item.title || (item.title === "Members" && page === "Member profile") ? "active" : ""} onClick={() => go(item.title)} aria-label={item.title} aria-current={page === item.title ? "page" : undefined}>
              <item.icon size={18} strokeWidth={1.8} /><span className="nav-text">{item.title}</span>
              {item.title === "Approvals" && pendingSlips.length + pendingRegistrations.length ? <span className="side-count">{pendingSlips.length + pendingRegistrations.length}</span> : null}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <button className="user-chip" onClick={() => setLoggedIn(false)} aria-label="Sign out"><Avatar name={db.settings.ownerName} /><span className="user-meta"><strong>{db.settings.ownerName}</strong><small>{db.settings.ownerRole}</small></span><LogOut size={16} className="nav-text" /></button>
          <button className="collapse-btn" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>{collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}<span className="collapse-label">Collapse</span></button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <button className="icon-btn mobile-only" aria-label="Open menu" onClick={() => setMoreOpen(true)}><Menu size={18} /></button>
          <div className="relative desktop-search" style={{ flex: 1 }}>
            <label className="search-field">
              <Search size={18} />
              <input value={search} onChange={(event) => { setSearch(event.target.value); setSearchOpen(true); }} onFocus={() => setSearchOpen(true)} placeholder="Search members by name or phone" aria-label="Search members" />
              {search ? <button type="button" aria-label="Clear search" onClick={() => { setSearch(""); setSearchOpen(false); }}><X size={16} /></button> : null}
            </label>
            {searchOpen && query ? (
              <div className="popover search-pop">
                {searchResults.length ? searchResults.map((member) => (
                  <button className="list-row" key={member.id} onClick={() => openMember(member)}>
                    <Avatar name={member.name} /><div><strong>{member.name}</strong><small>{member.phone}</small></div><Badge status={member.status} />
                  </button>
                )) : <p className="muted" style={{ margin: 8 }}>No members match that search.</p>}
              </div>
            ) : null}
          </div>
          <div className="top-actions">
            <ThemeToggle />
            <div className="relative">
              <button className="icon-btn" aria-label="Notifications" onClick={() => setNotesOpen((value) => !value)}><Bell size={18} />{(pendingSlips.length + pendingRegistrations.length) ? <span className="dot" /> : null}</button>
              {notesOpen ? <div className="popover"><strong>Needs attention</strong>{pendingRegistrations.map((item) => <button className="list-row" key={item.id} onClick={() => { go("Approvals"); setApprovalTab("Registrations"); }}><div><strong>{item.name}</strong><small>Registration waiting</small></div></button>)}{pendingSlips.map((slip) => <button className="list-row" key={slip.id} onClick={() => { go("Approvals"); setApprovalTab("Slips"); }}><div><strong>{slip.name}</strong><small>{slip.type} waiting</small></div></button>)}{!pendingRegistrations.length && !pendingSlips.length ? <p className="muted">Nothing is waiting for review.</p> : null}</div> : null}
            </div>
            <button className="icon-btn" aria-label="Open settings" onClick={() => go("Settings")}><Avatar name={db.settings.ownerName} /></button>
          </div>
        </header>

        <main className="page-wrap">
          {page !== "Dashboard" ? <div className="page-head"><div><h1>{page === "Member profile" ? selected?.name || copy.title : copy.title}</h1><p>{copy.text}</p></div><div className="button-row">{page === "Members" ? <><Button variant="secondary" onClick={() => setModal("member")}><Plus size={16} /> Add member</Button><Button onClick={() => go("Registrations")}><QrCode size={16} /> Registration QR</Button></> : null}{page === "Payments" || page === "Invoices" || page === "Dues" ? <Button onClick={() => openPayment()}><Plus size={16} /> Record payment</Button> : null}{page === "Expenses" ? <Button onClick={() => setModal("expense")}><Plus size={16} /> Add expense</Button> : null}{page === "Plans" ? <Button onClick={() => setModal("plan")}><Plus size={16} /> Add plan</Button> : null}{page === "Attendance" || page === "Check in" ? <Button variant="secondary" onClick={() => go(page === "Check in" ? "Attendance" : "Check in")}>{page === "Check in" ? "View attendance" : "Check in member"}</Button> : null}{page === "Reports" || page === "Payments" || page === "Invoices" || page === "Expenses" || page === "Members" ? <Button variant="secondary" onClick={() => exportCsv(`${page.toLowerCase()}.csv`, page === "Members" ? [["Member", "Phone", "Plan", "Status"], ...members.map((member) => [member.name, member.phone, member.plan, member.status])] : page === "Expenses" ? [["Description", "Category", "Amount", "Date"], ...db.expenses.map((item) => [item.name, item.category, item.amount, item.date])] : [["Invoice", "Member", "Amount", "Status"], ...db.payments.map((item) => [item.id, item.member, item.amount, item.status])])}><Download size={16} /> Export CSV</Button> : null}</div></div> : null}

          {page === "Dashboard" ? <DashboardView db={{ ...db, members }} greeting={greeting} dateLabel={dateLabel} onOpen={(target) => { if (target === "Members") { setModal("member"); go("Members"); } else if (target === "Payments") { openPayment(); go("Payments"); } else go(target as Page); }} /> : null}

          {page === "Members" ? <>
            <div className="tabs-row" style={{ marginBottom: 16 }}>{["All members", ...statuses].map((item) => <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}</button>)}</div>
            <section className="panel">
              <div className="panel-head"><div><h2>Member directory</h2><p>{filteredMembers.length} matching members</p></div></div>
              {filteredMembers.length ? <>
                <div className="desktop-table table-wrap"><table className="data-table"><thead><tr><th>Member</th><th>Plan</th><th>Status</th><th>Expiry</th><th>Dues</th></tr></thead><tbody>{filteredMembers.map((member) => <tr key={member.id} tabIndex={0} onClick={() => openMember(member)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openMember(member); } }}><td><div className="member-cell"><Avatar name={member.name} /><div><strong>{member.name}</strong><small>{member.phone}</small></div></div></td><td>{member.plan}</td><td><Badge status={member.status} /></td><td>{displayDate(member.expiry, timezone)}</td><td className="tabular">{formatMoney(member.dues, currency)}</td></tr>)}</tbody></table></div>
                <div className="mobile-cards">{filteredMembers.map((member) => <button className="record-card" key={member.id} onClick={() => openMember(member)}><div className="member-cell"><Avatar name={member.name} /><div><strong>{member.name}</strong><small>{member.phone}</small></div></div><div className="button-row"><Badge status={member.status} /><span className="muted">{member.plan}</span></div></button>)}</div>
              </> : <Empty title="No members found" text="Try another name, phone number or filter." />}
            </section>
          </> : null}

          {page === "Member profile" ? selected ? <div className="split-2">
            <section className="panel stack">
              <div className="profile-hero"><Avatar name={selected.name} size={72} /><div><h2 style={{ margin: 0 }}>{selected.name}</h2><p className="muted">{selected.phone}</p><Badge status={selected.status} /></div></div>
              <div className="profile-grid"><div><small>Plan</small><strong>{selected.plan}</strong></div><div><small>Expiry</small><strong>{displayDate(selected.expiry, timezone)}</strong></div><div><small>Dues</small><strong className="tabular">{formatMoney(selected.dues, currency)}</strong></div><div><small>Member ID</small><strong>{selected.id}</strong></div></div>
              <div className="button-row"><Button onClick={() => checkIn(selected)}><QrCode size={16} /> Check in</Button><Button variant="secondary" onClick={() => openPayment(selected.name)}>Record payment</Button><Button variant="ghost" onClick={() => go("Members")}>Back to members</Button></div>
            </section>
            <section className="panel stack">
              <h2>Member QR</h2>
              <p className="muted">This code holds only a random token, never a name or phone number.</p>
              <RegistrationQr url={origin && db.qrTokens[selected.id] ? `${origin}/?checkin=${db.qrTokens[selected.id]}` : ""} />
              <h3>Payment history</h3>
              {db.payments.filter((payment) => payment.member === selected.name).length ? db.payments.filter((payment) => payment.member === selected.name).map((payment) => <button className="list-row" key={payment.id} onClick={() => setInvoice(payment)}><div><strong>{payment.id}</strong><small>{displayDate(payment.date, timezone)} · {payment.method}</small></div><span className="tabular">{formatMoney(payment.amount, currency)}</span><Badge status={payment.status} /></button>) : <p className="muted">No payments recorded yet.</p>}
              <h3>Attendance history</h3>
              {db.attendance.filter((entry) => entry.memberId === selected.id).length ? db.attendance.filter((entry) => entry.memberId === selected.id).map((entry) => <div className="list-row" key={entry.id}><div><strong>{entry.time}</strong><small>{displayDate(entry.date, timezone)} · {entry.method}{entry.overrideReason ? ` · ${entry.overrideReason}` : ""}</small></div></div>) : <p className="muted">No check-ins recorded yet.</p>}
            </section>
          </div> : <Empty title="Member not found" text="Choose a member from the directory." /> : null}

          {page === "Registrations" ? <div className="split-2">
            <section className="panel stack"><h2>Customer registration QR</h2><p className="muted">Customers fill in their details. You approve them before they become members.</p><RegistrationQr url={registrationUrl} /><div className="button-row"><Button variant="secondary" onClick={copyRegistration} disabled={!registrationUrl}><Copy size={16} /> Copy link</Button><Button variant="secondary" onClick={() => { const value = crypto.randomUUID(); setToken(value); saveStored(tokenKey, value); notify("A new registration QR code was generated."); }}><RefreshCw size={16} /> New QR</Button></div><label className="field"><span>Registration link</span><input value={registrationUrl} readOnly onFocus={(event) => event.target.select()} /></label>{registrationUrl ? <a className="text-link" href={registrationUrl} target="_blank" rel="noreferrer">Open customer form</a> : null}</section>
            <section className="panel stack"><h2>How it works</h2><ol className="plain-list"><li>Share the QR code with a customer.</li><li>They enter their name, phone and preferred plan.</li><li>Approve the request in Approvals.</li></ol><p className="muted">Open the QR link in another tab of this browser to see the submission appear. Other devices need a shared database.</p><Button variant="secondary" onClick={() => { go("Approvals"); setApprovalTab("Registrations"); }}>Review pending requests</Button></section>
          </div> : null}

          {page === "Check in" ? <section className="panel stack">
            <div className="tabs-row">{["Manual entry", "QR scan"].map((item) => <button key={item} className={checkInMode === item ? "active" : ""} onClick={() => { setCheckInMode(item); setCameraNote(""); }}>{item}</button>)}</div>
            {checkInMode === "Manual entry" ? (filteredMembers.length ? filteredMembers.map((member) => <div className="list-row" key={member.id}><Avatar name={member.name} /><div><strong>{member.name}</strong><small>{member.phone} · {member.plan}</small></div><Badge status={member.status} /><Button onClick={() => checkIn(member)}>{recentlyCheckedIn(db.attendance, member.id) ? "Checked in" : "Check in"}</Button></div>) : <Empty title="No matching members" text="Search by a different name or phone number." />) : <div className="scanner-box"><div className="scanner-frame"><QrCode size={72} /></div><h2>Ready to scan</h2><p className="muted">{cameraNote || "Camera scanning needs HTTPS and camera permission."}</p><label className="field" style={{ width: "min(100%, 360px)" }}><span>Paste member QR token</span><input value={scanToken} onChange={(event) => setScanToken(event.target.value)} placeholder="qr-..." /></label><div className="button-row"><Button variant="secondary" onClick={() => setCameraNote("Camera access is not connected in this preview. Try the demo scan or paste a token.")}>Enable camera</Button><Button onClick={() => scanToken ? scanMember(scanToken) : members[0] && checkIn(members[0])}>{scanToken ? "Check in token" : "Try demo scan"}</Button></div></div>}
          </section> : null}

          {page === "Attendance" ? <section className="panel">
            <div className="panel-head"><div><h2>Attendance log</h2><p>Each member can be checked in once every 2 hours.</p></div></div>
            {db.attendance.filter((entry) => !query || entry.member.toLowerCase().includes(query)).length ? <>
              <div className="desktop-table table-wrap"><table className="data-table"><thead><tr><th>Member</th><th>Time</th><th>Method</th><th>Date</th></tr></thead><tbody>{db.attendance.filter((entry) => !query || entry.member.toLowerCase().includes(query)).map((entry) => <tr key={entry.id} onClick={() => { const member = members.find((item) => item.id === entry.memberId); if (member) openMember(member); }}><td>{entry.member}</td><td>{entry.time}</td><td>{entry.method}</td><td>{displayDate(entry.date, timezone)}</td></tr>)}</tbody></table></div>
              <div className="mobile-cards">{db.attendance.filter((entry) => !query || entry.member.toLowerCase().includes(query)).map((entry) => <div className="record-card" key={entry.id}><strong>{entry.member}</strong><small>{entry.time} · {entry.method} · {displayDate(entry.date, timezone)}</small></div>)}</div>
            </> : <Empty title="No attendance yet" text="Checked-in members will appear here." />}
          </section> : null}

          {page === "Payments" || page === "Invoices" || page === "Dues" ? <>
            <div className="tabs-row" style={{ marginBottom: 16 }}>{(["Payments", "Invoices", "Dues"] as Page[]).map((item) => <button key={item} className={page === item ? "active" : ""} onClick={() => go(item)}>{item}</button>)}</div>
            {page === "Dues" ? <section className="panel">{members.filter((member) => member.dues > 0 && (!query || `${member.name} ${member.phone}`.toLowerCase().includes(query))).length ? members.filter((member) => member.dues > 0 && (!query || `${member.name} ${member.phone}`.toLowerCase().includes(query))).map((member) => <div className="list-row" key={member.id}><Avatar name={member.name} /><div><strong>{member.name}</strong><small>{member.plan} · {formatMoney(member.dues, currency)}</small></div><Badge status="Dues pending" /><Button onClick={() => openPayment(member.name)}>Record payment</Button></div>) : <Empty title="No outstanding dues" text="Members with unpaid balances will appear here." />}</section> : <section className="panel">
              <div className="toolbar" style={{ marginBottom: 12 }}><strong className="tabular">{formatMoney(db.payments.reduce((sum, item) => sum + item.amount, 0), currency)}</strong>{page === "Invoices" ? <select className="plain-input" style={{ maxWidth: 180 }} value={invoiceFilter} onChange={(event) => setInvoiceFilter(event.target.value)} aria-label="Filter invoices"><option>All invoices</option><option>Paid</option><option>Partial</option></select> : null}</div>
              {db.payments.filter((item) => (invoiceFilter === "All invoices" || page !== "Invoices" || item.status === invoiceFilter) && (!query || `${item.id} ${item.member}`.toLowerCase().includes(query))).length ? <>
                <div className="desktop-table table-wrap"><table className="data-table"><thead><tr><th>Invoice</th><th>Member</th><th>Amount</th><th>Method</th><th>Date</th><th>Status</th></tr></thead><tbody>{db.payments.filter((item) => (invoiceFilter === "All invoices" || page !== "Invoices" || item.status === invoiceFilter) && (!query || `${item.id} ${item.member}`.toLowerCase().includes(query))).map((payment) => <tr key={payment.id} onClick={() => setInvoice(payment)}><td>{payment.id}</td><td>{payment.member}</td><td className="tabular">{formatMoney(payment.amount, currency)}</td><td>{payment.method}</td><td>{displayDate(payment.date, timezone)}</td><td><Badge status={payment.status} /></td></tr>)}</tbody></table></div>
                <div className="mobile-cards">{db.payments.filter((item) => (invoiceFilter === "All invoices" || page !== "Invoices" || item.status === invoiceFilter) && (!query || `${item.id} ${item.member}`.toLowerCase().includes(query))).map((payment) => <button className="record-card" key={payment.id} onClick={() => setInvoice(payment)}><strong>{payment.id}</strong><span>{payment.member}</span><Badge status={payment.status} /></button>)}</div>
              </> : <Empty title="No matching payments" text="Try another member, invoice number or status." />}
            </section>}
          </> : null}

          {page === "Expenses" ? <section className="panel">
            <div className="panel-head"><div><h2>Expense history</h2><p className="tabular">{formatMoney(db.expenses.reduce((sum, item) => sum + item.amount, 0), currency)} recorded</p></div></div>
            {db.expenses.length ? <>
              <div className="desktop-table table-wrap"><table className="data-table"><thead><tr><th>Description</th><th>Category</th><th>Amount</th><th>Date</th><th>Paid via</th></tr></thead><tbody>{db.expenses.map((expense) => <tr key={expense.id}><td>{expense.name}</td><td>{expense.category}</td><td className="tabular">{formatMoney(expense.amount, currency)}</td><td>{displayDate(expense.date, timezone)}</td><td>{expense.method}</td></tr>)}</tbody></table></div>
              <div className="mobile-cards">{db.expenses.map((expense) => <div className="record-card" key={expense.id}><strong>{expense.name}</strong><span>{expense.category} · {formatMoney(expense.amount, currency)}</span></div>)}</div>
            </> : <Empty title="No expenses yet" text="Add a gym expense to start tracking costs." />}
          </section> : null}

          {page === "Slip upload" ? <div className="split-2"><section className="panel"><form className="stack" onSubmit={uploadSlip}><div className="segmented-new">{["Member fee", "Gym expense"].map((item) => <button type="button" key={item} className={slipType === item ? "active" : ""} onClick={() => setSlipType(item)}>{item}</button>)}</div><label className="upload-drop"><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { setSlipFile(event.target.files?.[0] || null); setSlipError(""); }} /><UploadCloud size={28} /><strong>{slipFile ? slipFile.name : "Upload or photograph a slip"}</strong><small className="muted">PNG, JPG or WEBP, max 10 MB</small></label><div className="form-grid"><label className="field"><span>{slipType === "Member fee" ? "Member" : "Description"}</span>{slipType === "Member fee" ? <select name="name" required><option value="">Select member</option>{members.map((member) => <option key={member.id}>{member.name}</option>)}</select> : <input name="name" required placeholder="What was this expense for?" />}</label><label className="field"><span>{slipType === "Member fee" ? "Plan" : "Category"}</span><select name="category">{(slipType === "Member fee" ? db.plans.map((plan) => plan.name) : expenseCategories).map((item) => <option key={item}>{item}</option>)}</select></label><label className="field"><span>Amount</span><input name="amount" type="number" min="1" required /></label><label className="field"><span>Method</span><select name="method">{paymentMethods.map((item) => <option key={item}>{item}</option>)}</select></label></div>{slipError ? <p className="error-text">{slipError}</p> : null}<Button type="submit">Submit for approval</Button></form></section><section className="panel stack"><h2>Review comes first</h2><p className="muted">Slips stay pending until an admin approves them. AI reading can be connected later. Unreadable fields should be entered by hand.</p><ol className="plain-list"><li>Upload a clear photo of the slip.</li><li>Enter the details you can read.</li><li>Submit for admin approval.</li></ol><Button variant="secondary" onClick={() => { go("Approvals"); setApprovalTab("Slips"); }}>See pending approvals</Button></section></div> : null}

          {page === "Approvals" ? <>
            <div className="tabs-row" style={{ marginBottom: 16 }}>{["Registrations", "Slips"].map((item) => <button key={item} className={approvalTab === item ? "active" : ""} onClick={() => setApprovalTab(item)}>{item} ({item === "Registrations" ? pendingRegistrations.length : pendingSlips.length})</button>)}</div>
            <section className="panel">{approvalTab === "Registrations" ? (registrations.length ? registrations.map((item) => <div className="list-row" key={item.id}><Avatar name={item.name} /><div><strong>{item.name}</strong><small>{item.phone} · {item.plan} · WhatsApp consent: {item.consent ? "Yes" : "No"}{item.notes ? ` · ${item.notes}` : ""}</small></div><Badge status={item.status} />{item.status === "Pending" ? <div className="button-row"><Button variant="secondary" onClick={() => decideRegistration(item, "Rejected")}>Reject</Button><Button onClick={() => decideRegistration(item, "Approved")}>Approve</Button></div> : null}</div>) : <Empty title="No registration requests" text="New customer submissions will appear here." />) : (db.slips.length ? db.slips.map((slip) => <div className="list-row" key={slip.id}><div><strong>{slip.name}</strong><small>{slip.type} · {slip.method} · {displayDate(slip.date, timezone)}</small></div><span className="tabular">{formatMoney(slip.amount, currency)}</span><Badge status={slip.status} />{slip.status === "Pending" ? <div className="button-row"><Button variant="secondary" onClick={() => { persist({ ...db, slips: db.slips.map((item) => item.id === slip.id ? { ...item, status: "Rejected" } : item) }); notify("Slip rejected."); }}>Reject</Button><Button onClick={() => { persist({ ...db, slips: db.slips.map((item) => item.id === slip.id ? { ...item, status: "Approved" } : item) }); notify("Slip approved."); }}>Approve</Button></div> : null}</div>) : <Empty title="Nothing to review" text="New slips will appear here for approval." />)}</section>
          </> : null}

          {page === "Reminders" ? <section className="panel">
            <div className="panel-head"><div><h2>Membership reminders</h2><p>Open WhatsApp and send yourself. Nothing is sent automatically.</p></div><Button variant="secondary" onClick={() => go("Settings")}>Message settings</Button></div>
            <div className="reminder-preview"><MessageCircle size={18} /><div><strong>Message preview</strong><p>{personalMessage(db.settings.reminderText, "Ahmed", "28 Jan 2027", 0)}</p></div></div>
            <div className="tabs-row" style={{ margin: "12px 0" }}>{["All due", "All members", "Expired", "Dues pending", "No consent", "Sent"].map((item) => <button key={item} className={reminderFilter === item ? "active" : ""} onClick={() => setReminderFilter(item)}>{item}</button>)}</div>
            {members.filter((member) => {
              const match = !query || `${member.name} ${member.phone}`.toLowerCase().includes(query);
              const sent = reminders.some((item) => item.key === reminderId(member.id, member.expiry));
              if (reminderFilter === "All members") return match;
              if (reminderFilter === "Sent") return match && sent;
              if (reminderFilter === "No consent") return match && !hasConsent(db.consent, member);
              if (reminderFilter === "Expired") return match && member.status === "Expired";
              if (reminderFilter === "Dues pending") return match && member.dues > 0;
              return match && !sent && reminderCandidates.some((item) => item.id === member.id);
            }).length ? members.filter((member) => {
              const match = !query || `${member.name} ${member.phone}`.toLowerCase().includes(query);
              const sent = reminders.some((item) => item.key === reminderId(member.id, member.expiry));
              if (reminderFilter === "All members") return match;
              if (reminderFilter === "Sent") return match && sent;
              if (reminderFilter === "No consent") return match && !hasConsent(db.consent, member);
              if (reminderFilter === "Expired") return match && member.status === "Expired";
              if (reminderFilter === "Dues pending") return match && member.dues > 0;
              return match && !sent && reminderCandidates.some((item) => item.id === member.id);
            }).map((member) => {
              const sent = reminders.find((item) => item.key === reminderId(member.id, member.expiry));
              const allowed = hasConsent(db.consent, member) && whatsappNumber(member.phone);
              const url = whatsappUrl(member.phone, personalMessage(db.settings.reminderText, member.name, displayDate(member.expiry, timezone), member.dues));
              return <div className="list-row" key={member.id}><Avatar name={member.name} /><div><strong>{member.name}</strong><small>{member.plan} · {reminderState(member.expiry, today).label}{member.dues ? ` · ${formatMoney(member.dues, currency)} due` : ""}</small></div><Badge status={hasConsent(db.consent, member) ? "Consented" : "No consent"} />{sent ? <Badge status="Sent" /> : allowed && reminderCandidates.some((item) => item.id === member.id) ? <><a className="whatsapp-link" href={url} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp</a><Button variant="secondary" onClick={() => markReminder(member)}>Mark sent</Button></> : <span className="muted">{hasConsent(db.consent, member) ? "Not due yet" : "Consent required"}</span>}</div>;
            }) : <Empty title="No reminders to show" text="Try another filter or check back when a subscription is due." />}
          </section> : null}

          {page === "Reports" ? <div className="stack">
            <div className="stat-grid">
              <div className="stat-card lime"><p className="stat-label">Income</p><p className="stat-value tabular">{formatMoney(report.metrics.monthlyRevenue, currency)}</p><div className="stat-meta"><span>Approved payments this month</span></div></div>
              <div className="stat-card white"><p className="stat-label">Expenses</p><p className="stat-value tabular">{formatMoney(report.metrics.expenses, currency)}</p><div className="stat-meta"><span>Recorded costs this month</span></div></div>
              <div className="stat-card cream"><p className="stat-label">Net income</p><p className="stat-value tabular">{formatMoney(report.metrics.netIncome, currency)}</p><div className="stat-meta"><span>Income minus expenses</span></div></div>
              <div className="stat-card white"><p className="stat-label">Dues</p><p className="stat-value tabular">{formatMoney(report.metrics.pendingDues, currency)}</p><div className="stat-meta"><span>Outstanding balances</span></div></div>
            </div>
            <section className="panel"><div className="panel-head"><div><h2>Expenses by category</h2><p>See where this month’s money is going.</p></div></div>{report.expensesByCategory.length ? <div className="category-bars">{report.expensesByCategory.map((item) => <div key={item.category}><strong>{item.category}</strong><div className="progress-track"><i style={{ width: `${Math.min(100, item.amount / Math.max(report.metrics.expenses, 1) * 100)}%` }} /></div><span className="tabular">{formatMoney(item.amount, currency)}</span></div>)}</div> : <p className="muted">No expenses recorded this month.</p>}</section>
          </div> : null}

          {page === "Plans" ? <section className="panel">{db.plans.length ? db.plans.map((plan) => <div className="list-row" key={plan.name}><div><strong>{plan.name}</strong><small>{plan.duration} · admission {formatMoney(plan.admission, currency)}</small></div><span className="tabular">{formatMoney(plan.fee, currency)}</span><button onClick={() => persist({ ...db, plans: db.plans.map((item) => item.name === plan.name ? { ...item, active: !item.active } : item) })} aria-label={`${plan.active ? "Deactivate" : "Activate"} ${plan.name}`}><Badge status={plan.active ? "Active" : "Expired"} /></button></div>) : <Empty title="No plans yet" text="Add a membership plan before registering members." />}</section> : null}

          {page === "Staff" ? <section className="panel">{db.staff.map((person) => <div className="stack" key={person.id} style={{ marginBottom: 18 }}><div className="member-cell"><Avatar name={person.name} /><div><strong>{person.name}</strong><small>{person.role} · {person.email}</small></div><Badge status={person.active ? "Active" : "Expired"} /></div>{Object.entries(person.permissions).map(([key, value]) => <label className="consent-row" key={key}><input type="checkbox" checked={value} disabled={person.role === "Admin"} onChange={() => persist({ ...db, staff: db.staff.map((item) => item.id === person.id ? { ...item, permissions: { ...item.permissions, [key]: !value } } : item) })} /><span>{key === "members" ? "Add and edit members" : key === "checkIn" ? "Check in members" : key === "payments" ? "Record payments" : "Upload slips"}</span></label>)}</div>)}</section> : null}

          {page === "Settings" ? <section className="panel settings-panel">
            <div className="logo-setting">
              <BrandMark logo={db.settings.logo} />
              <div>
                <strong>Gym logo</strong>
                <p className="muted">Shown on the sidebar, login screen, join page and invoices.</p>
                <div className="button-row">
                  <label className="logo-upload">
                    <input type="file" accept="image/png,image/jpeg,image/webp" onChange={async (event) => {
                      const file = event.target.files?.[0] || null;
                      event.target.value = "";
                      if (!file) return;
                      try {
                        const logo = await readLogoFile(file);
                        persist({ ...db, settings: { ...db.settings, logo } });
                        setLogoError("");
                        notify("Gym logo saved.");
                      } catch (error) {
                        setLogoError(error instanceof Error ? error.message : "Could not read that logo.");
                      }
                    }} />
                    {db.settings.logo ? "Replace logo" : "Add logo"}
                  </label>
                  {db.settings.logo ? <Button variant="secondary" type="button" onClick={() => { persist({ ...db, settings: { ...db.settings, logo: "" } }); setLogoError(""); notify("Gym logo removed."); }}>Remove logo</Button> : null}
                </div>
                {logoError ? <p className="error-text" role="alert">{logoError}</p> : <p className="muted">PNG, JPG or WEBP, max 5 MB.</p>}
              </div>
            </div>
            <form className="stack" onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              persist({ ...db, settings: { ...db.settings, name: String(data.get("name") || db.settings.name), phone: String(data.get("phone") || ""), address: String(data.get("address") || ""), invoicePrefix: String(data.get("prefix") || "INV-"), currency: String(data.get("currency") || "PKR"), timezone: String(data.get("timezone") || "Asia/Karachi"), reminderDays: Number(data.get("days") || db.settings.reminderDays), reminderText: String(data.get("message") || db.settings.reminderText) } });
              notify("Settings saved.");
            }}>
              <div className="form-grid">
                <label className="field"><span>Gym name</span><input name="name" defaultValue={db.settings.name} required /></label>
                <label className="field"><span>Phone</span><input name="phone" defaultValue={db.settings.phone} /></label>
                <label className="field"><span>Address</span><input name="address" defaultValue={db.settings.address} /></label>
                <label className="field"><span>Invoice prefix</span><input name="prefix" defaultValue={db.settings.invoicePrefix} /></label>
                <label className="field"><span>Currency</span><select name="currency" defaultValue={db.settings.currency}><option>PKR</option><option>USD</option><option>GBP</option></select></label>
                <label className="field"><span>Timezone</span><select name="timezone" defaultValue={db.settings.timezone}><option>Asia/Karachi</option><option>Asia/Dubai</option><option>UTC</option></select></label>
                <label className="field"><span>Reminder days</span><input name="days" type="number" min="1" defaultValue={db.settings.reminderDays} required /></label>
              </div>
              <label className="field"><span>Reminder message</span><textarea name="message" defaultValue={db.settings.reminderText} required /></label>
              <div className="button-row"><Button type="submit"><Check size={16} /> Save settings</Button></div>
            </form>
          </section> : null}
        </main>
      </div>

      <nav className="bottom-nav" aria-label="Primary">{mobileNav.map((item) => <button key={item.title} className={(item.title === "More" ? moreOpen : page === item.title || (item.title === "Payments" && ["Invoices", "Dues"].includes(page)) || (item.title === "Members" && page === "Member profile")) ? "active" : ""} onClick={() => item.title === "More" ? setMoreOpen(true) : go(item.title)}><item.icon size={18} />{item.title}</button>)}</nav>
      {moreOpen ? <><button className="nav-scrim" aria-label="Close menu" onClick={() => setMoreOpen(false)} /><div className="more-sheet" role="dialog" aria-label="More screens"><div className="sheet-handle" /><div className="more-list">{nav.filter((item) => !["Dashboard", "Members", "Check in", "Payments"].includes(item.title)).map((item) => <button key={item.title} className={page === item.title ? "active" : ""} onClick={() => go(item.title)}><item.icon size={18} /><span>{item.title}</span></button>)}</div></div></> : null}

      {modal ? <div className="dialog-backdrop" onClick={closeOverlays}><section className="dialog" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
        <button className="dialog-close icon-btn" aria-label="Close dialog" onClick={closeOverlays}><X size={18} /></button>
        {modal === "member" ? <form onSubmit={addMember}><h2>Add a member</h2><div className="form-grid"><label className="field"><span>Full name</span><input name="name" placeholder="e.g. Ahmed Khan" required /></label><label className="field"><span>Phone</span><input name="phone" placeholder="+92 300 1234567" required /></label><label className="field"><span>Plan</span><select name="plan">{db.plans.filter((plan) => plan.active).map((plan) => <option key={plan.name}>{plan.name}</option>)}</select></label><label className="field"><span>Expiry</span><input name="expiry" type="date" defaultValue={today} required /></label></div><label className="consent-row"><input type="checkbox" name="consent" /><span>Member consents to WhatsApp reminders.</span></label><div className="form-actions"><Button variant="secondary" type="button" onClick={closeOverlays}>Cancel</Button><Button type="submit">Add member</Button></div></form> : null}
        {modal === "payment" ? <form onSubmit={addPayment}><h2>Record a payment</h2><div className="form-grid"><label className="field"><span>Member</span><select name="member" defaultValue={paymentMember} required><option value="">Select member</option>{members.map((member) => <option key={member.id}>{member.name}</option>)}</select></label><label className="field"><span>Amount ({currency})</span><input name="amount" type="number" min="1" required /></label><label className="field"><span>Method</span><select name="method">{paymentMethods.map((item) => <option key={item}>{item}</option>)}</select></label><label className="field"><span>Status</span><select name="status"><option>Paid</option><option>Partial</option></select></label></div><div className="form-actions"><Button variant="secondary" type="button" onClick={closeOverlays}>Cancel</Button><Button type="submit">Save payment</Button></div></form> : null}
        {modal === "expense" ? <form onSubmit={addExpense}><h2>Add an expense</h2><div className="form-grid"><label className="field"><span>Description</span><input name="name" required /></label><label className="field"><span>Category</span><select name="category">{expenseCategories.map((item) => <option key={item}>{item}</option>)}</select></label><label className="field"><span>Amount ({currency})</span><input name="amount" type="number" min="1" required /></label><label className="field"><span>Date</span><input name="date" type="date" defaultValue={today} required /></label><label className="field"><span>Paid via</span><select name="method">{paymentMethods.map((item) => <option key={item}>{item}</option>)}</select></label></div><div className="form-actions"><Button variant="secondary" type="button" onClick={closeOverlays}>Cancel</Button><Button type="submit">Save expense</Button></div></form> : null}
        {modal === "plan" ? <form onSubmit={addPlan}><h2>Add a plan</h2><div className="form-grid"><label className="field"><span>Name</span><input name="name" required /></label><label className="field"><span>Duration</span><input name="duration" placeholder="e.g. 30 days" required /></label><label className="field"><span>Fee ({currency})</span><input name="fee" type="number" min="1" required /></label><label className="field"><span>Admission ({currency})</span><input name="admission" type="number" min="0" defaultValue="0" required /></label></div><div className="form-actions"><Button variant="secondary" type="button" onClick={closeOverlays}>Cancel</Button><Button type="submit">Save plan</Button></div></form> : null}
        {modal === "confirm" && pendingCheckIn ? <><h2>Expired membership</h2><p>{pendingCheckIn.name}’s membership has expired. Allow entry anyway?</p><label className="field"><span>Reason</span><input value={overrideReason} onChange={(event) => setOverrideReason(event.target.value)} placeholder="e.g. Renewing at reception" /></label><div className="form-actions"><Button variant="secondary" onClick={closeOverlays}>Cancel</Button><Button onClick={() => checkIn(pendingCheckIn, true, overrideReason)}>Allow entry</Button></div></> : null}
      </section></div> : null}

      {invoice ? <div className="dialog-backdrop" onClick={() => setInvoice(null)}><section className="dialog invoice-print" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label="Invoice details"><h2>Invoice {invoice.id}</h2><div className="invoice-brand"><BrandMark logo={db.settings.logo} /><p>{db.settings.name}</p></div><p>{invoice.member} · {invoice.plan}</p><p>{displayDate(invoice.date, timezone)} · {invoice.method}</p><p className="tabular">{formatMoney(invoice.amount, currency)}</p><Badge status={invoice.status} /><div className="form-actions"><Button variant="secondary" onClick={() => setInvoice(null)}>Close</Button><Button onClick={() => window.print()}><Printer size={16} /> Print / Save PDF</Button></div></section></div> : null}
      {toast ? <div className="toast" role="status">{toast}</div> : null}
    </div>
  );
}
