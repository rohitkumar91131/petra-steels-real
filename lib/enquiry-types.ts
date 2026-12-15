export const enquiryStatuses = ["pending", "in_progress", "contacted", "completed", "closed", "archived"] as const;
export type EnquiryStatus = (typeof enquiryStatuses)[number];

export const statusLabels: Record<EnquiryStatus, string> = {
  pending: "Pending",
  in_progress: "In progress",
  contacted: "Contacted",
  completed: "Completed",
  closed: "Closed",
  archived: "Archived",
};

export function isEnquiryStatus(value: unknown): value is EnquiryStatus {
  return typeof value === "string" && (enquiryStatuses as readonly string[]).includes(value);
}

export type EnquiryNote = { id: string; text: string; createdAt: string };
export type AdminEnquiry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
  createdAt: string;
  status: EnquiryStatus;
  isNew: boolean;
  location?: string;
  locationUrl?: string;
  notes: EnquiryNote[];
  productId?: string;
  productName?: string;
  productSlug?: string;
  productImage?: string;
  collectionId?: string;
  collectionName?: string;
  collectionImage?: string;
};
