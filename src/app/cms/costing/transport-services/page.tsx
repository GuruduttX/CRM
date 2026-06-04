"use client";

import { CmsCrudView, CrudField } from "@/components/cms/CmsCrudView";

const serviceFields: CrudField[] = [
  { key: "name", label: "Service Name", type: "text", required: true },
  { key: "active", label: "Active", type: "boolean" },
];

export default function TransportServicesPage() {
  return (
    <CmsCrudView
      collection="transport_services"
      title="Transport Extra Services"
      description="Manage the list of extra services and sightseeing options available for transportation (e.g. Side destination trip)."
      fields={serviceFields}
      columns={["name", "active"]}
    />
  );
}
