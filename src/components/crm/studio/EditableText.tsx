"use client";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";

interface Props {
  value: string;
  onChange: (val: string) => void;
  className?: string;
  multiline?: boolean;
  readOnly?: boolean;
}

export function EditableText({ value, onChange, className, multiline, readOnly }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [localVal, setLocalVal] = useState(value);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  useEffect(() => setLocalVal(value), [value]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  const handleBlur = () => {
    setIsEditing(false);
    if (localVal !== value) onChange(localVal);
  };

  if (readOnly) {
    return <span className={className}>{value}</span>;
  }

  if (isEditing) {
    if (multiline) {
      return <textarea 
        ref={inputRef as any} 
        value={localVal} 
        onChange={e => setLocalVal(e.target.value)} 
        onBlur={handleBlur} 
        className={cn("w-full bg-white/90 border border-primary/50 outline-none rounded p-1 text-inherit font-inherit text-black shadow-sm", className)} 
        rows={3} 
      />;
    }
    return <input 
      ref={inputRef as any} 
      value={localVal} 
      onChange={e => setLocalVal(e.target.value)} 
      onBlur={handleBlur} 
      className={cn("w-full bg-white/90 border border-primary/50 outline-none rounded p-1 text-inherit font-inherit text-black shadow-sm", className)} 
      onKeyDown={e => e.key === 'Enter' && handleBlur()} 
    />;
  }

  return (
    <div 
      onClick={() => setIsEditing(true)} 
      className={cn("cursor-text hover:outline hover:outline-2 hover:outline-primary/50 hover:bg-black/5 rounded px-1 -mx-1 transition-colors min-h-[1em] relative group", className)}
    >
      <span className="absolute -top-3 -right-2 bg-primary text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10 font-sans tracking-widest uppercase shadow-md">Edit</span>
      {value || "Click to edit"}
    </div>
  );
}
