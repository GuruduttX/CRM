"use client";

import { CmsCrudView, CrudField } from "@/components/cms/CmsCrudView";

const serviceFields: CrudField[] = [
  { key: "name", label: "Service Name", type: "text", required: true },
  { key: "active", label: "Active", type: "boolean" },
];

export default function HotelServicesPage() {
  return (
    <CmsCrudView
      collection="hotel_services"
      title="Hotel Extra Services"
      description="Manage the list of special inclusions and extra services available for hotels (e.g. Special dinner, Honeymoon cake)."
      fields={serviceFields}
      columns={["name", "active"]}
    />
  );
}
