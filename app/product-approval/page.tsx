import type { Metadata } from "next";
import { ProductApprovalClient } from "../../components/product-approval-client";
import { productApprovalCatalog } from "../../lib/product-approval-catalog";
import "./product-approval.css";

export const metadata: Metadata = {
  title: "Product approval | Petra Steel Door",
  robots: { index: false, follow: false },
};

export default function ProductApprovalPage() {
  return <main className="product-approval-page"><ProductApprovalClient products={productApprovalCatalog} /></main>;
}
