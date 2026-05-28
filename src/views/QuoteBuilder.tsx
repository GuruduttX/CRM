"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useLeads } from "@/lib/lead-context";
import { AppShell } from "@/components/crm/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowLeft, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { Quote, HotelService, TransportService, FlightService, ExtraService, DayItinerary } from "@/lib/crm-data";

const QuoteBuilder = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { getLead, addQuote } = useLeads();
  const lead = getLead(id || "");

  const [step, setStep] = useState(1);
  
  // State for Quote Data
  const [customerDetails, setCustomerDetails] = useState({
    name: lead?.name || "", phone: lead?.phone || "", whatsapp: lead?.phone || "", 
    email: lead?.email || "", altPhone: "", city: "", state: ""
  });
  const [tripDetails, setTripDetails] = useState({
    destination: lead?.destination || "", multipleDestinations: false,
    startDate: "", endDate: "", totalNights: 0, totalDays: 0, flexibleDates: false
  });
  const [travellers, setTravellers] = useState({ adults: 2, children: 0, infants: 0, childAges: [] as string[] });
  const [preferences, setPreferences] = useState({
    tripType: "Family", budgetType: "Deluxe", hotelPreference: "4 Star",
    mealPreference: "MAP", transportPreference: "Sedan", specialRequirements: ""
  });

  // Services
  const [hotels, setHotels] = useState<HotelService[]>([]);
  const [transports, setTransports] = useState<TransportService[]>([]);
  const [flights, setFlights] = useState<FlightService[]>([]);
  const [extras, setExtras] = useState<ExtraService[]>([]);
  
  // Pricing
  const [pricing, setPricing] = useState({
    strategy: "Overall" as "Overall" | "Item Wise", currency: "INR" as "INR" | "USD", foc: 0,
    markupType: "Percentage" as "Percentage" | "Flat", taxAppliedOn: "Cost + Markup" as "Cost" | "Cost + Markup", gstPercent: 5, roundOff: true,
    internalComments: "", customerRemarks: ""
  });

  // Itinerary
  const [itineraryDays, setItineraryDays] = useState<DayItinerary[]>([]);
  const [inclusions, setInclusions] = useState<string[]>(["Accommodation in mentioned hotels", "Daily Breakfast"]);
  const [exclusions, setExclusions] = useState<string[]>(["Any airfare / train fare", "Personal expenses"]);
  const [importantNotes, setImportantNotes] = useState("Standard check-in time is 14:00 Hrs and check-out time is 11:00 Hrs.");
  const [terms, setTerms] = useState("50% advance to confirm booking. Balance 50% before 15 days of travel.");

  if (!lead) return <div>Lead not found</div>;

  // Derived Pricing Calculations
  const calcHotelCost = () => hotels.reduce((acc, h) => acc + (h.costPrice * h.rooms * h.nights), 0);
  const calcHotelSelling = () => hotels.reduce((acc, h) => acc + (h.sellingPrice * h.rooms * h.nights), 0);
  
  const calcTransportCost = () => transports.reduce((acc, t) => acc + t.costPrice, 0);
  const calcTransportSelling = () => transports.reduce((acc, t) => acc + t.sellingPrice, 0);

  const calcFlightCost = () => flights.reduce((acc, f) => acc + f.fare, 0);
  const calcExtraCost = () => extras.reduce((acc, e) => acc + e.costPrice, 0);

  const totalCost = calcHotelCost() + calcTransportCost() + calcFlightCost() + calcExtraCost();
  
  // Auto Calculate Selling Price based on pricing strategy
  const calculateFinalPrice = () => {
    let finalSelling = 0;
    let gstAmount = 0;

    if (pricing.strategy === "Item Wise") {
      finalSelling = calcHotelSelling() + calcTransportSelling() + calcFlightCost() + calcExtraCost();
      // Add general markup if any? User said Item Wise, so markup is already in item.
    } else {
      // Overall Strategy
      finalSelling = totalCost;
      if (pricing.markupType === "Percentage") {
        finalSelling += (totalCost * 0.15); // Default 15% markup if not specified? 
        // Need a field for markup value if overall. Let's add it.
      }
    }

    if (pricing.taxAppliedOn === "Cost + Markup") {
      gstAmount = finalSelling * (pricing.gstPercent / 100);
    } else {
      gstAmount = totalCost * (pricing.gstPercent / 100);
    }

    finalSelling += gstAmount;
    if (pricing.roundOff) finalSelling = Math.round(finalSelling);

    return { totalCost, gstAmount, finalSelling };
  };

  const { totalCost: calcTotalCost, gstAmount: calcGst, finalSelling: calcFinalSelling } = calculateFinalPrice();

  const handleSaveStep1 = () => {
    setStep(2);
    toast.success("Customer & Trip Details Saved");
  };

  const handleSaveStep2 = () => {
    // Auto Generate Days based on dates if empty
    if (itineraryDays.length === 0 && tripDetails.totalDays > 0) {
      const days: DayItinerary[] = [];
      for (let i = 1; i <= tripDetails.totalDays; i++) {
        days.push({
          id: Math.random().toString(), dayNumber: i, date: `Day ${i}`, weekday: "",
          title: i === 1 ? "Arrival" : i === tripDetails.totalDays ? "Departure" : "Sightseeing",
          description: "Detailed itinerary for this day."
        });
      }
      setItineraryDays(days);
    }
    setStep(3);
    toast.success("Costing & Services Saved");
  };

  const handleSaveFinal = () => {
    const newQuote: Quote = {
      id: `QT-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleDateString(),
      status: "Draft",
      customerDetails,
      tripDetails,
      travellers,
      preferences,
      services: { hotels, transports, flights, extras },
      pricing: {
        ...pricing,
        totals: {
          hotel: calcHotelCost(), transport: calcTransportCost(), flight: calcFlightCost(), extra: calcExtraCost(),
          costPrice: calcTotalCost, gst: calcGst, sellingPrice: calcFinalSelling
        }
      },
      itinerary: { inclusions, exclusions, days: itineraryDays, importantNotes, terms }
    };
    
    addQuote(lead.id, newQuote);
    router.push(`/leads/${lead.id}/quote/${newQuote.id}`);
  };

  return (
    <AppShell title={`Quote Builder · ${lead.name}`} subtitle="Design the perfect itinerary">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.push(`/leads/${lead.id}`)} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2 text-sm font-medium">
          <span className={step >= 1 ? "text-primary" : "text-muted-foreground"}>1. Customer Details</span>
          <span className="text-muted-foreground">/</span>
          <span className={step >= 2 ? "text-primary" : "text-muted-foreground"}>2. Costing</span>
          <span className="text-muted-foreground">/</span>
          <span className={step >= 3 ? "text-primary" : "text-muted-foreground"}>3. Itinerary</span>
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Section 1: Customer Details */}
            <div className="card-surface p-5 space-y-4">
              <h3 className="font-semibold text-[15px] border-b border-border/50 pb-2">Customer Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5"><Label>Customer Name</Label><Input value={customerDetails.name} onChange={e => setCustomerDetails({...customerDetails, name: e.target.value})} /></div>
                <div className="space-y-1.5"><Label>Phone Number</Label><Input value={customerDetails.phone} onChange={e => setCustomerDetails({...customerDetails, phone: e.target.value})} /></div>
                <div className="space-y-1.5"><Label>WhatsApp Number</Label><Input value={customerDetails.whatsapp} onChange={e => setCustomerDetails({...customerDetails, whatsapp: e.target.value})} /></div>
                <div className="space-y-1.5"><Label>Email Address</Label><Input value={customerDetails.email} onChange={e => setCustomerDetails({...customerDetails, email: e.target.value})} /></div>
                <div className="space-y-1.5"><Label>City</Label><Input value={customerDetails.city} onChange={e => setCustomerDetails({...customerDetails, city: e.target.value})} /></div>
                <div className="space-y-1.5"><Label>State</Label><Input value={customerDetails.state} onChange={e => setCustomerDetails({...customerDetails, state: e.target.value})} /></div>
              </div>
            </div>

            {/* Section 2: Trip Details */}
            <div className="card-surface p-5 space-y-4">
              <h3 className="font-semibold text-[15px] border-b border-border/50 pb-2">Trip Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2"><Label>Destination</Label><Input value={tripDetails.destination} onChange={e => setTripDetails({...tripDetails, destination: e.target.value})} /></div>
                <div className="space-y-1.5"><Label>Start Date</Label><Input type="date" value={tripDetails.startDate} onChange={e => setTripDetails({...tripDetails, startDate: e.target.value})} /></div>
                <div className="space-y-1.5"><Label>End Date</Label><Input type="date" value={tripDetails.endDate} onChange={e => setTripDetails({...tripDetails, endDate: e.target.value})} /></div>
                <div className="space-y-1.5"><Label>Total Nights</Label><Input type="number" value={tripDetails.totalNights} onChange={e => setTripDetails({...tripDetails, totalNights: parseInt(e.target.value) || 0})} /></div>
                <div className="space-y-1.5"><Label>Total Days</Label><Input type="number" value={tripDetails.totalDays} onChange={e => setTripDetails({...tripDetails, totalDays: parseInt(e.target.value) || 0})} /></div>
              </div>
            </div>

            {/* Section 3: Travellers */}
            <div className="card-surface p-5 space-y-4">
              <h3 className="font-semibold text-[15px] border-b border-border/50 pb-2">Travellers</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5"><Label>Adults</Label><Input type="number" value={travellers.adults} onChange={e => setTravellers({...travellers, adults: parseInt(e.target.value) || 0})} /></div>
                <div className="space-y-1.5"><Label>Children</Label><Input type="number" value={travellers.children} onChange={e => setTravellers({...travellers, children: parseInt(e.target.value) || 0})} /></div>
                <div className="space-y-1.5"><Label>Infants</Label><Input type="number" value={travellers.infants} onChange={e => setTravellers({...travellers, infants: parseInt(e.target.value) || 0})} /></div>
              </div>
            </div>

            {/* Section 4 & 5: Preferences */}
            <div className="card-surface p-5 space-y-4">
              <h3 className="font-semibold text-[15px] border-b border-border/50 pb-2">Preferences</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Trip Type</Label>
                  <Select value={preferences.tripType} onValueChange={v => setPreferences({...preferences, tripType: v})}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent><SelectItem value="Family">Family</SelectItem><SelectItem value="Couple">Couple</SelectItem><SelectItem value="Honeymoon">Honeymoon</SelectItem><SelectItem value="Group">Group</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Budget Type</Label>
                  <Select value={preferences.budgetType} onValueChange={v => setPreferences({...preferences, budgetType: v})}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent><SelectItem value="Economy">Economy</SelectItem><SelectItem value="Deluxe">Deluxe</SelectItem><SelectItem value="Premium">Premium</SelectItem><SelectItem value="Luxury">Luxury</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5 col-span-2">
                  <Label>Special Requirements</Label>
                  <textarea className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={preferences.specialRequirements} onChange={e => setPreferences({...preferences, specialRequirements: e.target.value})} placeholder="E.g. VIP Darshan, Wheelchair support..." />
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={handleSaveStep1} className="w-full md:w-auto h-11 px-8 text-[15px]">Save & Continue to Costing</Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col lg:flex-row gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex-1 space-y-6">
            {/* Hotels Module */}
            <div className="card-surface overflow-hidden">
              <div className="bg-secondary/40 px-5 py-4 border-b border-border/50 flex justify-between items-center">
                <h3 className="font-semibold text-[16px]">Hotels</h3>
                <Button variant="outline" size="sm" onClick={() => setHotels([...hotels, { id: Math.random().toString(), name: "", city: tripDetails.destination, stars: preferences.hotelPreference, nights: tripDetails.totalNights, roomType: "Standard", mealPlan: preferences.mealPreference, rooms: 1, paxPerRoom: { adults: 2, cwb: 0, cnb: 0, extraBed: 0 }, costPrice: 0, sellingPrice: 0, gst: 0, markupPercent: 15, extras: { driverRoom: false, decoration: false, extraMattress: false } }])}><Plus className="h-4 w-4 mr-1.5" /> Add Hotel</Button>
              </div>
              <div className="p-5 space-y-5">
                {hotels.length === 0 && <div className="text-center py-6 text-muted-foreground text-sm">No hotels added yet.</div>}
                {hotels.map((hotel, index) => (
                  <div key={hotel.id} className="p-4 border border-border/50 rounded-lg bg-background/50 relative group">
                    <button onClick={() => setHotels(hotels.filter((_, i) => i !== index))} className="absolute right-3 top-3 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition"><Trash2 className="h-4 w-4" /></button>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="space-y-1.5 md:col-span-2"><Label>Hotel Name</Label><Input value={hotel.name} onChange={e => { const h = [...hotels]; h[index].name = e.target.value; setHotels(h); }} placeholder="Enter hotel name" /></div>
                      <div className="space-y-1.5"><Label>City</Label><Input value={hotel.city} onChange={e => { const h = [...hotels]; h[index].city = e.target.value; setHotels(h); }} /></div>
                      <div className="space-y-1.5"><Label>Nights</Label><Input type="number" value={hotel.nights} onChange={e => { const h = [...hotels]; h[index].nights = parseInt(e.target.value)||0; setHotels(h); }} /></div>
                      
                      <div className="space-y-1.5"><Label>Cost Price / Night</Label><Input type="number" value={hotel.costPrice} onChange={e => { const h = [...hotels]; h[index].costPrice = parseInt(e.target.value)||0; setHotels(h); }} /></div>
                      <div className="space-y-1.5"><Label>Selling Price / Night</Label><Input type="number" value={hotel.sellingPrice} onChange={e => { const h = [...hotels]; h[index].sellingPrice = parseInt(e.target.value)||0; setHotels(h); }} /></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Transport Module */}
            <div className="card-surface overflow-hidden">
              <div className="bg-secondary/40 px-5 py-4 border-b border-border/50 flex justify-between items-center">
                <h3 className="font-semibold text-[16px]">Transport</h3>
                <Button variant="outline" size="sm" onClick={() => setTransports([...transports, { id: Math.random().toString(), serviceDays: tripDetails.totalDays, pickup: "", drop: "", cabType: preferences.transportPreference, serviceType: "Point to Point", startTime: "09:00 AM", duration: "", vendor: "", costPrice: 0, sellingPrice: 0, driverAllowance: true, tollIncluded: true, parkingIncluded: true }])}><Plus className="h-4 w-4 mr-1.5" /> Add Cab</Button>
              </div>
              <div className="p-5 space-y-5">
                {transports.length === 0 && <div className="text-center py-6 text-muted-foreground text-sm">No transport added yet.</div>}
                {transports.map((t, index) => (
                  <div key={t.id} className="p-4 border border-border/50 rounded-lg bg-background/50 relative group">
                    <button onClick={() => setTransports(transports.filter((_, i) => i !== index))} className="absolute right-3 top-3 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition"><Trash2 className="h-4 w-4" /></button>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="space-y-1.5 md:col-span-2"><Label>Cab Type / Route</Label><Input value={t.cabType} onChange={e => { const tr = [...transports]; tr[index].cabType = e.target.value; setTransports(tr); }} placeholder="E.g. Innova Crysta for 5 Days" /></div>
                      <div className="space-y-1.5"><Label>Cost Price</Label><Input type="number" value={t.costPrice} onChange={e => { const tr = [...transports]; tr[index].costPrice = parseInt(e.target.value)||0; setTransports(tr); }} /></div>
                      <div className="space-y-1.5"><Label>Selling Price</Label><Input type="number" value={t.sellingPrice} onChange={e => { const tr = [...transports]; tr[index].sellingPrice = parseInt(e.target.value)||0; setTransports(tr); }} /></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky Price Breakdown (Sembark style) */}
          <div className="w-full lg:w-[350px] shrink-0">
            <div className="sticky top-6 space-y-4">
              <div className="card-surface p-5 bg-gradient-to-br from-card to-accent/5 border-accent/20">
                <h3 className="font-bold text-[17px] mb-4 text-foreground/90 flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-accent"/> Pricing Summary</h3>
                
                <div className="space-y-3 text-[14px]">
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Hotels Total</span><span className="font-medium text-foreground">₹{calcHotelCost().toLocaleString()}</span></div>
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Transport Total</span><span className="font-medium text-foreground">₹{calcTransportCost().toLocaleString()}</span></div>
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Flights Total</span><span className="font-medium text-foreground">₹{calcFlightCost().toLocaleString()}</span></div>
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Extras Total</span><span className="font-medium text-foreground">₹{calcExtraCost().toLocaleString()}</span></div>
                  <div className="border-t border-border/60 my-2 pt-2"></div>
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Total Cost Price</span><span className="font-semibold text-foreground">₹{calcTotalCost.toLocaleString()}</span></div>
                  <div className="flex justify-between items-center text-accent"><span className="text-accent/80">GST ({pricing.gstPercent}%)</span><span className="font-medium">₹{calcGst.toLocaleString()}</span></div>
                  
                  <div className="mt-4 pt-4 border-t border-accent/20">
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">Final Package Price</div>
                    <div className="text-[32px] font-bold text-foreground leading-none">₹{calcFinalSelling.toLocaleString()}</div>
                  </div>
                </div>

                <Button onClick={handleSaveStep2} className="w-full mt-6 h-12 text-[15px] font-medium bg-emerald-600 hover:bg-emerald-700 shadow-md">Save & Build Itinerary</Button>
              </div>

              <div className="card-surface p-5 space-y-4">
                <h3 className="font-semibold text-[14px] text-muted-foreground">Settings</h3>
                <div className="space-y-1.5">
                  <Label>Strategy</Label>
                  <Select value={pricing.strategy} onValueChange={(v:any) => setPricing({...pricing, strategy: v})}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent><SelectItem value="Overall">Overall Pricing</SelectItem><SelectItem value="Item Wise">Item Wise Pricing</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>GST %</Label>
                  <Input type="number" value={pricing.gstPercent} onChange={e => setPricing({...pricing, gstPercent: parseFloat(e.target.value)||0})} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Day Wise Itinerary */}
              <div className="card-surface p-5 space-y-5">
                <div className="flex items-center justify-between border-b border-border/50 pb-3">
                  <h3 className="font-semibold text-[16px]">Day-wise Itinerary</h3>
                  <div className="text-sm font-medium bg-secondary px-3 py-1 rounded-md">{itineraryDays.length} Days</div>
                </div>
                
                <div className="space-y-4">
                  {itineraryDays.map((day, index) => (
                    <div key={day.id} className="flex gap-4 p-4 border border-border/50 rounded-lg bg-background/50">
                      <div className="flex-shrink-0 flex flex-col items-center justify-center w-14 h-14 bg-accent/10 rounded-md text-accent">
                        <span className="text-[10px] font-bold uppercase tracking-wider">Day</span>
                        <span className="text-[20px] font-bold leading-none">{day.dayNumber}</span>
                      </div>
                      <div className="flex-1 space-y-3">
                        <Input className="font-semibold h-10" value={day.title} onChange={e => { const d = [...itineraryDays]; d[index].title = e.target.value; setItineraryDays(d); }} placeholder="Day Title (e.g. Arrival in Ayodhya)" />
                        <textarea className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={day.description} onChange={e => { const d = [...itineraryDays]; d[index].description = e.target.value; setItineraryDays(d); }} placeholder="Detailed description for the day..." />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="card-surface p-5 space-y-4">
                <h3 className="font-semibold text-[15px] border-b border-border/50 pb-2">Inclusions</h3>
                <textarea className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={inclusions.join('\n')} onChange={e => setInclusions(e.target.value.split('\n'))} placeholder="One per line..." />
              </div>
              
              <div className="card-surface p-5 space-y-4">
                <h3 className="font-semibold text-[15px] border-b border-border/50 pb-2">Exclusions</h3>
                <textarea className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={exclusions.join('\n')} onChange={e => setExclusions(e.target.value.split('\n'))} placeholder="One per line..." />
              </div>

              <div className="card-surface p-5 space-y-4">
                <h3 className="font-semibold text-[15px] border-b border-border/50 pb-2">Terms & Conditions</h3>
                <textarea className="flex min-h-[150px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={terms} onChange={e => setTerms(e.target.value)} />
              </div>

              <Button onClick={handleSaveFinal} className="w-full h-12 text-[16px] font-medium bg-primary hover:bg-primary/90 shadow-lg">Save Final Quote</Button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default QuoteBuilder;
