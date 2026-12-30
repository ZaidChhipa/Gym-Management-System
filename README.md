# FORM Gym Management

FORM is a mobile-first gym management app built with Next.js App Router, TypeScript and Tailwind CSS. The approved cream, lime and black interface is the app. Records are stored in this browser until a hosted database is connected.

Currency defaults to PKR and the timezone defaults to Asia/Karachi. Both can be changed in Settings.

## Run the app

1. Install Node.js 20.9 or newer if it is not installed.
2. Open this folder in a terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open `http://localhost:3000`.

To stop the app, press `Ctrl+C` in the terminal.

## Try the app

- Sign in on the login screen. This preview does not require a real password.
- Use the moon or sun button to switch between light mode and dark mode. The choice is saved on this device.
- Use **Dashboard** for live totals from the member, attendance, payment, expense and slip records in this browser.
- Open **Members** to search, filter, add a member or open a profile with QR, payments and attendance.
- Open **Registrations** to share the customer QR. Approve or reject submissions in **Approvals**.
- Open **Check in** for manual entry or the demo QR flow. A repeat scan within 2 hours is blocked. Expired members need a reason before entry is allowed.
- Open **Payments**, **Invoices** and **Dues** to record fees, print an invoice and follow unpaid balances.
- Open **Expenses**, **Slip upload** and **Approvals** to record costs and review pending slips.
- Open **Reminders** to send WhatsApp messages by hand, then mark them as sent.
- Open **Plans**, **Staff**, **Reports** and **Settings** to manage the gym. Settings can add or replace the gym logo.
- Open `/join?token=...` from a registration link to submit a customer form.

There is no hosted PostgreSQL or Supabase project in this repository yet. Until that is connected, the new screens keep working from the records saved in this browser. Sample members, plans and payments are demonstration data.

## Checks

- `npm run typecheck`
- `npm run build`
- `npm test`
