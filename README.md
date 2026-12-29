# FORM Gym Management

FORM is a mobile-first gym management interface built with Next.js App Router, TypeScript and Tailwind CSS. This first milestone is a UI preview only: it uses sample data and in-memory interactions; it does not connect to a database, authentication, camera, AI, WhatsApp or PDF services.

## Run the preview

1. Install Node.js 20.9 or newer if it is not installed.
2. Open this folder in a terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open `http://localhost:3000`.

To stop the preview, press `Ctrl+C` in the terminal.

## Try the UI

- Open **Members** to search, filter, view a profile or add a sample member manually. Choose **Registration QR** to give customers a scannable form.
- Open **Registrations** to generate or regenerate a QR, copy its link, and open the customer form in a new tab. Customers submit their details for admin approval; approve or reject them in **Approvals → Registrations**. Preview submissions sync between tabs of the same browser; another device needs a backend to share data.
- Open **Check in** to try manual entry and the demo QR flow; actual camera access is not connected.
- Open **Invoices & payments** to access **Payments**, **Invoices** (including print/save PDF) and **Dues**. Open **Expenses** to add sample records and export CSV.
- Open **Slip upload** to select an image and submit a sample slip, then review it in **Approvals**.
- Open **Reminders** to see expiring and expired subscriptions, unpaid dues and WhatsApp consent. Use **WhatsApp** to open a prepared message and **Mark sent** only after sending it yourself. The preview does not send messages automatically.
- Open **Settings** to preview gym details, plans, staff permissions and reminders.
- Click the owner card at the bottom of the sidebar to preview the login screen; the sign-in button returns to the dashboard.

Most data resets when the page is refreshed. QR registration requests and their approval status, the current registration token, plans and manually marked reminders are stored only in your browser for this preview. Sample plans and prices are demonstration data, not hardcoded production configuration. The full development roadmap is in [Gym-System-Development-Plan.md](Gym-System-Development-Plan.md).

## Checks

- `npm run typecheck`
- `npm run build`
- `npm test`
