"use client";

import { CmsCrudView, CrudField } from "@/components/cms/CmsCrudView";

const serviceFields: CrudField[] = [
  { key: "name", label: "Service Name", type: "text", required: true },
  { 
    key: "category", 
    label: "Category", 
    type: "select", 
    options: ["Sightseeing", "Extra Hotel Service", "Special Trip Service", "Other"],
    required: true 
  },
  { key: "destination", label: "Destination", type: "text", required: false },
  { key: "price", label: "Price (Optional)", type: "number", required: false },
  { key: "active", label: "Active", type: "boolean" },
];

export default function ServicesPage() {
  return (
    <CmsCrudView
      collection="services"
      title="Services Management"
      description="Manage all extra services, sightseeing options, and special services here. Price is optional as it may vary per destination or quote."
      fields={serviceFields}
      columns={["name", "category", "destination", "price", "active"]}
    />
  );
}
