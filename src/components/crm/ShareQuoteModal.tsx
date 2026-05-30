import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Quote } from "@/lib/crm-data";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Lightbulb, Send, Copy, ChevronDown, Download, X, FileText, RefreshCw } from "lucide-react";
import { useState, useMemo, useRef } from "react";
import { toast } from "sonner";

export const ShareQuoteModal = ({ open, onOpenChange, quote, leadName, leadId }: { open: boolean, onOpenChange: (open: boolean) => void, quote: Quote, leadName: string, leadId: string }) => {
  const [activeTab, setActiveTab] = useState<'whatsapp' | 'email' | 'pdf'>('whatsapp');
  const [hideTotal, setHideTotal] = useState(false);
  const [includePdf, setIncludePdf] = useState(false);
  const [priceBreakup, setPriceBreakup] = useState(false);
  const [removeItinerary, setRemoveItinerary] = useState(false);
  const [removeTerms, setRemoveTerms] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  
  const emailRef = useRef<HTMLDivElement>(null);

  const isINR = quote.pricing.currency === "INR";
  const curr = isINR ? "INR" : quote.pricing.currency;
  const startDateStr = quote.tripDetails.startDate ? new Date(quote.tripDetails.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Flexible';
  const paxStr = `${quote.travellers.adults} Adults${quote.travellers.children > 0 ? `, ${quote.travellers.children} Kids` : ''}`;

  const getHotelPrice = (h: any) => h.pricing?.totalPrice ?? h.pricingDetails.reduce((a: number, p: any) => a + p.roomPrice * h.occupancy.noOfRooms + p.awebPrice * h.occupancy.aweb + p.cwebPrice * h.occupancy.cweb + p.cnbPrice * h.occupancy.cnb, 0);


  const whatsappMessage = useMemo(() => {
    let msg = `Hi ${quote.customerDetails.name},\n\n`;
    msg += `Greetings from Experience My India.\n\n`;
    msg += `Thank you for your query with us. As per your requirements, following are the package details.\n\n`;
    
    msg += `Trip ID ${quote.id.replace('QT-', '')}\n`;
    msg += `---------\n`;
    msg += `*${quote.tripDetails.destination} Tour Package Trip*\n`;
    msg += `• *${startDateStr}* for *${quote.tripDetails.totalNights} Nights, ${quote.tripDetails.totalDays} Days*\n`;
    msg += `• *${paxStr}*\n\n`;

    if (!hideTotal) {
      msg += `*Total Price (${curr}): ${quote.pricing.totals.sellingPrice.toLocaleString()} /-* ${quote.pricing.gstEnabled ? '(inc. GST)' : ''}\n\n`;
    }

    if (quote.services.hotels.length > 0) {
      msg += `🏨 *Hotels*\n----------\n`;
      quote.services.hotels.forEach(h => {
        msg += `*Night ${h.stayNights.map((n: string) => n.replace(/night_/i, '').replace(/night\s*/i, '').trim()).join(', ')}* at *${h.city}*\n`;
        msg += `Hotel ${h.name} (${h.stars} Star)\n`;
        msg += `${h.mealPlan} • ${h.occupancy.noOfRooms} ${h.roomType}\n`;
        
        // Add extra hotel services if any
        const hInclusions = quote.services.hotelInclusions?.filter(hi => hi.hotelId === h.id);
        if (hInclusions && hInclusions.length > 0) {
          msg += `+ Extra Services: ${hInclusions.map(hi => hi.service).join(', ')}\n`;
        }
        msg += `\n`;
      });
    }

    if (quote.services.flights.length > 0) {
      msg += `✈️ *Flights*\n----------\n`;
      quote.services.flights.forEach(f => {
        msg += `*${f.segments[0].title}*\n`;
        f.segments[0].hops.forEach(hop => {
          msg += `${hop.airline} ${hop.flightNumber}: ${hop.departureAirport} → ${hop.arrivalAirport}\n`;
        });
        msg += `\n`;
      });
    }
    
    if (quote.services.transports.length > 0) {
      msg += `🚗 *Transportation*\n----------\n`;
      quote.services.transports.forEach(t => {
        msg += `*${t.serviceLocations}*\n`;
        msg += `${t.pricing.map(p => `${p.qty}x ${p.type}`).join(', ')} for ${t.days.length} Days\n\n`;
      });
    }

    if (quote.itinerary?.inclusions?.length > 0) {
      msg += `✅ *Inclusions*\n----------\n`;
      quote.itinerary.inclusions.forEach(inc => {
        msg += `• ${inc}\n`;
      });
      msg += `\n`;
    }

    if (quote.services.extras?.length > 0) {
      msg += `✨ *Extras*\n----------\n`;
      quote.services.extras.forEach(ex => {
        msg += `*${ex.serviceName}* (Day ${ex.dateId.replace('night_', '').replace('day_', '')})\n`;
        if (ex.comments) msg += `${ex.comments}\n`;
      });
      msg += `\n`;
    }

    if (quote.services.extraTransports?.length > 0) {
      msg += `🚕 *Extra Transportation*\n----------\n`;
      quote.services.extraTransports.forEach(t => {
        msg += `*${t.service}* (Day ${t.day.replace('night_', '').replace('day_', '')})\n`;
        if (t.comments) msg += `${t.comments}\n`;
      });
      msg += `\n`;
    }

    msg += `Please let me know if you would like to proceed or need any changes.\n\nBest Regards,\nSales Team`;

    return msg;
  }, [quote, hideTotal, curr, startDateStr, paxStr]);

  const handleCopyWhatsApp = () => {
    navigator.clipboard.writeText(whatsappMessage);
    toast.success("Message copied to clipboard!");
  };

  const handleCopyEmail = () => {
    if (!emailRef.current) return;
    try {
      const range = document.createRange();
      range.selectNodeContents(emailRef.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      document.execCommand("copy");
      selection?.removeAllRanges();
      toast.success("Email copied with formatting!");
    } catch (e) {
      toast.error("Failed to copy email");
    }
  };

  const handleExportWord = () => {
    if (!emailRef.current) return;
    const htmlContent = emailRef.current.innerHTML;
    const preHtml = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Export</title></head><body>";
    const postHtml = "</body></html>";
    const html = preHtml + htmlContent + postHtml;

    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Quote_${quote.id}_Email.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Word document downloaded!");
  };

  const handleDownloadPdf = async (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    if (isGeneratingPdf) return;
    
    setIsGeneratingPdf(true);
    toast.info("Generating high-quality PDF...");
    
    try {
      const res = await fetch('/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quote }),
      });

      if (!res.ok) throw new Error(await res.text());

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${quote.customerDetails.name.replace(/\\s+/g, '_')}_Itinerary.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("PDF Downloaded successfully!");
    } catch (err) {
      console.error('PDF export failed', err);
      toast.error("Error generating PDF. Check server logs.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleWhatsApp = () => {
    const encoded = encodeURIComponent(whatsappMessage);
    window.open(`https://wa.me/${quote.customerDetails.whatsapp?.replace(/[^0-9]/g, '') || ''}?text=${encoded}`, '_blank');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[850px] p-0 overflow-hidden bg-white rounded-lg [&>button]:hidden">
        <DialogHeader className="px-6 py-4 border-b border-border bg-white flex flex-row items-center justify-between">
          <DialogTitle className="text-[18px] font-bold">Share Package</DialogTitle>
          <button onClick={() => onOpenChange(false)} className="text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </DialogHeader>

        {/* Tabs */}
        <div className="flex border-b border-border px-6">
          <button 
            className={`px-4 py-3 text-[14px] font-bold border-b-2 ${activeTab === 'whatsapp' ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground'}`}
            onClick={() => setActiveTab('whatsapp')}
          >
            WhatsApp
          </button>
          <button 
            className={`px-4 py-3 text-[14px] font-bold border-b-2 ${activeTab === 'email' ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground'}`}
            onClick={() => setActiveTab('email')}
          >
            Email
          </button>
          <button 
            className={`px-4 py-3 text-[14px] font-bold border-b-2 ${activeTab === 'pdf' ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground'}`}
            onClick={() => setActiveTab('pdf')}
          >
            PDF
          </button>
        </div>

        <div className="bg-muted/10">
          {/* Customization Strip */}
          <div className="px-6 py-3 border-b border-border flex items-center justify-between bg-white text-[13px]">
            <div className="flex items-center gap-6 text-foreground font-semibold">
              <div className="flex items-center gap-1.5 text-muted-foreground"><Lightbulb className="w-4 h-4"/> Use toggles to customize the content according to your needs.</div>
            </div>
          </div>
          <div className="px-6 py-3 border-b border-border flex items-center justify-between bg-white text-[13px] font-semibold">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 cursor-pointer text-muted-foreground hover:text-foreground">
                <Checkbox id="breakup" checked={priceBreakup} onCheckedChange={(e: boolean) => setPriceBreakup(e)} />
                <label htmlFor="breakup" className="cursor-pointer">Price Breakup (Item Wise Detailed)</label>
              </div>
              <div className="flex items-center gap-2 cursor-pointer text-muted-foreground hover:text-foreground">
                <Checkbox id="hide-total" checked={hideTotal} onCheckedChange={(e: boolean) => setHideTotal(e)} />
                <label htmlFor="hide-total" className="cursor-pointer">Hide Total Price</label>
              </div>
              {activeTab === 'email' && (
                <>
                  <div className="flex items-center gap-2 cursor-pointer text-muted-foreground hover:text-foreground">
                    <Checkbox id="remove-itinerary" checked={removeItinerary} onCheckedChange={(e: boolean) => setRemoveItinerary(e)} />
                    <label htmlFor="remove-itinerary" className="cursor-pointer">Remove Itinerary</label>
                  </div>
                  <div className="flex items-center gap-2 cursor-pointer text-muted-foreground hover:text-foreground">
                    <Checkbox id="remove-terms" checked={removeTerms} onCheckedChange={(e: boolean) => setRemoveTerms(e)} />
                    <label htmlFor="remove-terms" className="cursor-pointer">Remove Terms</label>
                  </div>
                </>
              )}
              <div className="flex items-center gap-2 cursor-pointer text-muted-foreground hover:text-foreground">
                <Checkbox id="pdf" checked={includePdf} onCheckedChange={(e: boolean) => setIncludePdf(e)} />
                <label htmlFor="pdf" className="cursor-pointer">PDF</label>
              </div>
            </div>
            {activeTab === 'whatsapp' && (
              <Button className="bg-blue-600 hover:bg-blue-700 text-white h-8 text-[13px] font-bold px-4" onClick={handleDownloadPdf} disabled={isGeneratingPdf}>
                {isGeneratingPdf ? 'Generating...' : 'Download PDF'}
              </Button>
            )}
          </div>

          <div className="p-6 bg-slate-50/50 max-h-[60vh] overflow-y-auto">
            {activeTab === 'pdf' ? (
              <div className="max-w-[500px] mx-auto text-center py-10 bg-white rounded-lg shadow-sm border border-border">
                <FileText className="w-16 h-16 mx-auto mb-4 text-rose-600" />
                <h3 className="text-[18px] font-bold mb-2">Package PDF</h3>
                <p className="text-[13px] text-muted-foreground mb-6 px-8">
                  Share the beautifully crafted itinerary PDF directly with your customer. Any edits made and saved in Studio will reflect here.
                </p>
                <div className="flex flex-col gap-3 max-w-[250px] mx-auto">
                  <Button className="bg-rose-600 hover:bg-rose-700 text-white font-bold h-10 px-6 gap-2" onClick={handleDownloadPdf} disabled={isGeneratingPdf}>
                    <Download className="w-4 h-4" /> {isGeneratingPdf ? 'Generating...' : 'Download PDF'}
                  </Button>
                </div>
              </div>
            ) : activeTab === 'whatsapp' ? (
              <div className="max-w-[500px] mx-auto">
                <div className="bg-[#dcf8c6] text-[#000000] p-4 rounded-xl rounded-tl-sm text-[14px] leading-relaxed whitespace-pre-wrap shadow-sm font-sans mb-4 border border-green-200">
                  {whatsappMessage.split('\n').map((line, i) => {
                    // super basic bold parsing for the preview
                    const parts = line.split('*');
                    return (
                      <span key={i}>
                        {parts.map((part, j) => j % 2 === 1 ? <strong key={j}>{part}</strong> : part)}
                        <br/>
                      </span>
                    );
                  })}
                </div>
                <div className="flex gap-3">
                  <Button className="bg-[#25D366] hover:bg-[#128C7E] text-white font-bold h-10 px-6 gap-2 flex-1" onClick={handleWhatsApp}>
                    <Send className="w-4 h-4" /> Send via WhatsApp
                  </Button>
                  <Button variant="outline" className="border-blue-200 text-blue-600 bg-blue-50 hover:bg-blue-100 font-bold h-10 px-6 gap-2 flex-1" onClick={handleCopyWhatsApp}>
                    <Copy className="w-4 h-4" /> Copy
                  </Button>
                </div>
                <div className="mt-6 text-center text-[12px] text-muted-foreground flex items-center justify-center gap-1.5">
                  <Lightbulb className="w-4 h-4" /> <strong>ProTip!</strong> Install <a href="#" className="underline text-foreground">WhatsApp</a> (mobile or desktop application) for easy messaging.
                </div>
              </div>
            ) : (
              <div className="max-w-[800px] mx-auto bg-white rounded-lg shadow-sm border border-border overflow-hidden">
                <div className="bg-white p-6 relative">
                  
                  {/* Top Right Actions */}
                  <div className="absolute top-4 right-4 flex gap-2">
                    <Button variant="outline" className="h-8 w-8 p-0 text-muted-foreground border-border hover:bg-muted">
                      <RefreshCw className="w-3.5 h-3.5" />
                    </Button>
                    <Button className="h-8 text-[13px] font-bold px-3 gap-1.5 bg-blue-600 text-white hover:bg-blue-700" onClick={handleCopyEmail}>
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </Button>
                    <Button variant="outline" className="h-8 text-[13px] font-bold px-3 gap-1.5 text-foreground border-border hover:bg-muted" onClick={handleExportWord}>
                      <FileText className="w-3.5 h-3.5" /> Word
                    </Button>
                  </div>

                  {/* Email Content Container */}
                  <div ref={emailRef} className="mt-8">
                    <div className="text-[14px] leading-relaxed mb-6 font-sans pr-40 text-black">
                      <p className="mb-4">Dear {quote.customerDetails.name},</p>
                      <p className="mb-4">Greetings from <strong>Experience My India !!!</strong></p>
                      <p>Thanks for your query. We are pleased to quote you with our best tour plan and cost.</p>
                    </div>

                  {/* Package Overview Table */}
                  <div className="mb-8">
                    <table className="w-full text-left text-[13px] border border-border">
                      <thead>
                        <tr>
                          <th colSpan={2} className="bg-[#fbcfe8] text-center py-2 font-bold text-[#831843]">Package Overview</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        <tr>
                          <td className="py-2.5 px-4 bg-muted/20 w-[150px]">Trip ID</td>
                          <td className="py-2.5 px-4 font-bold">{quote.id.replace('QT-', '')}</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 px-4 bg-muted/20">Destination</td>
                          <td className="py-2.5 px-4">
                            <div className="font-bold mb-1">{quote.tripDetails.destination} Tour Package</div>
                            <span className="bg-yellow-200 text-yellow-900 px-2 py-0.5 text-[11px] font-bold rounded-sm">{quote.tripDetails.destination} {quote.tripDetails.totalNights} Nights</span>
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2.5 px-4 bg-muted/20">Start Date</td>
                          <td className="py-2.5 px-4 font-bold">{startDateStr}</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 px-4 bg-muted/20">Trip Duration</td>
                          <td className="py-2.5 px-4 font-bold">{quote.tripDetails.totalNights} Nights / {quote.tripDetails.totalDays} Days</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 px-4 bg-muted/20">Pax</td>
                          <td className="py-2.5 px-4 font-bold">{paxStr}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Hotels Table */}
                  {quote.services.hotels.length > 0 && (
                    <div className="mb-8">
                      <table className="w-full text-left text-[13px] border border-border">
                        <thead>
                          <tr>
                            <th colSpan={priceBreakup ? 6 : 5} className="bg-[#fbcfe8] text-center py-2 font-bold text-[#831843]">Hotels</th>
                          </tr>
                          <tr className="bg-muted/20 text-[12px] uppercase">
                            <th className="py-2 px-3 font-bold border-b border-border">Nights</th>
                            <th className="py-2 px-3 font-bold border-b border-border">City</th>
                            <th className="py-2 px-3 font-bold border-b border-border">Hotel Name</th>
                            <th className="py-2 px-3 font-bold border-b border-border">Meal Plan</th>
                            <th className="py-2 px-3 font-bold border-b border-border">Accommodation</th>
                            {priceBreakup && <th className="py-2 px-3 font-bold border-b border-border">Price</th>}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {quote.services.hotels.map(h => {
                            const hInclusions = quote.services.hotelInclusions?.filter(hi => hi.hotelId === h.id) || [];
                            const inclusionsPrice = hInclusions.reduce((sum, hi) => sum + (hi.totalPrice || 0), 0);
                            const baseHotelPrice = getHotelPrice(h) + (h.pricing?.markup || 0);
                            const totalWithInclusions = baseHotelPrice + inclusionsPrice;

                            return (
                            <tr key={h.id}>
                              <td className="py-3 px-3 align-top leading-relaxed whitespace-pre-wrap">
                                {h.stayNights.map((n: string) => 'Night ' + n.replace(/night_/i, '').replace(/night\s*/i, '').trim()).join('\n')}
                              </td>
                              <td className="py-3 px-3 align-top font-bold">{h.city}</td>
                              <td className="py-3 px-3 align-top">
                                <div className="font-bold">{h.name}</div>
                                <div className="text-[11px] text-muted-foreground">{h.stars} Star</div>
                              </td>
                              <td className="py-3 px-3 align-top">{h.mealPlan}</td>
                              <td className="py-3 px-3 align-top">
                                <div className="font-bold">{h.occupancy.noOfRooms} {h.roomType}</div>
                                <div className="text-[11px] text-muted-foreground">{quote.travellers.adults + quote.travellers.children} Pax</div>
                                {hInclusions.length > 0 && (
                                  <div className="text-[12px] mt-2 text-emerald-700 font-semibold">
                                    + {hInclusions.map(hi => hi.service).join(', ')}
                                  </div>
                                )}
                              </td>
                              {priceBreakup && (
                                <td className="py-3 px-3 align-top">
                                  <div className="text-[12px]">{(baseHotelPrice / h.stayNights.length / h.occupancy.noOfRooms).toLocaleString()} Per Room x {h.occupancy.noOfRooms} Rooms</div>
                                  {hInclusions.length > 0 && (
                                    <div className="text-[12px] mt-1 text-emerald-700">+ {inclusionsPrice.toLocaleString()} (Services)</div>
                                  )}
                                  <div className="font-bold mt-1">Total: {totalWithInclusions.toLocaleString()}</div>
                                </td>
                              )}
                            </tr>
                          )})}
                        </tbody>
                        {!priceBreakup && !hideTotal && (
                          <tfoot className="bg-muted/10">
                            <tr>
                              <td colSpan={5} className="py-3 px-4">
                                <div className="font-bold text-[14px]">Hotels Price ({curr}): {quote.pricing.totals.hotel.toLocaleString()} /-</div>
                              </td>
                            </tr>
                          </tfoot>
                        )}
                      </table>
                    </div>
                  )}

                  {/* Flights Table */}
                  {quote.services.flights?.length > 0 && (
                    <div className="mb-8">
                      <table className="w-full text-left text-[13px] border border-border">
                        <thead>
                          <tr>
                            <th colSpan={priceBreakup ? 5 : 4} className="bg-[#fbcfe8] text-center py-2 font-bold text-[#831843]">Flights</th>
                          </tr>
                          <tr className="bg-muted/20 text-[12px] uppercase">
                            <th className="py-2 px-3 font-bold border-b border-border">Route</th>
                            <th className="py-2 px-3 font-bold border-b border-border">Airline & No</th>
                            <th className="py-2 px-3 font-bold border-b border-border">Timings</th>
                            <th className="py-2 px-3 font-bold border-b border-border">Class</th>
                            {priceBreakup && <th className="py-2 px-3 font-bold border-b border-border">Price</th>}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {quote.services.flights.map(f => (
                            <tr key={f.id}>
                              <td className="py-3 px-3 align-top font-bold">{f.segments[0].title}</td>
                              <td className="py-3 px-3 align-top">
                                {f.segments[0].hops.map((hop, hi) => (
                                  <div key={hi} className="font-bold text-[12px] mb-1">{hop.airline} {hop.flightNumber}</div>
                                ))}
                              </td>
                              <td className="py-3 px-3 align-top text-[12px] text-muted-foreground">
                                {f.segments[0].hops.map((hop, hi) => (
                                  <div key={hi} className="mb-1">
                                    {hop.departureTime ? new Date(hop.departureTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'TBA'} - {hop.arrivalTime ? new Date(hop.arrivalTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'TBA'}
                                  </div>
                                ))}
                              </td>
                              <td className="py-3 px-3 align-top">{f.travelClass}</td>
                              {priceBreakup && (
                                <td className="py-3 px-3 align-top font-bold">{(f.pricing?.totalPrice ?? f.costPrice).toLocaleString()}</td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                        {!priceBreakup && !hideTotal && (
                          <tfoot className="bg-muted/10">
                            <tr>
                              <td colSpan={4} className="py-3 px-4">
                                <div className="font-bold text-[14px]">Flights Price ({curr}): {quote.pricing.totals.flight.toLocaleString()} /-</div>
                              </td>
                            </tr>
                          </tfoot>
                        )}
                      </table>
                    </div>
                  )}

                  {/* Transportation Table */}
                  {quote.services.transports?.length > 0 && (
                    <div className="mb-8">
                      <table className="w-full text-left text-[13px] border border-border">
                        <thead>
                          <tr>
                            <th colSpan={priceBreakup ? 4 : 3} className="bg-[#fbcfe8] text-center py-2 font-bold text-[#831843]">Transportation</th>
                          </tr>
                          <tr className="bg-muted/20 text-[12px] uppercase">
                            <th className="py-2 px-3 font-bold border-b border-border">Vehicle</th>
                            <th className="py-2 px-3 font-bold border-b border-border">Route</th>
                            <th className="py-2 px-3 font-bold border-b border-border">Days</th>
                            {priceBreakup && <th className="py-2 px-3 font-bold border-b border-border">Price</th>}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {quote.services.transports.map((t, i) => (
                            <tr key={i}>
                              <td className="py-3 px-3 align-top font-bold">{t.pricing.map(p => `${p.qty}x ${p.type}`).join(', ')}</td>
                              <td className="py-3 px-3 align-top">{t.serviceLocations} <span className="text-[11px] text-muted-foreground ml-1">({t.serviceType})</span></td>
                              <td className="py-3 px-3 align-top text-muted-foreground">{t.days.map(d => d.replace('day_', 'D')).join(', ')}</td>
                              {priceBreakup && (
                                <td className="py-3 px-3 align-top font-bold">{(t.pricing.reduce((a, b) => a + (b.totalPrice ?? (b.given * b.qty) + (b.markup || 0)), 0)).toLocaleString()}</td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                        {!priceBreakup && !hideTotal && (
                          <tfoot className="bg-muted/10">
                            <tr>
                              <td colSpan={3} className="py-3 px-4">
                                <div className="font-bold text-[14px]">Transport Price ({curr}): {quote.pricing.totals.transport.toLocaleString()} /-</div>
                              </td>
                            </tr>
                          </tfoot>
                        )}
                      </table>
                    </div>
                  )}

                  {/* Extras Table */}
                  {quote.services.extras?.length > 0 && (
                    <div className="mb-8">
                      <table className="w-full text-left text-[13px] border border-border">
                        <thead>
                          <tr>
                            <th colSpan={priceBreakup ? 4 : 3} className="bg-[#fbcfe8] text-center py-2 font-bold text-[#831843]">Extras & Activities</th>
                          </tr>
                          <tr className="bg-muted/20 text-[12px] uppercase">
                            <th className="py-2 px-3 font-bold border-b border-border">Service</th>
                            <th className="py-2 px-3 font-bold border-b border-border">Date/Day</th>
                            <th className="py-2 px-3 font-bold border-b border-border">Comments</th>
                            {priceBreakup && <th className="py-2 px-3 font-bold border-b border-border">Price</th>}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {quote.services.extras.map((ex, i) => (
                            <tr key={i}>
                              <td className="py-3 px-3 align-top font-bold">{ex.serviceName}</td>
                              <td className="py-3 px-3 align-top">Day {ex.dateId.replace('night_', '').replace('day_', '')}</td>
                              <td className="py-3 px-3 align-top text-muted-foreground">{ex.comments || '--'}</td>
                              {priceBreakup && (
                                <td className="py-3 px-3 align-top font-bold">{(ex.pricing?.totalPrice ?? ex.totalPrice + (ex.pricing?.markup || 0)).toLocaleString()}</td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                        {!priceBreakup && !hideTotal && (
                          <tfoot className="bg-muted/10">
                            <tr>
                              <td colSpan={3} className="py-3 px-4">
                                <div className="font-bold text-[14px]">Extras Price ({curr}): {quote.pricing.totals.extra.toLocaleString()} /-</div>
                              </td>
                            </tr>
                          </tfoot>
                        )}
                      </table>
                    </div>
                  )}

                  {/* Extra Transportation Table */}
                  {quote.services.extraTransports?.length > 0 && (
                    <div className="mb-8">
                      <table className="w-full text-left text-[13px] border border-border">
                        <thead>
                          <tr>
                            <th colSpan={priceBreakup ? 4 : 3} className="bg-[#fbcfe8] text-center py-2 font-bold text-[#831843]">Extra Transportation</th>
                          </tr>
                          <tr className="bg-muted/20 text-[12px] uppercase">
                            <th className="py-2 px-3 font-bold border-b border-border">Service</th>
                            <th className="py-2 px-3 font-bold border-b border-border">Date/Day</th>
                            <th className="py-2 px-3 font-bold border-b border-border">Comments</th>
                            {priceBreakup && <th className="py-2 px-3 font-bold border-b border-border">Price</th>}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {quote.services.extraTransports.map((ext, i) => (
                            <tr key={`ext-${i}`}>
                              <td className="py-3 px-3 align-top font-bold">{ext.service}</td>
                              <td className="py-3 px-3 align-top">Day {ext.day?.replace('night_', '').replace('day_', '')}</td>
                              <td className="py-3 px-3 align-top text-muted-foreground">{ext.comments || '--'}</td>
                              {priceBreakup && (
                                <td className="py-3 px-3 align-top font-bold">{(ext.totalPrice || 0).toLocaleString()}</td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                        {!priceBreakup && !hideTotal && (
                          <tfoot className="bg-muted/10">
                            <tr>
                              <td colSpan={3} className="py-3 px-4">
                                <div className="font-bold text-[14px]">Extra Transport Price ({curr}): {quote.services.extraTransports.reduce((a, b) => a + (b.totalPrice || 0), 0).toLocaleString()} /-</div>
                              </td>
                            </tr>
                          </tfoot>
                        )}
                      </table>
                    </div>
                  )}

                  {/* Total Price Box */}
                  {!hideTotal && (
                    <div className="mb-8">
                      <div className="bg-[#fbcfe8] text-center py-2 font-bold text-[#831843] border border-border border-b-0">Total Price</div>
                      <div className="border border-border p-4">
                        <div className="inline-block bg-yellow-200 text-yellow-900 px-3 py-1 text-[13px] font-bold mb-2 rounded-sm">Prices ({curr})</div>
                        <div className="text-[15px]"><strong>Total: {quote.pricing.totals.sellingPrice.toLocaleString()} /-</strong> <em className="text-[12px] opacity-70">(including GST)</em></div>
                      </div>
                    </div>
                  )}

                  {/* Day-wise Itinerary */}
                  {!removeItinerary && quote.itinerary?.days?.length > 0 && (
                    <div className="mb-8">
                      <div className="bg-[#fbcfe8] text-center py-2 font-bold text-[#831843] border border-border border-b-0">Day-wise Itinerary</div>
                      <div className="border border-border p-4">
                        {quote.itinerary.days.map(day => (
                          <div key={day.id} className="mb-4 last:mb-0 pb-4 border-b border-border/30 last:border-0">
                            <div className="font-bold text-[14px] text-[#831843] mb-1">
                              Day {day.dayNumber}: {day.title}
                            </div>
                            <div className="text-[13px] text-muted-foreground mb-2">
                              {day.date.split(' ').slice(0, 2).join(' ')} • {day.weekday}
                            </div>
                            <div className="text-[13px] leading-relaxed whitespace-pre-wrap">
                              {day.description}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Inclusions & Exclusions */}
                  {!removeItinerary && (quote.itinerary?.inclusions?.length > 0 || quote.itinerary?.exclusions?.length > 0) && (
                    <div className="mb-8 flex gap-4 flex-col md:flex-row">
                      {quote.itinerary?.inclusions?.length > 0 && (
                        <div className="flex-1 border border-border">
                          <div className="bg-emerald-100 text-emerald-800 text-center py-2 font-bold">Inclusions</div>
                          <ul className="p-4 text-[13px] space-y-2 list-disc pl-8">
                            {quote.itinerary.inclusions.map((inc, i) => (
                              <li key={i}>{inc}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {quote.itinerary?.exclusions?.length > 0 && (
                        <div className="flex-1 border border-border">
                          <div className="bg-red-100 text-red-800 text-center py-2 font-bold">Exclusions</div>
                          <ul className="p-4 text-[13px] space-y-2 list-disc pl-8">
                            {quote.itinerary.exclusions.map((exc, i) => (
                              <li key={i}>{exc}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Terms & Conditions */}
                  {!removeTerms && quote.itinerary?.terms && (
                    <div className="mb-8">
                      <div className="bg-muted/30 text-center py-2 font-bold border border-border border-b-0">Terms & Conditions</div>
                      <div className="border border-border p-4 text-[12px] leading-relaxed whitespace-pre-wrap text-muted-foreground">
                        {quote.itinerary.terms}
                      </div>
                    </div>
                  )}

                  {/* PDF Download Button */}
                  {includePdf && (
                    <div className="mt-6">
                      <a href="#" onClick={handleDownloadPdf} style={{display:'inline-block', padding:'10px 16px', backgroundColor:'#9f1239', color:'#ffffff', fontWeight:'bold', textDecoration:'none', borderRadius:'4px', fontSize:'13px', opacity: isGeneratingPdf ? 0.7 : 1, pointerEvents: isGeneratingPdf ? 'none' : 'auto'}}>
                        {isGeneratingPdf ? 'Generating PDF...' : 'View Itinerary PDF and Download >'}
                      </a>
                    </div>
                  )}
                  
                  </div> {/* End Email Content Container */}
                  
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
