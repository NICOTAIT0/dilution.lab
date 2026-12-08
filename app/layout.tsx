import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dilution Lab",
  description: "Practice pre-money, post-money and dilution calculations with instant feedback.",
};

const NAV = [["/learn", "Learn"], ["/practice", "Practice"], ["/test", "Test"], ["/results", "Results"]];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-slate-200 bg-white">
          <nav className="mx-auto flex max-w-2xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
            <Link href="/" className="mr-auto font-semibold text-indigo-700">Dilution Lab</Link>
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} className="text-sm text-slate-600 hover:text-slate-900">{label}</Link>
            ))}
          </nav>
        </header>
        <main className="mx-auto max-w-2xl space-y-4 px-4 py-6">{children}</main>
        <footer className="mx-auto max-w-2xl px-4 pb-8 text-xs text-slate-500">
          Course prototype. Feedback is simulated AI (written rules, not a live model). Simplified math: no option pools, convertibles or preference terms.
        </footer>
      </body>
    </html>
  );
}
