"use client";

import React, { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface CmsLookupInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  collectionName: string;
  value: string;
  onChange: (value: string) => void;
  extractName?: (data: any) => string;
}

// Global cache for CMS data across multiple instances of the same component
export function CmsLookupInput({
  collectionName,
  value,
  onChange,
  className,
  extractName,
  ...props
}: CmsLookupInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Fetch CMS records
  const { data: records = [], isLoading } = useQuery({
    queryKey: ["cms-records", collectionName],
    queryFn: async () => {
      const res = await fetch(`/api/cms/records?collection=${collectionName}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const json = await res.json();
      return json.data || [];
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Extract a readable name from a flexible JSON payload
  const getName = (record: any): string => {
    if (extractName) return extractName(record.data);
    
    // Check common name fields in order of precedence
    const d = record.data;
    if (!d) return "";
    return d.name || d.title || d.hotelName || d.serviceName || d.providerName || d.vehicleType || "Unnamed Record";
  };

  // Filter options based on input value
  const options = records.map(r => getName(r)).filter(Boolean) as string[];
  // Ensure uniqueness
  const uniqueOptions = Array.from(new Set(options));
  
  const filteredOptions = uniqueOptions.filter((opt) =>
    opt.toLowerCase().includes(value.toLowerCase())
  );

  // Handle outside clicks to close the dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <div className="relative">
        <Input
          {...props}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => {
            setIsFocused(true);
            setIsOpen(true);
          }}
          onBlur={() => {
            setIsFocused(false);
            // Delay closing slightly to allow click event on option to fire
            setTimeout(() => setIsOpen(false), 200);
          }}
          className={cn("w-full pr-8", className)}
          autoComplete="off"
        />
        {isLoading && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
          </div>
        )}
      </div>

      {/* Autocomplete Dropdown */}
      {isOpen && filteredOptions.length > 0 && (
        <div className="absolute top-full left-0 mt-1 w-full max-h-60 overflow-y-auto bg-card border border-border rounded-md shadow-lg z-50">
          <ul className="py-1">
            {filteredOptions.map((opt, idx) => (
              <li
                key={idx}
                className="px-3 py-2 text-[13px] hover:bg-secondary cursor-pointer transition-colors"
                onMouseDown={(e) => {
                  e.preventDefault(); // Prevent input blur
                  onChange(opt);
                  setIsOpen(false);
                }}
              >
                {/* Highlight matching part */}
                {opt.toLowerCase().includes(value.toLowerCase()) && value ? (
                  <>
                    {opt.substring(0, opt.toLowerCase().indexOf(value.toLowerCase()))}
                    <span className="font-bold text-primary">
                      {opt.substring(
                        opt.toLowerCase().indexOf(value.toLowerCase()),
                        opt.toLowerCase().indexOf(value.toLowerCase()) + value.length
                      )}
                    </span>
                    {opt.substring(opt.toLowerCase().indexOf(value.toLowerCase()) + value.length)}
                  </>
                ) : (
                  opt
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
