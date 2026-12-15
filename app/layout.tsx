import type { Metadata } from "next";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { formatLocationName, getShowrooms, groupShowrooms } from "../lib/locations";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Durgo Steel",
  description: "Durgo Steel — quality steel products and services.",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const showroomRegions = Object.keys(groupShowrooms(getShowrooms())).map(formatLocationName);
  return <html lang="en"><body><Header />{children}<Footer showroomRegions={showroomRegions} /></body></html>;
}
