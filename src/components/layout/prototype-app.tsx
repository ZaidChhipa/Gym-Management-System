"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bell, CalendarDays, ChevronLeft, ChevronRight, CreditCard, Dumbbell, FileText, LayoutDashboard,
  Menu, MessageCircle, MoreHorizontal, QrCode, Search, Settings, ShieldCheck, UploadCloud, Users, Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { greetingForHour } from "@/lib/format";
import { loadDatabase, seedDatabase, type GymDatabase } from "@/lib/gym-db";
import { gymSettings, members, slips } from "@/lib/prototype/dashboard-data";

const nav: { title: string; icon: LucideIcon; badge?: number }[] = [
  { title: "Dashboard", icon: LayoutDashboard },
  { title: "Members", icon: Users },
  { title: "Check in", icon: QrCode },
  { title: "Attendance", icon: CalendarDays },
  { title: "Payments", icon: CreditCard },
  { title: "Expenses", icon: Wallet },
  { title: "Slip upload", icon: UploadCloud },
  { title: "Approvals", icon: ShieldCheck, badge: slips.length },
  { title: "Reports", icon: FileText },
  { title: "Reminders", icon: MessageCircle },
  { title: "Staff", icon: Users },
  { title: "Settings", icon: Settings },
];

const mobileNav = [
  { title: "Dashboard", icon: LayoutDashboard },
  { title: "Members", icon: Users },
  { title: "Check in", icon: QrCode },
  { title: "Payments", icon: CreditCard },
  { title: "More", icon: MoreHorizontal },
];

export default function PrototypeApp() {
  const [page, setPage] = useState("Dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [ready, setReady] = useState(false);
  const [db, setDb] = useState<GymDatabase>(seedDatabase());
  const [greeting, setGreeting] = useState("Welcome back");
  const [dateLabel, setDateLabel] = useState("Today");

  useEffect(() => {
    const now = new Date();
    setGreeting(greetingForHour(now.getHours()));
    setDateLabel(now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: gymSettings.timezone }));
    setDb(loadDatabase());
    const timer = window.setTimeout(() => setReady(true), 350);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const results = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return [];
    return members.filter((member) => member.name.toLowerCase().includes(query) || member.phone.includes(query));
  }, [search]);

  function openPage(target: string) {
    setPage(target);
    setMoreOpen(false);
    setSearchOpen(false);
    setNotesOpen(false);
    if (target !== "Dashboard") setToast(`${target} will use this design after you approve the dashboard.`);
  }

  return (
    <div className={`app-frame ${collapsed ? "collapsed" : ""}`}>
      <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
        <div className="brand">
          <span className="brand-mark"><Dumbbell size={20} /></span>
          <span className="brand-copy"><strong>FORM</strong><small>GYM MANAGEMENT</small></span>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="side-nav">
          {nav.map((item) => (
            <button key={item.title} className={page === item.title ? "active" : ""} onClick={() => openPage(item.title)} aria-label={item.title} aria-current={page === item.title ? "page" : undefined}>
              <item.icon size={18} strokeWidth={1.8} />
              <span className="nav-text">{item.title}</span>
              {item.badge ? <span className="side-count">{item.badge}</span> : null}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="user-chip">
            <Avatar name={gymSettings.ownerName} />
            <span className="user-meta"><strong>{gymSettings.ownerName}</strong><small>{gymSettings.ownerRole}</small></span>
          </div>
          <button className="collapse-btn" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            <span className="collapse-label">Collapse</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <button className="icon-btn mobile-only" aria-label="Open menu" onClick={() => setMoreOpen(true)}><Menu size={18} /></button>
          <div className="relative desktop-search" style={{ flex: 1 }}>
            <label className="search-field">
              <Search size={18} />
              <input
                value={search}
                onChange={(event) => { setSearch(event.target.value); setSearchOpen(true); }}
                onFocus={() => setSearchOpen(true)}
                placeholder="Search members by name or phone"
                aria-label="Search members"
              />
            </label>
            {searchOpen && search ? (
              <div className="popover search-pop">
                {results.length ? results.map((member) => (
                  <button className="list-row" key={member.id} onClick={() => openPage("Members")}>
                    <Avatar name={member.name} photo={member.photo} />
                    <div><strong>{member.name}</strong><small>{member.phone}</small></div>
                  </button>
                )) : <p style={{ margin: 8, color: "var(--muted)" }}>No members match that search.</p>}
              </div>
            ) : null}
          </div>
          <div className="top-actions">
            <div className="relative">
              <button className="icon-btn" aria-label="Notifications" onClick={() => setNotesOpen((value) => !value)}>
                <Bell size={18} />
                <span className="dot" />
              </button>
              {notesOpen ? (
                <div className="popover">
                  <strong>Needs attention</strong>
                  {slips.map((slip) => (
                    <button className="list-row" key={slip.id} onClick={() => openPage("Approvals")}>
                      <div><strong>{slip.title}</strong><small>{slip.type} waiting for approval</small></div>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <Avatar name={gymSettings.ownerName} />
          </div>
        </header>

        <main className="page-wrap">
          {!ready ? (
            <div className="stat-grid">
              {Array.from({ length: 8 }).map((_, index) => <div className="skeleton" key={index} style={{ height: 168 }} />)}
            </div>
          ) : page === "Dashboard" ? (
            <DashboardView db={db} greeting={greeting} dateLabel={dateLabel} onOpen={openPage} />
          ) : (
            <section className="panel empty">
              <span className="icon-circle"><Dumbbell size={20} /></span>
              <h2>{page}</h2>
              <p>This screen is ready for the same visual system. I’ll restyle it after you approve the dashboard direction.</p>
              <div className="coming-actions">
                <Button onClick={() => setPage("Dashboard")}>Back to dashboard</Button>
              </div>
            </section>
          )}
        </main>
      </div>

      <nav className="bottom-nav" aria-label="Primary">
        {mobileNav.map((item) => (
          <button
            key={item.title}
            className={(item.title === "More" ? moreOpen : page === item.title) ? "active" : ""}
            onClick={() => item.title === "More" ? setMoreOpen(true) : openPage(item.title)}
          >
            <item.icon size={18} />
            {item.title}
          </button>
        ))}
      </nav>

      {moreOpen ? (
        <>
          <button className="nav-scrim" aria-label="Close menu" onClick={() => setMoreOpen(false)} />
          <div className="more-sheet" role="dialog" aria-label="More screens">
            <div className="sheet-handle" />
            <div className="more-list">
              {nav.filter((item) => !["Dashboard", "Members", "Check in", "Payments"].includes(item.title)).map((item) => (
                <button key={item.title} className={page === item.title ? "active" : ""} onClick={() => openPage(item.title)}>
                  <item.icon size={18} />
                  <span>{item.title}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      ) : null}

      {toast ? <div className="toast" role="status">{toast}</div> : null}
    </div>
  );
}
