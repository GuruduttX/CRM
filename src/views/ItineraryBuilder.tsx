"use client";

import { useParams, useRouter } from "next/navigation";
import { useLeads } from "@/lib/lead-context";
import { AppShell } from "@/components/crm/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, ChevronDown, ChevronUp, Plus, X, AlignLeft, Bold, Italic, Link2, List, ListOrdered, Image as ImageIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { DayItinerary, Quote } from "@/lib/crm-data";
import { toast } from "sonner";

// Custom Accordion Component to match reference exactly
const Accordion = ({ title, children, defaultOpen = true, empty = false, emptyMessage = "" }: any) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="mb-6">
      <button 
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 font-bold text-[18px] w-full text-left focus:outline-none mb-3"
      >
        {open ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
        {title}
      </button>
      {open && (
        <div className="pl-7">
          {empty ? (
            <div className="text-[13px] text-muted-foreground">
              <p>{emptyMessage}</p>
              <p className="mt-1 text-[11px] opacity-70">To edit {title.toLowerCase()}, please edit quote services</p>
            </div>
          ) : children}
        </div>
      )}
    </div>
  );
};

export default function ItineraryBuilder() {
  const { id, quoteId } = useParams<{ id: string, quoteId: string }>();
  const router = useRouter();
  const { getLead, updateQuote } = useLeads();
  
  const lead = getLead(id || "");
  const quote = lead?.quotes?.find(q => q.id === quoteId);

  // Editable States
  const [inclusions, setInclusions] = useState<string[]>([]);
  const [exclusions, setExclusions] = useState<string[]>([]);
  const [incInput, setIncInput] = useState("");
  const [excInput, setExcInput] = useState("");
  
  const [days, setDays] = useState<DayItinerary[]>([]);
  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState("");

  const [templateTags, setTemplateTags] = useState({
    tripType: "",
    destinationMood: "",
    visualTone: "",
    stateCountry: "",
  });

  // Initialize data
  useEffect(() => {
    if (quote) {
      setInclusions(quote.itinerary?.inclusions?.length > 0 ? quote.itinerary.inclusions : ["Hotel stay", "Breakfast"]);
      setExclusions(quote.itinerary?.exclusions?.length > 0 ? quote.itinerary.exclusions : ["Flight fare", "GST"]);
      setNotes(quote.itinerary?.importantNotes || "");
      setTerms(quote.itinerary?.terms || "");

      if (quote.templateTags) {
        setTemplateTags(quote.templateTags);
      }

      if (quote.itinerary?.days?.length > 0) {
        setDays(quote.itinerary.days);
      } else {
        // Auto create based on duration
        const newDays: DayItinerary[] = [];
        const total = quote.tripDetails.totalDays || 1;
        const startDate = new Date(quote.tripDetails.startDate || new Date());
        
        for (let i = 1; i <= total; i++) {
          const currDate = new Date(startDate);
          currDate.setDate(currDate.getDate() + (i - 1));
          
          newDays.push({
            id: Math.random().toString(),
            dayNumber: i,
            date: currDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
            weekday: currDate.toLocaleDateString('en-GB', { weekday: 'long' }),
            title: "",
            description: ""
          });
        }
        setDays(newDays);
      }
    }
  }, [quote]);

  if (!lead || !quote) return <div>Quote not found</div>;

  const isINR = quote.pricing.currency === "INR";
  const curr = isINR ? "₹" : "$";

  const startDateStr = quote.tripDetails.startDate ? new Date(quote.tripDetails.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'N/A';

  const handleSave = () => {
    const updatedQuote: Quote = {
      ...quote,
      itinerary: {
        ...quote.itinerary,
        inclusions,
        exclusions,
        days,
        importantNotes: notes,
        terms
      },
      templateTags
    };
    updateQuote(lead.id, quoteId, updatedQuote);
    toast.success("Itinerary saved successfully!");
    router.push(`/leads/${lead.id}/quote/${quoteId}`);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Top Navbar */}
      <div className="border-b border-border bg-white sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => router.push(`/leads/${lead.id}/quote/${quoteId}`)} className="text-muted-foreground hover:text-foreground flex items-center justify-center w-8 h-8 rounded border border-border">
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h1 className="font-bold text-[18px]">Create Itinerary</h1>
          </div>
          <div className="flex items-center gap-3">
             <Button variant="outline" onClick={() => router.push(`/leads/${lead.id}/quote/${quoteId}`)}>Cancel</Button>
             <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleSave}>Save Details</Button>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-8 flex flex-col md:flex-row gap-8 items-start relative">
        
        {/* LEFT SIDEBAR: Sticky Trip Summary Card */}
        <div className="w-full md:w-[240px] shrink-0 sticky top-24">
          <div className="border-l-4 border-l-blue-600 pl-4 py-1">
            <div className="text-[28px] font-bold text-blue-700 tracking-tight leading-none mb-2">
              {quote.pricing.totals.sellingPrice.toLocaleString()}
              <span className="text-[14px] text-blue-600/70 ml-1">{isINR ? 'INR' : quote.pricing.currency}</span>
            </div>
            <div className="text-[13px] font-semibold text-muted-foreground flex items-center gap-1.5">
              <span>{startDateStr}</span>
              <span>•</span>
              <span>{quote.tripDetails.totalDays}D</span>
              <span>•</span>
              <span>{quote.travellers.adults}A {quote.travellers.children > 0 && `${quote.travellers.children}C`}</span>
            </div>
            <div className="text-[10px] text-muted-foreground/60 mt-3">4 minutes ago</div>
          </div>
        </div>

        {/* MAIN CONTENT AREA */}
        <div className="flex-1 w-full max-w-[900px] pb-32">
          
          {/* AI TEMPLATE TAGS SECTION */}
          <Accordion title="AI Template Tags" empty={false}>
            <div className="border border-border rounded-lg p-6 bg-purple-50/30 shadow-sm mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="text-[13px] font-bold mb-1.5 block">Trip Type</Label>
                  <select 
                    className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-[13px] shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    value={templateTags.tripType}
                    onChange={(e) => setTemplateTags({...templateTags, tripType: e.target.value})}
                  >
                    <option value="">Select type...</option>
                    <option value="Honeymoon">Honeymoon</option>
                    <option value="Family">Family</option>
                    <option value="Luxury">Luxury</option>
                    <option value="Spiritual">Spiritual</option>
                    <option value="Adventure">Adventure</option>
                    <option value="Corporate">Corporate</option>
                    <option value="Group Tour">Group Tour</option>
                    <option value="Backpacking">Backpacking</option>
                    <option value="Friends Trip">Friends Trip</option>
                  </select>
                </div>
                <div>
                  <Label className="text-[13px] font-bold mb-1.5 block">Destination Mood</Label>
                  <select 
                    className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-[13px] shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    value={templateTags.destinationMood}
                    onChange={(e) => setTemplateTags({...templateTags, destinationMood: e.target.value})}
                  >
                    <option value="">Select mood...</option>
                    <option value="Mountains">Mountains</option>
                    <option value="Beaches">Beaches</option>
                    <option value="Snow">Snow</option>
                    <option value="Heritage">Heritage</option>
                    <option value="Desert">Desert</option>
                    <option value="Tropical">Tropical</option>
                    <option value="Pilgrimage">Pilgrimage</option>
                    <option value="International">International</option>
                    <option value="Luxury City">Luxury City</option>
                  </select>
                </div>
                <div>
                  <Label className="text-[13px] font-bold mb-1.5 block">Visual Tone</Label>
                  <select 
                    className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-[13px] shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    value={templateTags.visualTone}
                    onChange={(e) => setTemplateTags({...templateTags, visualTone: e.target.value})}
                  >
                    <option value="">Select tone...</option>
                    <option value="Elegant">Elegant</option>
                    <option value="Royal">Royal</option>
                    <option value="Romantic">Romantic</option>
                    <option value="Modern">Modern</option>
                    <option value="Minimal">Minimal</option>
                    <option value="Cultural">Cultural</option>
                    <option value="Premium">Premium</option>
                    <option value="Vibrant">Vibrant</option>
                  </select>
                </div>
                <div>
                  <Label className="text-[13px] font-bold mb-1.5 block">State / Country</Label>
                  <Input 
                    placeholder="e.g. Kashmir, India" 
                    className="bg-white"
                    value={templateTags.stateCountry}
                    onChange={(e) => setTemplateTags({...templateTags, stateCountry: e.target.value})}
                  />
                </div>
              </div>
            </div>
          </Accordion>

          {/* HOTELS SECTION */}
          <Accordion title="Hotels" empty={quote.services.hotels.length === 0} emptyMessage="No hotels Provided">
            {quote.services.hotels.length > 0 && (
              <div className="space-y-4">
                {quote.services.hotels.map(h => (
                  <div key={h.id} className="border border-border rounded-lg p-5 bg-white shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                    <div>
                      <div className="font-bold text-[15px]">{h.name}</div>
                      <div className="text-[12px] text-muted-foreground flex items-center gap-1">
                        {h.city} • <span className="text-amber-400">{'★'.repeat(parseInt(h.stars) || 3)}</span><span className="text-slate-200">{'★'.repeat(5 - (parseInt(h.stars) || 3))}</span>
                      </div>
                      <div className="mt-3 flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Nights</span>
                        <div className="flex gap-1.5">
                          {h.stayNights.map((n, i) => (
                            <span key={i} className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-[11px] font-semibold">
                              {n.replace('night_', '')}st
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-12 sm:text-right text-left">
                      <div>
                        <div className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-1">Rooms</div>
                        <div className="font-semibold text-[14px]">{h.occupancy.noOfRooms} {h.roomType}</div>
                      </div>
                      <div>
                        <div className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-1">Meal Plan</div>
                        <div className="font-semibold text-[14px]">{h.mealPlan}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Accordion>

          {/* EXTRAS SECTION (Putting it before cabs to match ref flow visually or just standard flow) */}
          <Accordion title="Extras" empty={quote.services.extras.length === 0} emptyMessage="No extras Provided">
            {quote.services.extras.length > 0 && (
              <div className="space-y-3">
                {quote.services.extras.map((ex, i) => (
                  <div key={i} className="border border-border rounded-lg p-4 bg-white shadow-sm flex justify-between items-center">
                    <div>
                      <div className="font-bold text-[14px]">{ex.serviceName}</div>
                      <div className="text-[12px] text-muted-foreground">{ex.comments || 'No comments'}</div>
                    </div>
                    <div className="text-[12px] font-semibold bg-amber-50 text-amber-700 px-3 py-1 rounded-full">
                      Day {ex.dateId.replace('night_', '')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Accordion>

          {/* CABS SECTION */}
          <Accordion title="Cabs" empty={quote.services.transports.length === 0} emptyMessage="No cabs Provided">
            {quote.services.transports.length > 0 && (
              <div className="space-y-3">
                {quote.services.transports.map((t, i) => (
                  <div key={i} className="border border-border rounded-lg p-4 bg-white shadow-sm flex justify-between items-center">
                    <div>
                      <div className="font-bold text-[14px]">{t.serviceLocations}</div>
                      <div className="text-[12px] text-muted-foreground">{t.serviceType} • {t.duration}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-[14px]">{t.pricing.map(p => `${p.qty}x ${p.type}`).join(', ')}</div>
                      <div className="text-[12px] text-muted-foreground">For {t.days.length} Days</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Accordion>

          {/* FLIGHTS SECTION */}
          <Accordion title="Flights" empty={quote.services.flights.length === 0} emptyMessage="No flights Provided">
            {quote.services.flights.length > 0 && (
              <div className="space-y-3">
                {quote.services.flights.map((f, i) => (
                  <div key={i} className="border border-border rounded-lg p-4 bg-white shadow-sm">
                    {f.segments.map((seg, sIdx) => (
                      <div key={sIdx} className="mb-3 last:mb-0">
                        <div className="text-[11px] font-bold text-indigo-600 uppercase mb-2">{seg.title}</div>
                        {seg.hops.map((hop, hIdx) => (
                          <div key={hIdx} className="flex justify-between items-center text-[13px] mb-2 border-b border-border/50 pb-2 last:border-0 last:pb-0">
                            <div className="font-semibold w-[120px]">{hop.flightNumber || 'TBA'}</div>
                            <div className="flex-1 flex justify-center items-center gap-3">
                              <span className="font-bold">{hop.departureAirport}</span>
                              <span className="text-muted-foreground">→</span>
                              <span className="font-bold">{hop.arrivalAirport}</span>
                            </div>
                            <div className="text-right w-[120px] text-muted-foreground text-[12px]">
                              {hop.departureTime ? new Date(hop.departureTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </Accordion>

          {/* INCLUSION/EXCLUSION SECTION */}
          <div className="mb-10">
            <h2 className="flex items-center gap-2 font-bold text-[18px] w-full text-left mb-4">
              <ChevronDown className="w-5 h-5" /> Inclusion/Exclusion
            </h2>
            <div className="pl-7 space-y-6">
              <div>
                <Label className="text-[13px] font-bold mb-1.5 block">Select Inc/Exclusion Preset</Label>
                <Input placeholder="Type to search..." className="max-w-[300px]" />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* INCLUDED */}
                <div>
                  <h3 className="font-bold text-[14px] mb-3">Included</h3>
                  <div className="space-y-2 mb-3">
                    {inclusions.map((inc, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-600 flex-shrink-0"></div>
                        <Input 
                          value={inc} 
                          onChange={(e) => {
                            const newInc = [...inclusions];
                            newInc[i] = e.target.value;
                            setInclusions(newInc);
                          }} 
                          className="h-8 text-[13px]" 
                        />
                        <button onClick={() => setInclusions(inclusions.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-red-500"><X className="w-4 h-4"/></button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Type inclusion..." 
                      className="h-8 text-[13px]" 
                      value={incInput}
                      onChange={e => setIncInput(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && incInput.trim()) {
                          setInclusions([...inclusions, incInput.trim()]);
                          setIncInput("");
                        }
                      }}
                    />
                    <Button variant="outline" size="sm" className="h-8 text-blue-600 border-blue-200" onClick={() => {
                      if (incInput.trim()) { setInclusions([...inclusions, incInput.trim()]); setIncInput(""); }
                    }}>Add</Button>
                  </div>
                </div>

                {/* EXCLUDED */}
                <div>
                  <h3 className="font-bold text-[14px] mb-3">Excluded</h3>
                  <div className="space-y-2 mb-3">
                    {exclusions.map((exc, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-600 flex-shrink-0"></div>
                        <Input 
                          value={exc} 
                          onChange={(e) => {
                            const newExc = [...exclusions];
                            newExc[i] = e.target.value;
                            setExclusions(newExc);
                          }} 
                          className="h-8 text-[13px]" 
                        />
                        <button onClick={() => setExclusions(exclusions.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-red-500"><X className="w-4 h-4"/></button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2 mb-3">
                    <Input 
                      placeholder="Type exclusion..." 
                      className="h-8 text-[13px]" 
                      value={excInput}
                      onChange={e => setExcInput(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && excInput.trim()) {
                          setExclusions([...exclusions, excInput.trim()]);
                          setExcInput("");
                        }
                      }}
                    />
                    <Button variant="outline" size="sm" className="h-8 text-blue-600 border-blue-200" onClick={() => {
                      if (excInput.trim()) { setExclusions([...exclusions, excInput.trim()]); setExcInput(""); }
                    }}>Add</Button>
                  </div>
                  <p className="text-[12px] font-bold text-orange-600">Anything not mentioned in the inclusions is excluded.</p>
                </div>
              </div>
            </div>
          </div>

          {/* DAY-WISE SCHEDULE */}
          <div className="mb-10">
            <h2 className="flex items-center gap-2 font-bold text-[18px] w-full text-left mb-6">
              <ChevronDown className="w-5 h-5" /> Day-wise Schedule
            </h2>
            <div className="pl-7 space-y-6">
              {days.map((day, i) => (
                <div key={day.id} className="flex flex-col md:flex-row gap-6 border-b border-border/50 pb-6 last:border-0 last:pb-0">
                  {/* Left Block */}
                  <div className="w-[120px] shrink-0">
                    <div className="border border-blue-100 bg-blue-50/50 rounded-lg p-3 text-center">
                      <div className="text-[14px] font-bold text-blue-600 mb-2">{day.dayNumber}{day.dayNumber===1?'st':day.dayNumber===2?'nd':day.dayNumber===3?'rd':'th'} Day</div>
                      <div className="text-[11px] font-semibold text-foreground">{day.weekday}</div>
                      <div className="text-[13px] font-bold text-foreground">{day.date.split(' ')[0]} {day.date.split(' ')[1]}</div>
                      <div className="text-[10px] text-muted-foreground">{day.date.split(' ')[2]}</div>
                    </div>
                  </div>
                  
                  {/* Right Block */}
                  <div className="flex-1 space-y-4">
                    <div className="grid grid-cols-[80px_1fr] items-center gap-4">
                      <Label className="text-[13px] font-bold text-right">Title</Label>
                      <Input 
                        placeholder="Title of the Day visit" 
                        value={day.title}
                        onChange={(e) => {
                          const newDays = [...days];
                          newDays[i].title = e.target.value;
                          setDays(newDays);
                        }}
                      />
                    </div>
                    <div className="grid grid-cols-[80px_1fr] items-start gap-4">
                      <Label className="text-[13px] font-bold text-right mt-3">Description</Label>
                      <textarea 
                        className="flex min-h-[140px] w-full rounded-md border border-input bg-background px-3 py-2 text-[14px] placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-y" 
                        placeholder="Please provide detailed description of the day visit..."
                        value={day.description}
                        onChange={(e) => {
                          const newDays = [...days];
                          newDays[i].description = e.target.value;
                          setDays(newDays);
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* IMPORTANT NOTES */}
          <div className="mb-10">
            <h2 className="flex items-center gap-2 font-bold text-[18px] w-full text-left mb-4">
              <ChevronDown className="w-5 h-5" /> Important Notes
            </h2>
            <div className="pl-7">
              <Label className="text-[14px] font-bold mb-2 block">Important Notes</Label>
              <div className="border border-input rounded-md overflow-hidden flex flex-col bg-background">
                {/* Rich Text Toolbar Mock */}
                <div className="bg-muted/30 border-b border-input flex items-center px-2 py-1.5 gap-2 text-muted-foreground overflow-x-auto hide-scrollbar">
                  <span className="text-[12px] font-semibold px-3 py-1 bg-white border border-input rounded shadow-sm text-foreground">Write</span>
                  <span className="text-[12px] px-3 py-1 hover:bg-muted rounded cursor-pointer">Preview</span>
                  <div className="flex-1 min-w-[20px]"></div>
                  <div className="flex gap-3 px-3 border-l border-input items-center">
                    <span className="font-serif font-bold cursor-pointer hover:text-foreground">H</span>
                    <Bold className="w-4 h-4 cursor-pointer hover:text-foreground" />
                    <Italic className="w-4 h-4 cursor-pointer hover:text-foreground" />
                    <Link2 className="w-4 h-4 cursor-pointer hover:text-foreground" />
                    <List className="w-4 h-4 cursor-pointer hover:text-foreground" />
                    <ListOrdered className="w-4 h-4 cursor-pointer hover:text-foreground" />
                    <ImageIcon className="w-4 h-4 cursor-pointer hover:text-foreground text-blue-500" />
                  </div>
                </div>
                <textarea 
                  className="flex-1 min-h-[160px] w-full bg-transparent px-4 py-3 text-[14px] placeholder:text-muted-foreground focus-visible:outline-none resize-y leading-relaxed" 
                  placeholder="Any other information like contact Details or guidelines"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* TERMS & CONDITIONS */}
          <div className="mb-10">
            <h2 className="flex items-center gap-2 font-bold text-[18px] w-full text-left mb-4">
              <ChevronDown className="w-5 h-5" /> Terms and Conditions
            </h2>
            <div className="pl-7 space-y-4">
              <Input placeholder="Applied terms and conditions for this package" className="max-w-[400px]" />
              <textarea 
                className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-4 py-3 text-[13px] placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-y leading-relaxed" 
                placeholder="Write specific terms, cancellation policies here..."
                value={terms}
                onChange={e => setTerms(e.target.value)}
              />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
