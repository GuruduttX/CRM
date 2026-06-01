"use client";

import { CmsCrudView, CrudField } from "@/components/cms/CmsCrudView";

const fields: CrudField[] = [
  { key: "name", label: "Hotel Name", type: "text", required: true },
  { key: "destination", label: "Destination", type: "text", required: true },
  { key: "category", label: "Category", type: "select", options: ["3 Star", "4 Star", "5 Star Luxury", "Boutique", "Resort"], required: true },
  { key: "price", label: "Base Price (INR)", type: "number", required: true },
  { key: "active", label: "Active Status", type: "boolean" }
];

export default function HotelsPage() {
  return (
    <CmsCrudView
      collection="hotels"
      title="Hotel Costing Management"
      description="Manage all hotel partners, room types, and master pricing."
      fields={fields}
    />
  );
}
