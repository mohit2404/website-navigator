import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WebNavigator — Browse URLs from Excel",
  description:
    "Upload an Excel, CSV or Google Sheets file and navigate websites seamlessly.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
