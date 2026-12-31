import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Home | StudySync",
    template: "%s | StudySync",
  },
  description: "Student Productivity Platform",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <footer>© 2026 StudySync · Student Productivity Platform</footer>
      </body>
    </html>
  );
}
