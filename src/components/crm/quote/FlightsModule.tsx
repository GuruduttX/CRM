"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FlightService, FlightSegment, FlightHop, FlightTripType } from "@/lib/crm-data";
import { Plus, Trash2, X, ArrowDownUp, Plane, Settings } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  flights: FlightService[];
  setFlights: (flights: FlightService[]) => void;
  showErrors?: boolean;
}

const COMMON_AIRPORTS = ["DEL", "BOM", "BLR", "HYD", "CCU", "MAA", "AMD", "LKO", "VNS"];
const TRAVEL_CLASSES = ["Economy", "Premium Economy", "Business", "First Class"];

export function FlightsModule({ flights, setFlights, showErrors = false }: Props) {
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [apiTab, setApiTab] = useState<FlightTripType>("Round Trip");

  const createEmptyHop = (): FlightHop => ({
    id: Math.random().toString(),
    departureAirport: "", departureTerminal: "", departureTime: "",
    arrivalAirport: "", arrivalTerminal: "", arrivalTime: "",
    flightNumber: ""
  });

  const handleAddManualFlight = (type: FlightTripType = "Round Trip") => {
    let segments: FlightSegment[] = [];
    if (type === "Round Trip") {
      segments = [
        { id: Math.random().toString(), title: "Onward", hops: [createEmptyHop()] },
        { id: Math.random().toString(), title: "Return", hops: [createEmptyHop()] }
      ];
    } else if (type === "One Way") {
      segments = [{ id: Math.random().toString(), title: "Onward", hops: [createEmptyHop()] }];
    } else {
      segments = [{ id: Math.random().toString(), title: "Sector 1", hops: [createEmptyHop()] }];
    }

    const newFlight: FlightService = {
      id: Math.random().toString(),
      tripType: type,
      segments,
      travelClass: "Economy",
      options: "",
      travellers: { adults: 2, children: 0, infants: 0 },
      costPrice: 0,
      sellingPrice: 0,
      comments: ""
    };
    setFlights([...flights, newFlight]);
  };

  const handleTripTypeChange = (fIndex: number, newType: FlightTripType) => {
    const f = { ...flights[fIndex] };
    f.tripType = newType;
    if (newType === "Round Trip") {
      f.segments = [
        f.segments[0] || { id: Math.random().toString(), title: "Onward", hops: [createEmptyHop()] },
        f.segments[1] || { id: Math.random().toString(), title: "Return", hops: [createEmptyHop()] }
      ];
      f.segments[0].title = "Onward";
      f.segments[1].title = "Return";
    } else if (newType === "One Way") {
      f.segments = [f.segments[0] || { id: Math.random().toString(), title: "Onward", hops: [createEmptyHop()] }];
      f.segments[0].title = "Onward";
    } else {
      f.segments = f.segments.map((s, i) => ({ ...s, title: `Sector ${i + 1}` }));
      if (f.segments.length === 0) {
        f.segments = [{ id: Math.random().toString(), title: "Sector 1", hops: [createEmptyHop()] }];
      }
    }
    const newFlights = [...flights];
    newFlights[fIndex] = f;
    setFlights(newFlights);
  };

  const updateFlight = (fIndex: number, field: keyof FlightService, value: any) => {
    const newFlights = [...flights];
    newFlights[fIndex] = { ...newFlights[fIndex], [field]: value };
    setFlights(newFlights);
  };

  const updateTraveller = (fIndex: number, type: 'adults'|'children'|'infants', val: number) => {
    const newFlights = [...flights];
    newFlights[fIndex].travellers = { ...newFlights[fIndex].travellers, [type]: val };
    setFlights(newFlights);
  };

  const updateHop = (fIndex: number, sIndex: number, hIndex: number, field: keyof FlightHop, value: string) => {
    const newFlights = [...flights];
    newFlights[fIndex].segments[sIndex].hops[hIndex] = { ...newFlights[fIndex].segments[sIndex].hops[hIndex], [field]: value };
    setFlights(newFlights);
  };

  const addLayover = (fIndex: number, sIndex: number) => {
    const newFlights = [...flights];
    newFlights[fIndex].segments[sIndex].hops.push(createEmptyHop());
    setFlights(newFlights);
  };

  const removeLayover = (fIndex: number, sIndex: number, hIndex: number) => {
    const newFlights = [...flights];
    newFlights[fIndex].segments[sIndex].hops = newFlights[fIndex].segments[sIndex].hops.filter((_, i) => i !== hIndex);
    setFlights(newFlights);
  };

  const addSector = (fIndex: number) => {
    const newFlights = [...flights];
    const sLen = newFlights[fIndex].segments.length;
    newFlights[fIndex].segments.push({ id: Math.random().toString(), title: `Sector ${sLen + 1}`, hops: [createEmptyHop()] });
    setFlights(newFlights);
  };

  const removeSector = (fIndex: number, sIndex: number) => {
    const newFlights = [...flights];
    newFlights[fIndex].segments = newFlights[fIndex].segments.filter((_, i) => i !== sIndex);
    // Rename sectors
    newFlights[fIndex].segments.forEach((s, i) => s.title = `Sector ${i + 1}`);
    setFlights(newFlights);
  };

  const removeFlight = (fIndex: number) => {
    setFlights(flights.filter((_, i) => i !== fIndex));
  };

  const costTotal = flights.reduce((acc, f) => acc + f.costPrice, 0);
  const givenTotal = flights.reduce((acc, f) => acc + f.sellingPrice, 0);

  const mockApiSearch = () => {
    setApiModalOpen(false);
    handleAddManualFlight(apiTab);
    // Fill it with dummy data to simulate API
    setTimeout(() => {
      const newFlights = [...flights];
      const last = newFlights.length;
      // We would append dummy data here, but manual expansion is fine as per requirements for now.
    }, 100);
  };

  return (
    <div className="space-y-8 relative">
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <h2 className="text-[22px] font-display font-semibold flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center">
              <Plane className="w-4 h-4" />
            </div>
            Flight Details
          </h2>
          <p className="text-[13px] text-muted-foreground">Please provide flight details for this quote if included.</p>
        </div>
        
        {/* Right side summary card */}
        <div className="bg-orange-50 border border-orange-200 rounded-md p-3 text-right text-[13px] font-semibold text-orange-800">
          <div>Flights Cost Total: {costTotal ? `INR ${costTotal.toLocaleString()}` : 'N/A'}</div>
          <div>Flights Given/Selling Total: {givenTotal ? `INR ${givenTotal.toLocaleString()}` : 'N/A'}</div>
        </div>
      </div>

      <div className="flex gap-3">
        <Dialog open={apiModalOpen} onOpenChange={setApiModalOpen}>
          <DialogTrigger asChild>
            <Button variant="default" className="bg-blue-600 hover:bg-blue-700"><Plus className="w-4 h-4 mr-1.5"/> Add flights via API</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Add flights via API</DialogTitle>
            </DialogHeader>
            <div className="flex gap-2 border-b border-border mb-4 pb-2">
              {['Round Trip', 'One Way', 'Multi City'].map(t => (
                <button key={t} onClick={() => setApiTab(t as FlightTripType)} className={`px-4 py-2 text-sm font-medium rounded-full ${apiTab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary'}`}>
                  {t}
                </button>
              ))}
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5"><Label>Departure Date</Label><Input type="date" /></div>
                <div className="space-y-1.5"><Label>Flight Number</Label><Input placeholder="e.g. AI-1234" /></div>
                <div className="space-y-1.5"><Label>Departure Airport</Label><Input placeholder="e.g. DEL" /></div>
              </div>
              <Button onClick={mockApiSearch} className="w-full">Search Flights</Button>
            </div>
          </DialogContent>
        </Dialog>
        
        <Button variant="outline" onClick={() => handleAddManualFlight("Round Trip")}>Manual</Button>
      </div>

      <AnimatePresence>
        {flights.map((f, fIndex) => (
          <motion.div key={f.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="border border-border/70 rounded-xl overflow-hidden bg-card shadow-sm relative flex flex-col xl:flex-row">
            
            {/* Left Main Content */}
            <div className="flex-1 p-5 space-y-6">
              
              <div className="flex justify-between items-center border-b border-border/50 pb-4">
                <div className="flex gap-2">
                  {(['Round Trip', 'One Way', 'Multi City'] as FlightTripType[]).map(t => (
                    <button key={t} onClick={() => handleTripTypeChange(fIndex, t)} className={`px-4 py-1.5 text-[13px] font-semibold rounded-full border ${f.tripType === t ? 'bg-blue-600 text-white border-blue-600' : 'bg-transparent text-muted-foreground hover:bg-secondary border-transparent'}`}>
                      {t}
                    </button>
                  ))}
                </div>
                <Button variant="ghost" size="sm" onClick={() => removeFlight(fIndex)} className="text-muted-foreground hover:text-destructive"><X className="w-4 h-4 mr-1"/> Remove</Button>
              </div>

              <div className="space-y-8 relative">
                {f.segments.map((seg, sIndex) => (
                  <div key={seg.id} className="relative">
                    
                    {/* Swap icon between Onward and Return */}
                    {sIndex > 0 && f.tripType === "Round Trip" && (
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-10 w-8 h-8 bg-secondary border border-border rounded-full flex items-center justify-center text-muted-foreground cursor-pointer hover:bg-primary/10 hover:text-primary">
                        <ArrowDownUp className="w-4 h-4" />
                      </div>
                    )}

                    <div className="border border-border/60 rounded-lg p-5 bg-card relative">
                      <div className="absolute -top-3 left-4 bg-card px-2 text-[12px] font-bold text-muted-foreground flex items-center gap-1">
                        <Settings className="w-3 h-3"/> {seg.title}
                      </div>
                      
                      {f.tripType === "Multi City" && sIndex > 0 && (
                        <button onClick={() => removeSector(fIndex, sIndex)} className="absolute top-2 right-2 text-muted-foreground hover:text-destructive"><X className="w-4 h-4"/></button>
                      )}

                      <div className="space-y-6 pt-2">
                        {seg.hops.map((hop, hIndex) => (
                          <div key={hop.id} className="relative">
                            
                            {hIndex > 0 && (
                              <div className="flex justify-center my-4">
                                <div className="px-3 py-1 bg-blue-50 text-blue-600 text-[11px] font-bold rounded-full border border-blue-100 uppercase tracking-widest">
                                  Layover in {hop.departureAirport || '...'}
                                </div>
                              </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                              <div className="space-y-3">
                                <div className="flex gap-2">
                                  <div className="flex-1 space-y-1.5">
                                    <Label className="text-[12px] font-bold">Departure Airport</Label>
                                    <Input list="airports" placeholder="eg. BOM" value={hop.departureAirport} onChange={e => updateHop(fIndex, sIndex, hIndex, 'departureAirport', e.target.value)} className={(showErrors && !hop.departureAirport) ? 'border-destructive' : ''} />
                                  </div>
                                  <div className="w-20 space-y-1.5">
                                    <Label className="text-[12px] font-bold">Terminal</Label>
                                    <Input placeholder="eg. T1" value={hop.departureTerminal} onChange={e => updateHop(fIndex, sIndex, hIndex, 'departureTerminal', e.target.value)} />
                                  </div>
                                </div>
                                <div className="space-y-1.5">
                                  <Label className="text-[12px] font-bold">Departure Time</Label>
                                  <Input type="datetime-local" value={hop.departureTime} onChange={e => updateHop(fIndex, sIndex, hIndex, 'departureTime', e.target.value)} className={(showErrors && !hop.departureTime) ? 'border-destructive' : ''} />
                                </div>
                              </div>

                              <div className="space-y-3 relative">
                                <div className="flex gap-2">
                                  <div className="flex-1 space-y-1.5">
                                    <Label className="text-[12px] font-bold">Arrival Airport</Label>
                                    <Input list="airports" placeholder="eg. DEL" value={hop.arrivalAirport} onChange={e => updateHop(fIndex, sIndex, hIndex, 'arrivalAirport', e.target.value)} className={(showErrors && !hop.arrivalAirport) ? 'border-destructive' : ''} />
                                  </div>
                                  <div className="w-20 space-y-1.5">
                                    <Label className="text-[12px] font-bold">Terminal</Label>
                                    <Input placeholder="eg. T2" value={hop.arrivalTerminal} onChange={e => updateHop(fIndex, sIndex, hIndex, 'arrivalTerminal', e.target.value)} />
                                  </div>
                                </div>
                                <div className="flex gap-2 items-end">
                                  <div className="flex-1 space-y-1.5">
                                    <Label className="text-[12px] font-bold">Arrival Time</Label>
                                    <Input type="datetime-local" value={hop.arrivalTime} onChange={e => updateHop(fIndex, sIndex, hIndex, 'arrivalTime', e.target.value)} className={(showErrors && !hop.arrivalTime) ? 'border-destructive' : ''} />
                                  </div>
                                  {/* Layover Button */}
                                  {hIndex === seg.hops.length - 1 && (
                                    <Button variant="outline" size="icon" onClick={() => addLayover(fIndex, sIndex)} className="text-blue-600 border-blue-200 hover:bg-blue-50 w-10 h-10 flex-shrink-0" title="Add Layover"><Plus className="w-4 h-4"/></Button>
                                  )}
                                  {hIndex > 0 && (
                                    <Button variant="outline" size="icon" onClick={() => removeLayover(fIndex, sIndex, hIndex)} className="text-destructive border-destructive/30 hover:bg-destructive/10 w-10 h-10 flex-shrink-0"><X className="w-4 h-4"/></Button>
                                  )}
                                </div>
                              </div>

                              <div className="space-y-1.5 md:col-span-1 md:w-1/2">
                                <Label className="text-[12px] font-bold">Flight Number</Label>
                                <Input placeholder="eg. AI-1234" value={hop.flightNumber} onChange={e => updateHop(fIndex, sIndex, hIndex, 'flightNumber', e.target.value)} className={(showErrors && !hop.flightNumber) ? 'border-destructive' : ''} />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
                
                {f.tripType === "Multi City" && (
                  <div className="flex justify-center pt-2">
                    <Button variant="outline" onClick={() => addSector(fIndex)} className="rounded-full shadow-sm text-blue-600 border-blue-200 hover:bg-blue-50 bg-card"><Plus className="w-4 h-4 mr-2"/> Add Sector</Button>
                  </div>
                )}
                
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-border/50">
                <div className="space-y-1.5">
                  <Label className="text-[12px] font-bold">Additional Options (optional)</Label>
                  <Input placeholder="Baggage / Fare / Meal" value={f.options} onChange={e => updateFlight(fIndex, 'options', e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[12px] font-bold">Travel Class</Label>
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background" value={f.travelClass} onChange={e => updateFlight(fIndex, 'travelClass', e.target.value)}>
                    {TRAVEL_CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

            </div>

            {/* Right Sticky Pricing Panel */}
            <div className="xl:w-[320px] shrink-0 border-t xl:border-t-0 xl:border-l border-border/70 bg-secondary/10 p-5 space-y-6">
              
              <div className="bg-card border border-border/50 rounded-lg p-4 relative">
                <div className="absolute -top-2 left-3 bg-card px-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Traveller</div>
                <div className="grid grid-cols-3 gap-2 mt-2 text-center">
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold">Adults</div>
                    <Input type="number" min={1} className="h-8 text-center text-sm px-1" value={f.travellers.adults} onChange={e => updateTraveller(fIndex, 'adults', parseInt(e.target.value)||1)} />
                  </div>
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold text-muted-foreground">Children <span className="text-[9px] block leading-none">(2-12 yrs)</span></div>
                    <Input type="number" min={0} className="h-8 text-center text-sm px-1" value={f.travellers.children} onChange={e => updateTraveller(fIndex, 'children', parseInt(e.target.value)||0)} />
                  </div>
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold text-muted-foreground">Infants <span className="text-[9px] block leading-none">(below 2)</span></div>
                    <Input type="number" min={0} className="h-8 text-center text-sm px-1" value={f.travellers.infants} onChange={e => updateTraveller(fIndex, 'infants', parseInt(e.target.value)||0)} />
                  </div>
                </div>
              </div>

              <div className="bg-card border border-border/50 rounded-lg p-4 relative space-y-4">
                <div className="absolute -top-2 left-3 bg-card px-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Total Flight Price</div>
                
                <div className="space-y-1.5 mt-2">
                  <Label className="text-[12px] font-bold">Cost Price (INR)</Label>
                  <Input type="number" placeholder="e.g. 3000" className="h-10 text-lg" value={f.costPrice || ''} onChange={e => updateFlight(fIndex, 'costPrice', parseInt(e.target.value)||0)} />
                </div>
                
                <div className="space-y-1.5">
                  <Label className="text-[12px] font-bold">Given/Selling Price (INR)</Label>
                  <Input type="number" placeholder="e.g. 3000" className="h-10 text-lg font-semibold text-primary" value={f.sellingPrice || ''} onChange={e => updateFlight(fIndex, 'sellingPrice', parseInt(e.target.value)||0)} />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[12px] font-bold">Comments (Internal)</Label>
                  <Input placeholder="Any comments regarding service" className="h-9 text-sm" value={f.comments} onChange={e => updateFlight(fIndex, 'comments', e.target.value)} />
                </div>
              </div>
              
              <div className="flex justify-end pt-4">
                <Button className="w-full bg-blue-600 hover:bg-blue-700">Done</Button>
              </div>

            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      <datalist id="airports">
        {COMMON_AIRPORTS.map(a => <option key={a} value={a} />)}
      </datalist>

    </div>
  );
}
