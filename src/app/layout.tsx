import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FORM | Gym Management",
  description: "A better way to run your gym. Members, attendance and payments in one place.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
