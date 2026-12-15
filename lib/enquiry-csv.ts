import { statusLabels, type AdminEnquiry } from "./enquiry-types";

const columns = [
  "Enquiry ID", "Customer name", "Email", "Phone", "Location", "Google Maps URL",
  "Collection of interest", "Product ID", "Product name", "Collection ID",
  "Collection name", "Message", "Status", "Notes", "Received (UTC)", "Read status",
];

// Escape spreadsheet formulas as well as CSV delimiters and line breaks.
function csvCell(value: string) {
  const safe = /^[\s\u0000-\u001f]*[=+\-@]/.test(value) || /^[\t\r\n]/.test(value) ? "'" + value : value;
  return '"' + safe.replace(/"/g, '""') + '"';
}

export function enquiryCsvHeader() {
  return "\uFEFF" + columns.map(csvCell).join(",") + "\r\n";
}

export function enquiryCsvRow(enquiry: AdminEnquiry) {
  return [
    enquiry.id, enquiry.name, enquiry.email, enquiry.phone, enquiry.location || "",
    enquiry.locationUrl || "", enquiry.interest, enquiry.productId || "",
    enquiry.productName || "", enquiry.collectionId || "", enquiry.collectionName || "",
    enquiry.message, statusLabels[enquiry.status],
    enquiry.notes.map((note) => `${note.createdAt} ${note.text}`).join("\n"),
    enquiry.createdAt, enquiry.isNew ? "New" : "Read",
  ].map(csvCell).join(",") + "\r\n";
}
