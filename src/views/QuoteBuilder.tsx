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
import { Quote, HotelService, TransportService, ExtraTransportService, FlightService, ExtraService, DayItinerary, HotelSpecialInclusion } from "@/lib/crm-data";
import { HotelsModule } from "@/components/crm/quote/HotelsModule";
import { TransportModule } from "@/components/crm/quote/TransportModule";
import { FlightsModule } from "@/components/crm/quote/FlightsModule";
import { ExtrasModule } from "@/components/crm/quote/ExtrasModule";
import { FinalPricingModule } from "@/components/crm/quote/FinalPricingModule";
import { useMemo, useEffect } from "react";

interface QuoteBuilderProps {
  initialTemplateData?: any;
  isEditing?: boolean;
  quoteId?: string;
  globalTemplateId?: string;
}

const QuoteBuilder = ({ initialTemplateData, isEditing, quoteId, globalTemplateId }: QuoteBuilderProps) => {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { getLead, addQuote, updateQuote } = useLeads();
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
  const [hotels, setHotels] = useState<HotelService[]>(initialTemplateData?.services?.hotels || []);
  const [hotelInclusions, setHotelInclusions] = useState<HotelSpecialInclusion[]>(initialTemplateData?.services?.hotelInclusions || []);
  const [transports, setTransports] = useState<TransportService[]>(initialTemplateData?.services?.transports || []);
  const [extraTransports, setExtraTransports] = useState<ExtraTransportService[]>(initialTemplateData?.services?.extraTransports || []);
  const [flights, setFlights] = useState<FlightService[]>(initialTemplateData?.services?.flights || []);
  const [extras, setExtras] = useState<ExtraService[]>(initialTemplateData?.services?.extras || []);
  
  const [showStep2Errors, setShowStep2Errors] = useState(false);
  
  // Initialize from template if provided, but preserve lead's customer details
  useEffect(() => {
    if (initialTemplateData) {
      if (initialTemplateData.tripDetails) setTripDetails(initialTemplateData.tripDetails);
      if (initialTemplateData.travellers) setTravellers(initialTemplateData.travellers);
      if (initialTemplateData.preferences) setPreferences(initialTemplateData.preferences);
      if (initialTemplateData.pricing) setPricing(prev => ({ ...prev, ...initialTemplateData.pricing, totals: prev.totals }));
      
      const itin = initialTemplateData.itinerary;
      if (itin) {
        if (itin.inclusions) setInclusions(itin.inclusions);
        if (itin.exclusions) setExclusions(itin.exclusions);
        if (itin.importantNotes) setImportantNotes(itin.importantNotes);
        if (itin.terms) setTerms(itin.terms);
        if (itin.days && itin.days.length > 0) setItineraryDays(itin.days.map((d: any) => ({...d, id: Math.random().toString()})));
      }
    }
  }, [initialTemplateData]);
  
  // Compute Available Nights
  const availableNights = useMemo(() => {
    if (tripDetails.totalNights <= 0) return [];
    const baseDate = tripDetails.startDate ? new Date(tripDetails.startDate) : new Date();
    const nights = [];
    for (let i = 0; i < tripDetails.totalNights; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + i);
      const dateStr = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
      const weekday = d.toLocaleDateString('en-GB', { weekday: 'short' });
      const suffix = (i + 1) === 1 ? 'st' : (i + 1) === 2 ? 'nd' : (i + 1) === 3 ? 'rd' : 'th';
      nights.push({
        id: `Night ${i + 1}`,
        label: tripDetails.startDate ? `${i + 1}${suffix} N (${weekday} ${dateStr})` : `${i + 1}${suffix} N`,
        dateStr: tripDetails.startDate ? `${dateStr}` : `Night ${i + 1}`,
      });
    }
    return nights;
  }, [tripDetails.startDate, tripDetails.totalNights]);
  
  // Pricing
  const [pricing, setPricing] = useState({
    strategy: "Overall" as "Overall" | "Per Person" | "Per Couple" | "Group Pricing" | "Custom", 
    currency: "INR", 
    foc: 0,
    markupType: "Percentage" as "Percentage" | "Fixed Amount", 
    markupValue: 0,
    taxAppliedOn: "Cost + Markup" as "Cost Only" | "Markup Only" | "Cost + Markup", 
    gstEnabled: true,
    gstPercent: 5, 
    rounding: "Round 1" as "No rounding" | "Round 1" | "Round 10" | "Round 100" | "Round 1000",
    internalComments: "", 
    sellingPriceComments: "",
    customerRemarks: ""
  });

  // Itinerary
  const [itineraryDays, setItineraryDays] = useState<DayItinerary[]>([]);
  const [inclusions, setInclusions] = useState<string[]>(["Accommodation in mentioned hotels", "Daily Breakfast"]);
  const [exclusions, setExclusions] = useState<string[]>(["Any airfare / train fare", "Personal expenses"]);
  const [importantNotes, setImportantNotes] = useState("Standard check-in time is 14:00 Hrs and check-out time is 11:00 Hrs.");
  const [terms, setTerms] = useState("50% advance to confirm booking. Balance 50% before 15 days of travel.");

  // Derived Pricing Calculations
  const calcHotelCost = () => {
    return hotels.reduce((acc, h) => {
      const hotelCost = h.pricingDetails.reduce((hAcc, p) => {
        return hAcc + (p.roomPrice * h.occupancy.noOfRooms) + 
                      (p.awebPrice * h.occupancy.aweb) + 
                      (p.cwebPrice * h.occupancy.cweb) + 
                      (p.cnbPrice * h.occupancy.cnb);
      }, 0);
      return acc + hotelCost;
    }, 0) + hotelInclusions.reduce((acc, inc) => acc + inc.totalPrice, 0);
  };
  const calcHotelSelling = () => calcHotelCost();
  
  const calcTransportSelling = () => {
    let sum = transports.reduce((acc, t) => acc + t.pricing.reduce((pAcc, p) => pAcc + (p.given * p.qty), 0), 0);
    sum += extraTransports.reduce((acc, e) => acc + e.totalPrice, 0);
    return sum;
  };
  const calcTransportCost = calcTransportSelling; // Sembark UI simplifies to 'Given' for selling price.

  const calcFlightCost = () => flights.reduce((acc, f) => acc + f.costPrice, 0);
  const calcFlightSelling = () => flights.reduce((acc, f) => acc + f.sellingPrice, 0);
  const calcExtraCost = () => extras.reduce((acc, e) => acc + e.totalPrice, 0);

  const totalCost = calcHotelCost() + calcTransportCost() + calcFlightCost() + calcExtraCost();
  
  // Auto Calculate Final Price is now handled in FinalPricingModule, we just need totals
  const totals = useMemo(() => ({
    hotel: calcHotelCost(),
    transport: calcTransportCost(),
    flight: calcFlightCost(),
    extra: calcExtraCost(),
    totalCost
  }), [hotels, transports, extraTransports, flights, extras]);

  if (!lead) return <div>Lead not found</div>;

  const handleSaveStep1 = () => {
    // If total nights is 0, let's bump it to at least 1 so the UI doesn't break
    if (tripDetails.totalNights <= 0) {
      setTripDetails(prev => ({ ...prev, totalNights: 1 }));
    }
    setStep(2);
    toast.success("Customer & Trip Details Saved");
  };

  const handleSaveStep2 = () => {
    const hasHotelErrors = hotels.some(h => !h.name || h.stayNights.length === 0 || !h.mealPlan || !h.roomType);
    const hasTransportErrors = transports.some(t => t.days.length === 0 || !t.serviceLocations || !t.serviceType || t.pricing.some(p => !p.type));
    const hasExtraErrors = extras.some(e => !e.serviceName || !e.totalPrice || !e.dateId);
    
    if (hasHotelErrors || hasTransportErrors || hasExtraErrors) {
      setShowStep2Errors(true);
      toast.error("Please fill all required fields (marked in red).");
      return;
    }

    // Ensure step 3 data is initialized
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
    // Generate default itinerary if missing
    let finalDays = itineraryDays;
    if (finalDays.length === 0 && tripDetails.totalDays > 0) {
      finalDays = [];
      for (let i = 1; i <= tripDetails.totalDays; i++) {
        finalDays.push({
          id: Math.random().toString(), dayNumber: i, date: `Day ${i}`, weekday: "",
          title: i === 1 ? "Arrival" : i === tripDetails.totalDays ? "Departure" : "Sightseeing",
          description: "Detailed itinerary for this day."
        });
      }
    }

    // Compute final pricing accurately before saving
    let computedMarkupAmount = 0;
    if (pricing.markupType === "Percentage") {
      computedMarkupAmount = totals.totalCost * (pricing.markupValue / 100);
    } else {
      computedMarkupAmount = pricing.markupValue;
    }

    let computedGstAmount = 0;
    if (pricing.gstEnabled) {
      let baseForTax = 0;
      if (pricing.taxAppliedOn === "Cost Only") baseForTax = totals.totalCost;
      else if (pricing.taxAppliedOn === "Markup Only") baseForTax = computedMarkupAmount;
      else baseForTax = totals.totalCost + computedMarkupAmount;
      
      computedGstAmount = baseForTax * (pricing.gstPercent / 100);
    }

    let finalValue = totals.totalCost + computedMarkupAmount + computedGstAmount;
    let roundedValue = finalValue;
    if (pricing.rounding === "Round 1") roundedValue = Math.round(finalValue);
    else if (pricing.rounding === "Round 10") roundedValue = Math.round(finalValue / 10) * 10;
    else if (pricing.rounding === "Round 100") roundedValue = Math.round(finalValue / 100) * 100;
    else if (pricing.rounding === "Round 1000") roundedValue = Math.round(finalValue / 1000) * 1000;

    const newQuote: Quote = {
      id: `QT-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleDateString(),
      status: "Draft",
      customerDetails,
      tripDetails,
      travellers,
      preferences,
      services: { 
        hotels: hotels.map(h => ({
          ...h,
          pricing: {
            totalPrice: h.pricingDetails.reduce((a, p) => a + (p.roomPrice * h.occupancy.noOfRooms) + (p.awebPrice * h.occupancy.aweb) + (p.cwebPrice * h.occupancy.cweb) + (p.cnbPrice * h.occupancy.cnb), 0),
            markup: 0
          }
        })), 
        hotelInclusions, 
        transports: transports.map(t => ({
          ...t,
          pricing: t.pricing.map(p => ({
            ...p,
            totalPrice: p.totalPrice ?? (p.given * p.qty),
            markup: p.markup ?? 0
          }))
        })), 
        extraTransports, 
        flights: flights.map(f => ({
          ...f,
          pricing: { totalPrice: f.costPrice, markup: 0 }
        })), 
        extras: extras.map(e => ({
          ...e,
          pricing: { totalPrice: e.totalPrice, markup: 0 }
        })) 
      },
      pricing: {
        ...pricing,
        totals: {
          hotel: totals.hotel, transport: totals.transport, flight: totals.flight, extra: totals.extra,
          costPrice: totals.totalCost, markupAmount: computedMarkupAmount, gst: computedGstAmount, sellingPrice: roundedValue
        }
      },
      itinerary: { inclusions, exclusions, days: finalDays, importantNotes, terms }
    };
    
    if (isEditing && quoteId) {
      // Retain the existing ID
      newQuote.id = quoteId;
      updateQuote(lead.id, quoteId, newQuote);
    } else {
      addQuote(lead.id, newQuote);
    }
    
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
        <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="w-full space-y-6">
            {/* Hotels Module */}
            <HotelsModule 
              hotels={hotels} 
              setHotels={setHotels} 
              hotelInclusions={hotelInclusions} 
              setHotelInclusions={setHotelInclusions} 
              availableNights={availableNights}
              showErrors={showStep2Errors}
            />

            {/* Transport Module */}
            <div className="card-surface p-6 space-y-6">
              <TransportModule 
                transports={transports} 
                setTransports={setTransports} 
                extraTransports={extraTransports} 
                setExtraTransports={setExtraTransports} 
                availableNights={availableNights}
                showErrors={showStep2Errors}
              />
            </div>
            {/* Flights Module */}
            <div className="card-surface p-6 space-y-6">
              <FlightsModule 
                flights={flights} 
                setFlights={setFlights} 
                showErrors={showStep2Errors}
              />
            </div>

            {/* Extras Module */}
            <div className="card-surface p-6 space-y-6">
              <ExtrasModule 
                extras={extras}
                setExtras={setExtras}
                availableNights={availableNights}
                showErrors={showStep2Errors}
              />
            </div>
          </div>
          
          <FinalPricingModule 
            pricing={pricing}
            setPricing={setPricing}
            totals={totals}
            hotels={hotels}
            flights={flights}
            transports={transports}
            extraTransports={extraTransports}
            extras={extras}
            availableNights={availableNights}
            tripDetails={tripDetails}
            travellers={travellers}
            onSaveQuote={handleSaveStep2}
            onCancel={() => router.push(`/leads/${lead.id}`)}
          />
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
