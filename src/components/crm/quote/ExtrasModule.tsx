"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ExtraService } from "@/lib/crm-data";
import { Plus, X, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  extras: ExtraService[];
  setExtras: (extras: ExtraService[]) => void;
  availableNights: { id: string; label: string; dateStr: string }[];
  showErrors?: boolean;
}

const COMMON_SERVICES = [
  "VIP Darshan", "Off road dinner", "Side trekking", "Candle light dinner", 
  "River rafting", "Cultural show", "Bonfire", "Photographer", 
  "Birthday surprise", "Decoration", "Adventure activity", 
  "Temple special entry", "Safari", "Cruise dinner", "Guide"
];

export function ExtrasModule({ extras, setExtras, availableNights, showErrors = false }: Props) {

  const addExtra = () => {
    const newExtra: ExtraService = {
      id: Math.random().toString(),
      serviceName: "",
      totalPrice: 0,
      dateId: availableNights.length > 0 ? availableNights[0].id : "",
      comments: ""
    };
    setExtras([...extras, newExtra]);
  };

  const updateExtra = (index: number, field: keyof ExtraService, value: any) => {
    const updated = [...extras];
    updated[index] = { ...updated[index], [field]: value };
    setExtras(updated);
  };

  const removeExtra = (index: number) => {
    setExtras(extras.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0 mt-1 shadow-sm">
          <Star className="w-5 h-5 fill-white" />
        </div>
        <div className="space-y-1">
          <h2 className="text-[20px] font-display font-semibold text-foreground">Any other special service for this trip</h2>
          <p className="text-[13px] text-muted-foreground">Add any extra services like off road dinner, side trekking etc that are associated with overall trip package</p>
        </div>
      </div>

      {/* Service Rows */}
      {extras.length > 0 && (
        <div className="space-y-3">
          {/* Column Headers */}
          <div className="flex gap-4 px-2 hidden md:flex">
            <div className="w-[30%] text-[13px] font-bold text-foreground">Service</div>
            <div className="w-[20%] text-[13px] font-bold text-foreground">Total Price <span className="text-[10px] text-muted-foreground font-normal">(INR)</span></div>
            <div className="w-[20%] text-[13px] font-bold text-foreground">Date</div>
            <div className="w-[30%] text-[13px] font-bold text-foreground">Comments</div>
            <div className="w-8"></div>
          </div>

          <AnimatePresence>
            {extras.map((ex, index) => (
              <motion.div 
                key={ex.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                className="flex flex-col md:flex-row gap-4 items-start md:items-center bg-card md:bg-transparent border md:border-none border-border/50 p-4 md:p-0 rounded-lg md:rounded-none"
              >
                {/* Mobile Labels */}
                <div className="w-full space-y-1.5 md:w-[30%] md:space-y-0 relative">
                  <Label className="md:hidden text-[12px] font-bold">Service</Label>
                  <Input 
                    list="extra-services" 
                    placeholder="Select or add a service..." 
                    value={ex.serviceName} 
                    onChange={e => updateExtra(index, 'serviceName', e.target.value)}
                    className={`h-10 bg-background ${showErrors && !ex.serviceName ? 'border-destructive' : ''}`}
                  />
                </div>

                <div className="w-full space-y-1.5 md:w-[20%] md:space-y-0">
                  <Label className="md:hidden text-[12px] font-bold">Total Price (INR)</Label>
                  <Input 
                    type="number" 
                    placeholder="e.g. 3000" 
                    value={ex.totalPrice || ''} 
                    onChange={e => updateExtra(index, 'totalPrice', parseInt(e.target.value)||0)}
                    className={`h-10 bg-background ${showErrors && !ex.totalPrice ? 'border-destructive' : ''}`}
                  />
                </div>

                <div className="w-full space-y-1.5 md:w-[20%] md:space-y-0">
                  <Label className="md:hidden text-[12px] font-bold">Date</Label>
                  <Select value={ex.dateId} onValueChange={v => updateExtra(index, 'dateId', v)}>
                    <SelectTrigger className={`h-10 bg-background ${showErrors && !ex.dateId ? 'border-destructive' : ''}`}>
                      <SelectValue placeholder="Select a date..." />
                    </SelectTrigger>
                    <SelectContent>
                      {availableNights.map(night => (
                        <SelectItem key={night.id} value={night.id}>{night.label}</SelectItem>
                      ))}
                      {availableNights.length === 0 && (
                        <SelectItem value="none" disabled>Select dates in Step 1 first</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="w-full space-y-1.5 md:w-[30%] md:space-y-0">
                  <Label className="md:hidden text-[12px] font-bold">Comments</Label>
                  <Input 
                    placeholder="Any comments regarding service" 
                    value={ex.comments} 
                    onChange={e => updateExtra(index, 'comments', e.target.value)}
                    className="h-10 bg-background"
                  />
                </div>

                <div className="w-full md:w-8 flex justify-end md:justify-center mt-2 md:mt-0">
                  <Button variant="ghost" size="icon" onClick={() => removeExtra(index)} className="text-muted-foreground hover:text-destructive w-8 h-8 rounded-full hover:bg-destructive/10">
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add Button */}
      <div className="pt-2">
        <Button variant="outline" onClick={addExtra} className="text-blue-600 border-border bg-card shadow-sm hover:bg-blue-50 hover:text-blue-700 h-10 px-4 rounded-md font-medium text-[13px]">
          <Plus className="w-4 h-4 mr-2" /> Add Service
        </Button>
      </div>

      <datalist id="extra-services">
        {COMMON_SERVICES.map(s => <option key={s} value={s} />)}
      </datalist>

    </div>
  );
}
