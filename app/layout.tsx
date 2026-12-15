import type { Metadata } from "next";
import Header from "./components/Header";
import Footer from "./components/Footer";
import PublicOnly from "./components/PublicOnly";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Petra Steel Door",
  description: "Petra Steel Door — steel doors and more.",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <PublicOnly><Header /></PublicOnly>
        {children}
        <PublicOnly><Footer /></PublicOnly>
      </body>
    </html>
  );
}
