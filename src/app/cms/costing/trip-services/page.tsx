"use client";

import { CmsCrudView, CrudField } from "@/components/cms/CmsCrudView";

const serviceFields: CrudField[] = [
  { key: "name", label: "Service Name", type: "text", required: true },
  { key: "active", label: "Active", type: "boolean" },
];

export default function TripServicesPage() {
  return (
    <CmsCrudView
      collection="trip_services"
      title="Trip Extra Services"
      description="Manage the list of special services for the overall trip (e.g. VIP Darshan, River rafting)."
      fields={serviceFields}
      columns={["name", "active"]}
    />
  );
}
