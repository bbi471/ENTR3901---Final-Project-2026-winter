import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BookMatch AI | Find your next favorite",
  description: "Thoughtful book recommendations, matched to the way you think and feel.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}