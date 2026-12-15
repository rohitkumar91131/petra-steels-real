import type { Metadata } from "next";
import adminCopy from "../../data/admin.json";
import { AdminDashboard } from "../../components/admin-dashboard";
import "./admin.css";

export const metadata: Metadata = {
  title: "Enquiry dashboard | Petra Steel Door",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <main className="admin-page"><div className="admin-wrap"><AdminDashboard copy={adminCopy} /></div></main>;
}
