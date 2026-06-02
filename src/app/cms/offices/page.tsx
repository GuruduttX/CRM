"use client";

import { CmsCrudView, CrudField } from "@/components/cms/CmsCrudView";

const officeFields: CrudField[] = [
  { key: "name", label: "Office Name", type: "text", required: true },
  { key: "state", label: "State/Region", type: "text", required: true },
  { key: "country", label: "Country", type: "text", required: true },
  { key: "address", label: "Full Address", type: "text", required: true },
  { key: "phone", label: "Phone Number", type: "text", required: true },
  { key: "whatsapp", label: "WhatsApp Number", type: "text" },
  { key: "email", label: "Email Address", type: "text", required: true },
  { key: "website", label: "Website", type: "text" },
  { key: "mapsLink", label: "Google Maps Link", type: "text" },
  { key: "supportContact", label: "Support Contact", type: "text" },
  { key: "emergencyContact", label: "Emergency Contact", type: "text" },
  { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], required: true },
  { key: "isHeadOffice", label: "Is Head Office?", type: "boolean" },
];

export default function OfficesPage() {
  return (
    <CmsCrudView
      collection="offices"
      title="Company Offices"
      description="Manage all EMI office locations, contact details, and their active status. The system will automatically assign generated quotes to the correct regional office based on the customer's or destination's location."
      fields={officeFields}
      columns={["name", "state", "country", "phone", "status"]}
    />
  );
}
