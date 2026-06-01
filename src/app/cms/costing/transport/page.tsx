"use client";

import { CmsCrudView, CrudField } from "@/components/cms/CmsCrudView";

const fields: CrudField[] = [
  { key: "type", label: "Vehicle Type", type: "text", required: true },
  { key: "category", label: "Category", type: "select", options: ["Hatchback", "Sedan", "SUV", "Luxury Sedan", "Tempo Traveller"], required: true },
  { key: "capacity", label: "Seating Capacity", type: "number", required: true },
  { key: "perDayPrice", label: "Per Day Cost (INR)", type: "number", required: true },
  { key: "active", label: "Active Status", type: "boolean" }
];

export default function TransportPage() {
  return (
    <CmsCrudView
      collection="transports"
      title="Transport Pricing Management"
      description="Manage vehicle fleet, capacities, and route pricing models."
      fields={fields}
    />
  );
}
