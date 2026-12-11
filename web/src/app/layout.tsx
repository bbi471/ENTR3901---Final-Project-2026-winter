import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "GameWiseMatch · Research-backed game marketing",
  description:
    "Explore fictional game catalog fixtures and review feedback with a human approval workflow.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link className="brand" href="/" aria-label="GameWiseMatch home">
            <span className="brand-mark" aria-hidden="true">G</span>
            <span>GameWiseMatch</span>
          </Link>
          <nav className="nav" aria-label="Main navigation">
            <Link href="/games">Game catalog</Link>
            <Link href="/feedback">Feedback dashboard</Link>
            <Link href="/sign-in">Sign in</Link>
            <Link href="/sign-up">Create account</Link>
          </nav>
        </header>
        <main className="main">{children}</main>
        <footer className="footer">
          Synthetic fixtures are labeled and are never live data. Nothing is
          posted or exported without human approval.
        </footer>
      </body>
    </html>
  );
}
