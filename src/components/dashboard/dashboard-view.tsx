"use client";

import { CalendarDays, CreditCard, Dumbbell, QrCode, Receipt, TrendingUp, UploadCloud, UserPlus, Users, Wallet } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import { AttendanceChart, FinanceChart } from "@/components/dashboard/charts";
import { formatDate, formatMoney } from "@/lib/format";
import type { GymDatabase } from "@/lib/gym-db";
import { dashboardFromRecords } from "@/lib/gym-db";

export function DashboardView({
  db,
  greeting,
  dateLabel,
  onOpen,
}: {
  db: GymDatabase;
  greeting: string;
  dateLabel: string;
  onOpen: (target: string) => void;
}) {
  const data = dashboardFromRecords(db);
  const { metrics } = data;
  const currency = db.settings.currency;
  const firstName = db.settings.ownerName.split(" ")[0];
  const activeRate = metrics.totalMembers ? Math.round((metrics.activeMemberships / metrics.totalMembers) * 100) : 0;
  return (
    <>
      <section className="welcome">
        <div>
          <h1>{greeting}, {firstName}.</h1>
          <p>Here’s what’s happening at {db.settings.name} today.</p>
        </div>
        <div className="welcome-date"><CalendarDays size={16} /> {dateLabel}</div>
      </section>

      <section className="quick-row" aria-label="Quick actions">
        <button className="quick-btn primary" onClick={() => onOpen("Check in")}>
          <span className="icon-circle"><QrCode size={18} /></span>
          <span><strong>QR check-in</strong><small>Scan a member in one tap</small></span>
        </button>
        <button className="quick-btn" onClick={() => onOpen("Members")}>
          <span className="icon-circle"><UserPlus size={18} /></span>
          <span><strong>Add member</strong><small>Create a new membership</small></span>
        </button>
        <button className="quick-btn" onClick={() => onOpen("Payments")}>
          <span className="icon-circle"><CreditCard size={18} /></span>
          <span><strong>Record payment</strong><small>Log a fee or renewal</small></span>
        </button>
        <button className="quick-btn" onClick={() => onOpen("Slip upload")}>
          <span className="icon-circle"><UploadCloud size={18} /></span>
          <span><strong>Upload slip</strong><small>Send for approval</small></span>
        </button>
      </section>

      <section className="stat-grid">
        <StatCard tone="lime" icon={Users} label="Total members" value={String(metrics.totalMembers)} meta="From member records" spark={data.attendanceTrend.map((item) => item.value)} onClick={() => onOpen("Members")} />
        <StatCard tone="white" icon={Dumbbell} label="Active memberships" value={String(metrics.activeMemberships)} meta={`${activeRate}% of all members`} ring={activeRate} onClick={() => onOpen("Members")} />
        <StatCard tone="cream" icon={QrCode} label="Today’s attendance" value={String(metrics.attendanceToday)} meta="Recorded check-ins" spark={data.attendanceTrend.map((item) => item.value)} onClick={() => onOpen("Attendance")} />
        <StatCard tone="white" icon={Wallet} label="Monthly revenue" value={formatMoney(metrics.monthlyRevenue, currency)} meta="Approved payments only" spark={data.financeTrend.map((item) => item.income)} onClick={() => onOpen("Reports")} />
        <StatCard tone="white" icon={Receipt} label="Pending dues" value={formatMoney(metrics.pendingDues, currency)} meta="Follow up from Payments" onClick={() => onOpen("Dues")} />
        <StatCard tone="cream" icon={CalendarDays} label="Expiring memberships" value={String(metrics.expiringMemberships)} meta={`Due in the next ${db.settings.reminderDays} days`} onClick={() => onOpen("Reminders")} />
        <StatCard tone="white" icon={TrendingUp} label="Expenses" value={formatMoney(metrics.expenses, currency)} meta="This month’s recorded costs" spark={data.financeTrend.map((item) => item.expenses)} onClick={() => onOpen("Expenses")} />
        <StatCard tone="lime" icon={Wallet} label="Net income" value={formatMoney(metrics.netIncome, currency)} meta="Income minus expenses" onClick={() => onOpen("Reports")} />
      </section>

      <section className="dash-grid">
        <article className="panel">
          <div className="panel-head">
            <div>
              <h2>Attendance trend</h2>
              <p>Check-ins from attendance records</p>
            </div>
            <button className="text-link" onClick={() => onOpen("Attendance")}>View attendance</button>
          </div>
          <AttendanceChart data={data.attendanceTrend} />
        </article>
        <article className="panel cream">
          <div className="panel-head">
            <div>
              <h2>Revenue and expenses</h2>
              <p>From payment and expense records</p>
            </div>
            <div className="chart-legend">
              <span><i className="income" />Income</span>
              <span><i className="expense" />Expenses</span>
            </div>
          </div>
          <FinanceChart data={data.financeTrend.length ? data.financeTrend : [{ month: "Now", income: 0, expenses: 0 }]} currency={currency} />
        </article>
      </section>

      <section className="triple-grid">
        <article className="panel">
          <div className="panel-head"><div><h2>Recent check-ins</h2><p>Latest gym entries</p></div></div>
          <div className="list">
            {data.recentCheckIns.length ? data.recentCheckIns.map((entry) => {
              const member = data.members.find((item) => item.id === entry.memberId);
              return (
                <button className="list-row" key={entry.id} onClick={() => onOpen("Attendance")}>
                  <Avatar name={entry.member} />
                  <div><strong>{entry.member}</strong><small>{entry.method} · {member?.plan || "Member"}</small></div>
                  <small>{entry.time}</small>
                </button>
              );
            }) : <p className="muted">No check-ins recorded yet today.</p>}
          </div>
        </article>

        <article className="panel">
          <div className="panel-head"><div><h2>Upcoming expirations</h2><p>Members to follow up with</p></div></div>
          <div className="list">
            {data.expiring.length ? data.expiring.map((member) => (
              <button className="list-row" key={member.id} onClick={() => onOpen("Reminders")}>
                <Avatar name={member.name} />
                <div><strong>{member.name}</strong><small>Expires {formatDate(member.expiry, db.settings.timezone)}</small></div>
                <Badge status={member.status} />
              </button>
            )) : <p className="muted">No memberships are expiring soon.</p>}
          </div>
        </article>

        <article className="panel">
          <div className="panel-head"><div><h2>Pending payments</h2><p>Dues and slip approvals</p></div></div>
          <div className="list">
            {data.pendingPayments.map((payment) => (
              <button className="list-row" key={payment.id} onClick={() => onOpen("Payments")}>
                <Avatar name={payment.member} />
                <div><strong>{payment.member}</strong><small>{payment.id} · {formatMoney(payment.amount, currency)}</small></div>
                <Badge status={payment.status} />
              </button>
            ))}
            {data.pendingSlips.map((slip) => (
              <button className="list-row" key={slip.id} onClick={() => onOpen("Approvals")}>
                <span className="icon-circle"><UploadCloud size={16} /></span>
                <div><strong>{slip.name}</strong><small>{slip.type} · {formatMoney(slip.amount, currency)}</small></div>
                <Badge status={slip.status} />
              </button>
            ))}
            {!data.pendingPayments.length && !data.pendingSlips.length ? <p className="muted">Nothing is waiting for review.</p> : null}
          </div>
        </article>
      </section>
    </>
  );
}
