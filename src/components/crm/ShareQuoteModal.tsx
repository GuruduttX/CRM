"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Quote } from "@/lib/crm-data";
import { toast } from "sonner";
import { Copy, Send, Download, Check } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  quote: Quote;
  leadName: string;
}

export const ShareQuoteModal = ({ open, onOpenChange, quote, leadName }: Props) => {
  const [copied, setCopied] = useState(false);

  const generateWhatsAppMsg = () => {
    return `*Hello ${quote.customerDetails.name},* 👋\n\n` +
      `Here is the quotation for your trip to *${quote.tripDetails.destination}*.\n\n` +
      `🗓 *Dates:* ${quote.tripDetails.totalNights} Nights / ${quote.tripDetails.totalDays} Days\n` +
      `👥 *Travellers:* ${quote.travellers.adults} Adults` + (quote.travellers.children > 0 ? `, ${quote.travellers.children} Children` : "") + `\n\n` +
      `🏨 *Hotels:*\n${quote.services.hotels.map(h => `- ${h.name} (${h.stars}) - ${h.nights} Nights`).join("\n")}\n\n` +
      `💰 *Total Package Price:* ${quote.pricing.currency === "USD" ? "$" : "₹"}${quote.pricing.totals.sellingPrice.toLocaleString()}\n\n` +
      `Please let me know if you need any changes. We are happy to customize it further!\n\n` +
      `Best Regards,\n` +
      `*Experience My India*`;
  };

  const generateEmailHtml = () => {
    return `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Your Travel Quotation</h2>
        <p>Dear ${quote.customerDetails.name},</p>
        <p>Thank you for choosing Experience My India. We have prepared a customized itinerary for your trip to <b>${quote.tripDetails.destination}</b>.</p>
        
        <h3>Trip Overview</h3>
        <ul>
          <li><b>Duration:</b> ${quote.tripDetails.totalNights} Nights / ${quote.tripDetails.totalDays} Days</li>
          <li><b>Travellers:</b> ${quote.travellers.adults} Adults${quote.travellers.children > 0 ? `, ${quote.travellers.children} Children` : ""}</li>
          <li><b>Total Price:</b> ${quote.pricing.currency === "USD" ? "$" : "₹"}${quote.pricing.totals.sellingPrice.toLocaleString()} (Including GST)</li>
        </ul>

        <h3>Accommodations</h3>
        <ul>
          ${quote.services.hotels.map(h => `<li>${h.name} (${h.stars}) - ${h.nights} Nights</li>`).join("")}
        </ul>

        <p>We look forward to creating wonderful memories for you. Please let us know if you would like to proceed with this booking.</p>
        <br/>
        <p>Best regards,<br/><b>Experience My India Team</b></p>
      </div>
    `;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPDF = async () => {
    const html2pdf = (await import("html2pdf.js")).default;
    const element = document.getElementById("quote-pdf-content");
    if (!element) {
      toast.error("Could not generate PDF");
      return;
    }
    
    // Temporarily make it visible for printing if hidden
    const originalDisplay = element.style.display;
    element.style.display = "block";
    
    const opt = {
      margin: 10,
      filename: `Quotation_${quote.customerDetails.name.replace(/\s/g, "_")}.pdf`,
      image: { type: 'jpeg' as const, quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm' as const, format: 'a4', orientation: 'portrait' as const }
    };
    
    toast.promise(html2pdf().from(element).set(opt).save(), {
      loading: "Generating PDF...",
      success: () => {
        element.style.display = originalDisplay;
        return "PDF Downloaded Successfully";
      },
      error: () => {
        element.style.display = originalDisplay;
        return "Error generating PDF";
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>Share Quotation: {quote.id}</DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="whatsapp" className="w-full">
          <div className="px-6 border-b border-border">
            <TabsList className="w-full justify-start h-12 bg-transparent p-0">
              <TabsTrigger value="whatsapp" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 px-6 bg-transparent">WhatsApp</TabsTrigger>
              <TabsTrigger value="email" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 px-6 bg-transparent">Email</TabsTrigger>
              <TabsTrigger value="pdf" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 px-6 bg-transparent">PDF Export</TabsTrigger>
            </TabsList>
          </div>

          <div className="p-6 min-h-[300px]">
            <TabsContent value="whatsapp" className="mt-0 space-y-4">
              <div className="p-4 bg-secondary/50 rounded-md text-[13px] whitespace-pre-wrap font-mono border border-border/50 max-h-[300px] overflow-y-auto">
                {generateWhatsAppMsg()}
              </div>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => copyToClipboard(generateWhatsAppMsg())}>
                  {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />} 
                  {copied ? "Copied" : "Copy Message"}
                </Button>
                <Button className="flex-1 bg-green-600 hover:bg-green-700 text-white" onClick={() => window.open(`https://wa.me/${quote.customerDetails.whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent(generateWhatsAppMsg())}`, '_blank')}>
                  <Send className="w-4 h-4 mr-2" /> Send via WhatsApp
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="email" className="mt-0 space-y-4">
              <div className="p-4 bg-secondary/50 rounded-md text-[13px] border border-border/50 max-h-[300px] overflow-y-auto" dangerouslySetInnerHTML={{__html: generateEmailHtml()}}>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => copyToClipboard(generateEmailHtml())}>
                  <Copy className="w-4 h-4 mr-2" /> Copy HTML
                </Button>
                <Button className="flex-1" onClick={() => window.location.href = `mailto:${quote.customerDetails.email}?subject=Your Travel Quotation - Experience My India&body=${encodeURIComponent("Please find the quotation HTML below (requires HTML capable email client) or attach the PDF.")}`}>
                  <Send className="w-4 h-4 mr-2" /> Open Mail App
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="pdf" className="mt-0 space-y-6 flex flex-col items-center justify-center py-8">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mb-4">
                <Download className="w-8 h-8" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="font-semibold text-lg">Generate PDF Itinerary</h3>
                <p className="text-muted-foreground text-sm max-w-sm mx-auto">Create a beautifully formatted PDF document including cover page, pricing, and day-wise itinerary.</p>
              </div>
              <Button onClick={handleDownloadPDF} size="lg" className="px-8 mt-2">
                Download PDF
              </Button>
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
