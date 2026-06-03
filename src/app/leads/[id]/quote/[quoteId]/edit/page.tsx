"use client";

import { useParams } from "next/navigation";
import { useLeads } from "@/lib/lead-context";
import QuoteBuilder from "@/views/QuoteBuilder";

export default function EditQuotePage() {
  const { id, quoteId } = useParams<{ id: string, quoteId: string }>();
  const { getLead } = useLeads();
  const lead = getLead(id || "");
  const quote = lead?.quotes?.find(q => q.id === quoteId);

  if (!lead || !quote) {
    return <div className="p-8 text-center text-muted-foreground">Quote not found</div>;
  }

  // Pass the entire quote as initialTemplateData, and set isEditing=true
  return (
    <QuoteBuilder 
      initialTemplateData={quote} 
      isEditing={true} 
      quoteId={quoteId} 
    />
  );
}
