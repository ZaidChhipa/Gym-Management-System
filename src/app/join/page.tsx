"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Dumbbell, ShieldCheck } from "lucide-react";
import { initialPlans } from "@/lib/data";
import { gymToday, initialRegistrations, plansKey, readStored, registrationKey, saveStored, whatsappNumber } from "@/lib/workflows";
import type { Registration } from "@/lib/workflows";

export default function JoinPage() {
  const [token, setToken] = useState("");
  const [ready, setReady] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [plans, setPlans] = useState(initialPlans);

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("token") || "";
    setToken(value);
    setPlans(readStored(plansKey, initialPlans));
    setReady(true);
  }, []);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    if (!name || !whatsappNumber(phone)) { setError("Enter your full name and a valid Pakistani phone number."); return; }
    const registration: Registration = { id: `REG-${crypto.randomUUID()}`, token, name, phone, plan: String(data.get("plan") || ""), gender: String(data.get("gender") || ""), notes: String(data.get("notes") || ""), consent: data.get("consent") === "on", status: "Pending", created: gymToday() };
    const previous = readStored<Registration[]>(registrationKey, initialRegistrations);
    if (previous.some(item => item.token === token && item.phone.replace(/\D/g, "") === phone.replace(/\D/g, "") && item.status !== "Rejected")) { setError("A registration for this phone number is already pending or approved."); return; }
    if (!saveStored(registrationKey, [registration, ...previous])) { setError("Could not save your registration in this browser. Please try again."); return; }
    setDone(true);
  }

  return <div className="login-page join-page"><div className="login-brand"><span className="brand-icon"><Dumbbell size={28}/></span><strong>FORM<span>.</span></strong><small>GYM MANAGEMENT</small></div><section className="login-card"><div className="eyebrow"><i/> MEMBER REGISTRATION</div><h1>{done ? "You’re on the list" : "Join the gym"}<span>.</span></h1><p>{done ? "Your details were submitted for admin approval. You’ll be added after the gym reviews your request." : "Fill in your details below. The gym will review your request before adding you."}</p>{!ready ? <p>Loading registration…</p> : !/^[a-zA-Z0-9-]{8,80}$/.test(token) ? <p className="error-text" role="alert">This registration link is invalid. Please ask the gym for a new QR code.</p> : done ? <div className="join-success"><CheckCircle2 size={42}/><strong>Submitted for approval</strong><small>You can now close this page.</small></div> : <form onSubmit={submit}><label className="field"><span>Full name</span><input name="name" placeholder="e.g. Ahmed Khan" required/></label><label className="field"><span>Phone number</span><input name="phone" type="tel" placeholder="+92 300 1234567" required/></label><label className="field"><span>Preferred plan</span><select name="plan" required>{plans.filter(plan => plan.active).map(plan => <option key={plan.name}>{plan.name}</option>)}</select></label><label className="field"><span>Gender (optional)</span><select name="gender"><option value="">Prefer not to say</option><option>Female</option><option>Male</option><option>Other</option></select></label><label className="field"><span>Notes (optional)</span><textarea name="notes" placeholder="Anything we should know?"/></label><label className="consent"><input type="checkbox" name="consent"/><span>I agree to receive membership reminders on WhatsApp.</span></label>{error && <p className="error-text" role="alert">{error}</p>}<button className="button primary" type="submit">Submit registration <ArrowRight size={18}/></button></form>}<small><ShieldCheck size={14}/> Your details are only used for your gym membership.</small></section></div>;
}
