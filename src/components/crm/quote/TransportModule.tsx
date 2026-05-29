"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TransportService, ExtraTransportService, TransportPricing } from "@/lib/crm-data";
import { Plus, Trash2, CheckSquare, Square, MessageSquare, Copy } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { motion, AnimatePresence } from "framer-motion";

export interface AvailableNight {
  id: string;
  label: string;
  dateStr: string;
}

interface Props {
  transports: TransportService[];
  setTransports: (transports: TransportService[]) => void;
  extraTransports: ExtraTransportService[];
  setExtraTransports: (extras: ExtraTransportService[]) => void;
  availableNights: AvailableNight[];
  showErrors?: boolean;
}

const COMMON_LOCATIONS = ["Ayodhya", "Varanasi", "Prayagraj", "Delhi Airport", "Railway Station", "Hotel to Temple", "Ayodhya to Varanasi"];
const COMMON_SERVICES = ["Pickup", "Drop", "Sightseeing", "Transfer", "Airport Transfer", "Local Sightseeing", "Full Day Cab", "Temple Tour"];
const COMMON_VEHICLES = ["Sedan", "SUV", "Innova", "Crysta", "Tempo Traveller", "Mini Bus", "AC Bus", "Audi Q7"];

export function TransportModule({ transports, setTransports, extraTransports, setExtraTransports, availableNights, showErrors = false }: Props) {
  const [sameCabType, setSameCabType] = useState(false);

  const handleAddTransport = () => {
    const newTransport: TransportService = {
      id: Math.random().toString(),
      days: [],
      serviceLocations: "",
      serviceType: "",
      startTime: "",
      duration: "",
      pricing: [{ id: Math.random().toString(), type: "", qty: 1, rate: null, given: 0 }],
      comments: ""
    };
    setTransports([...transports, newTransport]);
  };

  const updateTransport = (index: number, field: keyof TransportService, value: any) => {
    const newTransports = [...transports];
    newTransports[index] = { ...newTransports[index], [field]: value };
    setTransports(newTransports);
  };

  const handleToggleDay = (tIndex: number, nightId: string) => {
    const t = transports[tIndex];
    let newDays = [...t.days];
    if (newDays.includes(nightId)) {
      newDays = newDays.filter(d => d !== nightId);
    } else {
      newDays.push(nightId);
      newDays.sort((a, b) => availableNights.findIndex(n => n.id === a) - availableNights.findIndex(n => n.id === b));
    }
    updateTransport(tIndex, 'days', newDays);
  };

  const updatePricing = (tIndex: number, pIndex: number, field: keyof TransportPricing, value: any) => {
    const newTransports = [...transports];
    const pricingArr = [...newTransports[tIndex].pricing];
    pricingArr[pIndex] = { ...pricingArr[pIndex], [field]: value };
    newTransports[tIndex].pricing = pricingArr;

    if (sameCabType && field === 'type') {
      // Sync vehicle type to all other transport blocks' primary pricing row if 'sameCabType' is true
      newTransports.forEach((tr, i) => {
        if (i !== tIndex && tr.pricing.length > 0) {
          tr.pricing[0].type = value;
        }
      });
    }

    setTransports(newTransports);
  };

  const addPricingRow = (tIndex: number) => {
    const newTransports = [...transports];
    newTransports[tIndex].pricing.push({ id: Math.random().toString(), type: "", qty: 1, rate: null, given: 0 });
    setTransports(newTransports);
  };

  const removePricingRow = (tIndex: number, pIndex: number) => {
    const newTransports = [...transports];
    newTransports[tIndex].pricing = newTransports[tIndex].pricing.filter((_, i) => i !== pIndex);
    setTransports(newTransports);
  };

  const handleDuplicate = (index: number) => {
    const cloned = JSON.parse(JSON.stringify(transports[index]));
    cloned.id = Math.random().toString();
    cloned.pricing = cloned.pricing.map((p: any) => ({ ...p, id: Math.random().toString() }));
    const newTransports = [...transports];
    newTransports.splice(index + 1, 0, cloned);
    setTransports(newTransports);
  };

  const handleNextDay = (index: number) => {
    const cloned = JSON.parse(JSON.stringify(transports[index])) as TransportService;
    cloned.id = Math.random().toString();
    cloned.pricing = cloned.pricing.map(p => ({ ...p, id: Math.random().toString() }));
    
    if (cloned.days.length > 0) {
      const lastDayId = cloned.days[cloned.days.length - 1];
      const nextIdx = availableNights.findIndex(n => n.id === lastDayId) + 1;
      if (nextIdx < availableNights.length) {
        cloned.days = [availableNights[nextIdx].id];
      }
    }
    const newTransports = [...transports];
    newTransports.splice(index + 1, 0, cloned);
    setTransports(newTransports);
  };

  const getDaysLabel = (days: string[]) => {
    if (days.length === 0) return "Select day(s)...";
    const mapped = days.map(d => {
      const n = availableNights.find(x => x.id === d);
      return n ? n.label.split('(')[0].trim() : d;
    });
    return mapped.join(', ');
  };

  const handleToggleSameCabType = (checked: boolean) => {
    setSameCabType(checked);
    if (checked && transports.length > 0 && transports[0].pricing.length > 0) {
      const primaryVehicle = transports[0].pricing[0].type;
      const newTransports = [...transports];
      newTransports.forEach(tr => {
        if (tr.pricing.length > 0) {
          tr.pricing[0].type = primaryVehicle;
        }
      });
      setTransports(newTransports);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <h2 className="text-[22px] font-display font-semibold flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 18h6"/><path d="M14 14h6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2"/><circle cx="8" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>
          </div>
          Transports and Activities
        </h2>
        <p className="text-[13px] text-muted-foreground">Please add the transportation services and Activities (if included) details and the selling cost price for each service.</p>
        <p className="text-[13px] text-muted-foreground flex items-center gap-1"><span className="text-amber-500">💡</span> Tip: To speed up the process of adding multiple services, use <b>Next Day</b> or <b>Duplicate</b> actions.</p>
      </div>

      <div className="flex items-center gap-2 p-3 bg-blue-50/50 border border-blue-100 rounded-lg">
        <input 
          type="checkbox" 
          id="sameCab" 
          className="rounded border-gray-300 w-4 h-4 text-primary"
          checked={sameCabType}
          onChange={e => handleToggleSameCabType(e.target.checked)}
        />
        <label htmlFor="sameCab" className="text-sm font-semibold cursor-pointer">
          Same Cab Type for All
        </label>
      </div>

      <AnimatePresence>
        {transports.map((t, index) => (
          <motion.div 
            key={t.id} 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-col xl:flex-row gap-0 border border-border/70 rounded-xl overflow-hidden bg-card shadow-sm group relative"
          >
            {/* Left Side */}
            <div className="flex-1 p-5 space-y-5 bg-card">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <div className="space-y-1.5 md:col-span-1">
                  <Label className="font-bold">Days</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className={`w-full justify-start text-left font-normal ${(showErrors && t.days.length === 0) ? 'border-destructive/60 bg-destructive/5 text-destructive hover:bg-destructive/10' : ''}`}>
                        <span className="truncate">{getDaysLabel(t.days)}</span>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-56 p-0" align="start">
                      <div className="p-2 space-y-1 max-h-60 overflow-y-auto">
                        {availableNights.length === 0 ? (
                          <div className="text-sm text-muted-foreground p-2">Please set Total Nights in Step 1 first.</div>
                        ) : (
                          availableNights.map(night => (
                            <div 
                              key={night.id} 
                              className="flex items-center gap-2 p-2 rounded-md hover:bg-secondary cursor-pointer text-sm"
                              onClick={() => handleToggleDay(index, night.id)}
                            >
                              {t.days.includes(night.id) ? <CheckSquare className="w-4 h-4 text-primary" /> : <Square className="w-4 h-4 text-muted-foreground" />}
                              <span>{night.label}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </PopoverContent>
                  </Popover>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {t.days.map(did => {
                      const n = availableNights.find(x => x.id === did);
                      return n ? <span key={did} className="text-[11px] bg-primary/10 text-primary px-2 py-0.5 rounded border border-primary/20 flex items-center gap-1"><CheckSquare className="w-3 h-3"/> {n.label.split('(')[0].trim()}</span> : null;
                    })}
                  </div>
                </div>

                <div className="space-y-1.5 md:col-span-1">
                  <Label className="font-bold">Service Locations</Label>
                  <Input 
                    list={`locations-${index}`}
                    placeholder="Type to search..." 
                    value={t.serviceLocations} 
                    onChange={e => updateTransport(index, 'serviceLocations', e.target.value)} 
                    className={(showErrors && !t.serviceLocations) ? 'border-destructive/60 bg-destructive/5 placeholder:text-destructive/50' : ''}
                  />
                  <datalist id={`locations-${index}`}>
                    {COMMON_LOCATIONS.map(loc => <option key={loc} value={loc} />)}
                  </datalist>
                  {(showErrors && !t.serviceLocations) && <div className="text-[11px] text-white bg-destructive px-2 py-1 rounded-b-md inline-block mt-[-2px]">Location is required</div>}
                </div>

                <div className="space-y-1.5 md:col-span-1">
                  <Label className="font-bold">Service Type</Label>
                  <Input 
                    list={`services-${index}`}
                    placeholder="Type to search..." 
                    value={t.serviceType} 
                    onChange={e => updateTransport(index, 'serviceType', e.target.value)} 
                    className={(showErrors && !t.serviceType) ? 'border-destructive/60 bg-destructive/5 placeholder:text-destructive/50' : ''}
                  />
                  <datalist id={`services-${index}`}>
                    {COMMON_SERVICES.map(s => <option key={s} value={s} />)}
                  </datalist>
                  {(showErrors && !t.serviceType) && <div className="text-[11px] text-white bg-destructive px-2 py-1 rounded-b-md inline-block mt-[-2px]">Service Type is required</div>}
                </div>

                <div className="grid grid-cols-2 gap-2 md:col-span-1">
                  <div className="space-y-1.5">
                    <Label className="font-bold">Start Time</Label>
                    <Input 
                      type="time" 
                      value={t.startTime} 
                      onChange={e => updateTransport(index, 'startTime', e.target.value)} 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="font-bold">Duration (Mins)</Label>
                    <Input 
                      placeholder="e.g. 60 Mins" 
                      value={t.duration} 
                      onChange={e => updateTransport(index, 'duration', e.target.value)} 
                    />
                  </div>
                </div>

              </div>

              <div className="pt-2">
                <Button variant="outline" size="sm" onClick={() => addPricingRow(index)} className="text-blue-600 bg-blue-50/50 hover:bg-blue-100 border-blue-200">
                  <Plus className="w-4 h-4 mr-1.5" /> Add More
                </Button>
              </div>

            </div>

            {/* Right Side */}
            <div className="xl:w-[500px] shrink-0 border-t xl:border-t-0 xl:border-l border-border/70 bg-secondary/20 p-5 flex flex-col relative">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-bold text-[14px]">Transportation and Prices</h4>
                <div className="flex items-center gap-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 px-2 text-muted-foreground hover:text-foreground">
                        <MessageSquare className="w-4 h-4 mr-1.5"/> Comments
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-72" align="end">
                      <div className="space-y-2">
                        <h4 className="font-medium text-sm">Internal/Customer Comments</h4>
                        <Input 
                          placeholder="e.g. Tolls extra, VIP entry..." 
                          value={t.comments}
                          onChange={e => updateTransport(index, 'comments', e.target.value)}
                        />
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="flex-1 overflow-x-auto">
                <table className="w-full text-sm min-w-[350px]">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground text-[12px]">
                      <th className="text-left font-medium pb-2 w-[40%]">Type</th>
                      <th className="text-center font-medium pb-2 w-[20%]">Qty.</th>
                      <th className="text-center font-medium pb-2 w-[20%]">Rate <span className="text-[10px]">N/A</span></th>
                      <th className="text-right font-medium pb-2 w-[20%]">Given</th>
                      <th className="w-8"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {t.pricing.map((p, pIdx) => (
                      <tr key={p.id}>
                        <td className="py-2 pr-2">
                          <Input 
                            list={`vehicles-${index}-${pIdx}`}
                            placeholder="Type to search..." 
                            value={p.type}
                            onChange={e => updatePricing(index, pIdx, 'type', e.target.value)}
                            className={`h-9 ${(showErrors && !p.type) ? 'border-destructive' : ''}`}
                          />
                          <datalist id={`vehicles-${index}-${pIdx}`}>
                            {COMMON_VEHICLES.map(v => <option key={v} value={v} />)}
                          </datalist>
                        </td>
                        <td className="py-2 px-1">
                          <Input 
                            type="number" 
                            min={1}
                            className="h-9 text-center" 
                            value={p.qty}
                            onChange={e => updatePricing(index, pIdx, 'qty', parseInt(e.target.value)||1)}
                          />
                        </td>
                        <td className="py-2 px-1 text-center text-muted-foreground text-[12px]">
                          INR {p.rate === null ? 'N/A' : p.rate.toLocaleString()}
                        </td>
                        <td className="py-2 pl-2">
                          <Input 
                            type="number" 
                            className="h-9 text-right" 
                            value={p.given || ''}
                            onChange={e => updatePricing(index, pIdx, 'given', parseInt(e.target.value)||0)}
                          />
                        </td>
                        <td className="py-2 text-right">
                          {t.pricing.length > 1 && (
                            <button onClick={() => removePricingRow(index, pIdx)} className="text-muted-foreground hover:text-destructive p-1">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pt-4 mt-auto flex flex-wrap gap-2 justify-end">
                <Button variant="outline" size="sm" className="text-blue-600 bg-blue-50/50 hover:bg-blue-100 hover:text-blue-700 border-blue-200" onClick={() => handleNextDay(index)}>
                  <Plus className="w-4 h-4 mr-1.5"/> Next Day
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleDuplicate(index)}>
                  <Copy className="w-3.5 h-3.5 mr-1.5"/> Duplicate
                </Button>
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive" onClick={() => setTransports(transports.filter((_, i) => i !== index))}>
                  Remove
                </Button>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      <div className="pt-2">
        <Button onClick={handleAddTransport} className="bg-blue-600 hover:bg-blue-700 text-white w-[140px]">
          <Plus className="w-4 h-4 mr-2" /> Add Services
        </Button>
      </div>

      <div className="border-t border-border/50 pt-8 space-y-4">
        <h3 className="text-[16px] font-bold">Any extra or sightseeing in transportation</h3>
        <p className="text-[13px] text-muted-foreground">Add any extra services like any side destination trip that is provided only per customer request</p>

        <div className="space-y-2">
          <div className="grid grid-cols-12 gap-3 text-[12px] font-bold text-foreground">
            <div className="col-span-3">Service</div>
            <div className="col-span-3">Total Price (INR)</div>
            <div className="col-span-3">Day</div>
            <div className="col-span-3">Comments</div>
          </div>
          <AnimatePresence>
            {extraTransports.map((inc, i) => (
              <motion.div key={inc.id} initial={{opacity:0, y:5}} animate={{opacity:1, y:0}} exit={{opacity:0}} className="grid grid-cols-12 gap-3 items-start relative group">
                <div className="col-span-3">
                  <Input 
                    placeholder="Select or add a service..." 
                    value={inc.service} 
                    onChange={e => { const arr=[...extraTransports]; arr[i].service=e.target.value; setExtraTransports(arr); }} 
                    className={(showErrors && !inc.service) ? 'border-destructive' : ''}
                  />
                </div>
                <div className="col-span-3">
                  <Input 
                    type="number" 
                    placeholder="e.g. 3000" 
                    value={inc.totalPrice||''} 
                    onChange={e => { const arr=[...extraTransports]; arr[i].totalPrice=parseInt(e.target.value)||0; setExtraTransports(arr); }} 
                  />
                </div>
                <div className="col-span-3">
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={inc.day} onChange={e => { const arr=[...extraTransports]; arr[i].day=e.target.value; setExtraTransports(arr); }}>
                    <option value="" disabled>Select a date...</option>
                    {availableNights.map(n => <option key={n.id} value={n.id}>{n.label.split('(')[0].trim()}</option>)}
                  </select>
                </div>
                <div className="col-span-3 flex items-center gap-2">
                  <Input placeholder="Any comments regarding service" value={inc.comments} onChange={e => { const arr=[...extraTransports]; arr[i].comments=e.target.value; setExtraTransports(arr); }} />
                  <button onClick={() => setExtraTransports(extraTransports.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition p-2"><Trash2 className="w-4 h-4"/></button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <Button variant="outline" className="text-blue-600 bg-blue-50/50 hover:bg-blue-100 border-blue-200" onClick={() => setExtraTransports([...extraTransports, { id: Math.random().toString(), service: '', day: '', totalPrice: 0, comments: '' }])}>
          <Plus className="w-4 h-4 mr-2"/> Add Service
        </Button>
      </div>

    </div>
  );
}
