"use client";

import { CmsCrudView, CrudField } from "@/components/cms/CmsCrudView";
import { TEMPLATE_METADATA } from "@/pdf-templates";

const headerImageFields: CrudField[] = [
  { key: "title", label: "Image Title", type: "text", required: true },
  { 
    key: "template", 
    label: "Template Category", 
    type: "select", 
    options: TEMPLATE_METADATA.map(t => t.label),
    required: true 
  },
  { key: "url", label: "Image URL", type: "image", required: true },
  { key: "tags", label: "Image Tags", type: "tagList", required: true },
];

export default function HeaderImagesPage() {
  return (
    <CmsCrudView
      collection="heroImages"
      title="Hero Images Library"
      description="Manage the images used in the PDF templates. The system will automatically select an appropriate image from this library based on the quote's destination and themes."
      fields={headerImageFields}
      columns={["title", "template", "url", "tags"]}
    />
  );
}
