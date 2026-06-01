"use client";

import { CmsCrudView, CrudField } from "@/components/cms/CmsCrudView";

const headerImageFields: CrudField[] = [
  { key: "title", label: "Image Title", type: "text", required: true },
  { 
    key: "category", 
    label: "Template Category", 
    type: "select", 
    options: ["Spiritual", "Honeymoon", "Family", "Beach", "Standard", "Adventure", "Hills & Mountains"],
    required: true 
  },
  { key: "url", label: "Image URL", type: "image", required: true },
  { key: "active", label: "Active", type: "boolean" },
];

export default function HeaderImagesPage() {
  return (
    <CmsCrudView
      collection="media"
      title="Header Images Library"
      description="Manage the images used in the PDF templates. AI will automatically select an appropriate image from this library based on the quote's details and matching template category."
      fields={headerImageFields}
      columns={["title", "category", "url", "active"]}
    />
  );
}
