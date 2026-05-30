// Centralized mock data for the CRM frontend.
// Uses ONLY terminology from the Experience My India spec.

export type LeadStatus =
  | "NEW"
  | "ATTEMPTED"
  | "CONNECTED"
  | "DETAILS SENT"
  | "FOLLOW UP"
  | "NEGOTIATING"
  | "CONFIRMED"
  | "LOST";

export type LeadSource =
  | "Ayodhya CRM"
  | "Varanasi CRM"
  | "Vrindavan CRM"
  | "Instagram CRM"
  | "WhatsApp CRM"
  | "Walk-in"
  | "Reference";

export type EmployeeStatus = "Available" | "Busy" | "Break";

export interface StoredFile {
  id: string;
  name: string;
  url: string;
  tags: string[];
  uploadedAt: string;
}

export type Objection =
  | "Price too high"
  | "Not decided"
  | "Comparing operators"
  | "Budget issue"
  | "Family approval"
  | "Safety concern"
  | "No response"
  | "Dates not fixed";

export type LostReason =
  | "Price issue"
  | "No response"
  | "Chose another operator"
  | "Trip cancelled";

export interface ActivityEvent {
  time: string; // HH:MM
  label: string;
  by?: string;
  isMilestone?: boolean;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string;
  source: LeadSource;
  assignee: string;
  assignedBy?: string;
  status: LeadStatus;
  createdAt: string;
  destination?: string;
  travelDates?: string;
  budget?: string;
  travellers?: number;
  vehicle?: string;
  hotel?: string;
  specialRequests?: string;
  attempts: number;
  slaMinutesLeft: number; // negative = overdue
  atRisk?: string; // reason
  nextFollowUp?: string;
  objection?: Objection;
  lostReason?: LostReason;
  timeline: ActivityEvent[];
  fullIsoDate: string; // ISO string for filtering
  quotes?: Quote[];
}

export interface HotelNightPricing {
  date: string;
  roomPrice: number;
  awebPrice: number;
  cwebPrice: number;
  cnbPrice: number;
}

export interface HotelSpecialInclusion {
  id: string;
  service: string;
  hotelId: string;
  night: string;
  totalPrice: number;
  comments: string;
}

export interface HotelService {
  id: string;
  stayNights: string[];
  name: string;
  city: string;
  stars: string;
  mealPlan: string;
  roomType: string;
  occupancy: {
    paxPerRoom: number;
    noOfRooms: number;
    aweb: number;
    cweb: number;
    cnb: number;
  };
  pricingDetails: HotelNightPricing[];
  pricing?: { totalPrice: number; markup?: number };
}

export interface TransportPricing {
  id: string;
  type: string;
  qty: number;
  rate: number | null; // null represents N/A
  given: number; // final selling price
  totalPrice?: number;
  markup?: number;
}

export interface TransportService {
  id: string;
  days: string[]; // array of availableNight IDs
  serviceLocations: string;
  serviceType: string;
  startTime: string;
  duration: string;
  pricing: TransportPricing[];
  comments: string;
}

export interface ExtraTransportService {
  id: string;
  service: string;
  totalPrice: number;
  day: string;
  comments: string;
}

export type FlightTripType = "Round Trip" | "One Way" | "Multi City";

export interface FlightHop {
  id: string;
  departureAirport: string;
  departureTerminal: string;
  departureTime: string; // date + time
  arrivalAirport: string;
  arrivalTerminal: string;
  arrivalTime: string; // date + time
  flightNumber: string;
  airline?: string;
}

export interface FlightSegment {
  id: string;
  title: string; // e.g. Onward, Return, Sector 1
  hops: FlightHop[];
}

export interface FlightService {
  id: string;
  tripType: FlightTripType;
  segments: FlightSegment[];
  travelClass: string;
  options: string;
  travellers: { adults: number; children: number; infants: number };
  costPrice: number;
  sellingPrice: number;
  comments: string;
  pricing?: { totalPrice: number; markup?: number };
}

export interface ExtraService {
  id: string;
  serviceName: string;
  totalPrice: number;
  dateId: string;
  comments: string;
  pricing?: { totalPrice: number; markup?: number };
}

export interface DayItinerary {
  id: string;
  dayNumber: number;
  date: string;
  weekday: string;
  title: string;
  description: string;
}

export interface Quote {
  id: string;
  createdAt: string;
  status: "Draft" | "Sent" | "Confirmed" | "Lost";
  
  // Step 1
  customerDetails: {
    name: string; phone: string; whatsapp: string; email: string;
    altPhone: string; city: string; state: string;
  };
  tripDetails: {
    destination: string; multipleDestinations: boolean;
    startDate: string; endDate: string; totalNights: number; totalDays: number; flexibleDates: boolean;
  };
  travellers: { adults: number; children: number; infants: number; childAges: string[] };
  preferences: {
    tripType: string; budgetType: string; hotelPreference: string;
    mealPreference: string; transportPreference: string; specialRequirements: string;
  };
  
  // Step 2
  services: {
    hotels: HotelService[];
    hotelInclusions: HotelSpecialInclusion[];
    transports: TransportService[];
    extraTransports: ExtraTransportService[];
    flights: FlightService[];
    extras: ExtraService[];
  };
  pricing: {
    strategy: "Overall" | "Per Person" | "Per Couple" | "Group Pricing" | "Custom";
    currency: string;
    foc: number;
    markupType: "Percentage" | "Fixed Amount";
    markupValue: number;
    taxAppliedOn: "Cost Only" | "Markup Only" | "Cost + Markup";
    gstEnabled: boolean;
    gstPercent: number;
    rounding: "No rounding" | "Round 1" | "Round 10" | "Round 100" | "Round 1000";
    totals: {
      hotel: number;
      transport: number;
      flight: number;
      extra: number;
      costPrice: number;
      markupAmount: number;
      gst: number;
      sellingPrice: number;
    };
    internalComments: string;
    sellingPriceComments: string;
    customerRemarks: string;
  };

  // Step 3
  itinerary: {
    inclusions: string[];
    exclusions: string[];
    days: DayItinerary[];
    importantNotes: string;
    terms: string;
  };
  
  // Template Tags for AI Picker
  templateTags?: {
    tripType: string;
    destinationMood: string;
    visualTone: string;
    stateCountry: string;
  };

  editableItinerary?: {
    theme: "Luxury Dark" | "Romantic Honeymoon" | "Spiritual Heritage" | "Family Warm" | "Modern Minimal";
    blocks: {
      id: string;
      type: "HeroBanner" | "Overview" | "Pricing" | "DayTimeline" | "Hotels" | "Footer";
      isVisible: boolean;
      order: number;
      data?: any;
    }[];
    customNotes: string;
    version: number;
    templateKey?: string;
    fontKey?: string;
  };
}

export interface Employee {
  id: string;
  name: string;
  initials: string;
  role: "Sales Executive" | "Team Leader" | "Admin / Owner";
  status: EmployeeStatus;
  activeLeads: number; // max 5
  callsDone: number;
  detailsSent: number;
  converted: number;
  lost: number;
  overdue: number;
  conversionRate: number; // %
}

export const STATUS_ORDER: LeadStatus[] = [
  "NEW",
  "ATTEMPTED",
  "CONNECTED",
  "DETAILS SENT",
  "FOLLOW UP",
  "NEGOTIATING",
  "CONFIRMED",
  "LOST",
];

export const STATUS_TOKEN: Record<LeadStatus, string> = {
  NEW: "status-new",
  ATTEMPTED: "status-attempted",
  CONNECTED: "status-connected",
  "DETAILS SENT": "status-details",
  "FOLLOW UP": "status-followup",
  NEGOTIATING: "status-negotiating",
  CONFIRMED: "status-confirmed",
  LOST: "status-lost",
};

export const employees: Employee[] = [
  { id: "E00", name: "Master Admin", initials: "MA", role: "Admin / Owner", status: "Available", activeLeads: 0, callsDone: 0, detailsSent: 0, converted: 0, lost: 0, overdue: 0, conversionRate: 0 },
  { id: "E01", name: "Rahul Sharma", initials: "RS", role: "Sales Executive", status: "Busy", activeLeads: 4, callsDone: 28, detailsSent: 19, converted: 6, lost: 3, overdue: 1, conversionRate: 21.4 },
  { id: "E02", name: "Aman Gupta", initials: "AG", role: "Sales Executive", status: "Available", activeLeads: 3, callsDone: 22, detailsSent: 15, converted: 5, lost: 2, overdue: 0, conversionRate: 22.7 },
  { id: "E03", name: "Priya Mehta", initials: "PM", role: "Sales Executive", status: "Busy", activeLeads: 5, callsDone: 31, detailsSent: 24, converted: 8, lost: 4, overdue: 2, conversionRate: 25.8 },
  { id: "E04", name: "Vikram Singh", initials: "VS", role: "Team Leader", status: "Available", activeLeads: 2, callsDone: 18, detailsSent: 12, converted: 4, lost: 1, overdue: 0, conversionRate: 22.2 },
  { id: "E05", name: "Neha Kapoor", initials: "NK", role: "Sales Executive", status: "Break", activeLeads: 3, callsDone: 14, detailsSent: 10, converted: 3, lost: 2, overdue: 1, conversionRate: 21.4 },
  { id: "E06", name: "Arjun Rao", initials: "AR", role: "Sales Executive", status: "Available", activeLeads: 1, callsDone: 9, detailsSent: 6, converted: 2, lost: 1, overdue: 0, conversionRate: 22.2 },
];

export const leads: Lead[] = [
  {
    id: "EMI-10421", name: "Rahul Sharma", phone: "+91 98102 33445", email: "rahul.s@gmail.com",
    source: "Ayodhya CRM", assignee: "Rahul Sharma", status: "NEW",
    createdAt: "10:02 AM", attempts: 0, slaMinutesLeft: 10,
    fullIsoDate: new Date().toISOString(),
    timeline: [
      { time: "10:00", label: "Lead Created from Ayodhya CRM" },
      { time: "10:02", label: "Assigned to Rahul Sharma", by: "Auto" },
    ],
  },
  {
    id: "EMI-10420", name: "Aman Gupta", phone: "+91 99887 22110",
    source: "Varanasi CRM", assignee: "Aman Gupta", status: "ATTEMPTED",
    createdAt: "09:48 AM", attempts: 1, slaMinutesLeft: 120,
    fullIsoDate: new Date().toISOString(),
    timeline: [
      { time: "09:48", label: "Lead Created from Varanasi CRM" },
      { time: "09:50", label: "Assigned to Aman Gupta" },
      { time: "09:55", label: "Call Not Picked", by: "Aman" },
    ],
  },
];

export const sources: { name: LeadSource; endpoint: string; interval: string; lastSync: string; lead24h: number; status: "Connected" | "Syncing" }[] = [
  { name: "Ayodhya CRM", endpoint: "https://ayodhya.experiencemyindia.com/api/leads", interval: "60s", lastSync: "12s ago", lead24h: 42, status: "Connected" },
  { name: "Varanasi CRM", endpoint: "https://varanasi.experiencemyindia.com/api/leads", interval: "60s", lastSync: "28s ago", lead24h: 31, status: "Connected" },
  { name: "Vrindavan CRM", endpoint: "https://vrindavan.experiencemyindia.com/api/leads", interval: "120s", lastSync: "1m ago", lead24h: 18, status: "Connected" },
  { name: "Instagram CRM", endpoint: "https://meta.api/instagram/leads", interval: "60s", lastSync: "44s ago", lead24h: 27, status: "Syncing" },
  { name: "WhatsApp CRM", endpoint: "https://wa.api/business/leads", interval: "60s", lastSync: "9s ago", lead24h: 23, status: "Connected" },
];

export const objectionScripts: Record<Objection, string> = {
  "Price too high": "Acknowledge budget. Highlight inclusions: hotel category, vehicle, guide, breakfast. Offer single optional upgrade rather than discount.",
  "Not decided": "Send curated 3-day vs 5-day comparison. Schedule follow-up in 24h. Avoid pressure language.",
  "Comparing operators": "Send our differentiators sheet: licensed guides, 24×7 support, verified hotels. Offer price-match check.",
  "Budget issue": "Suggest alternate dates / mid-week pricing. Offer 3-star option preserving experience.",
  "Family approval": "Send family-friendly itinerary PDF. Schedule call with decision-maker. Follow up in 24h.",
  "Safety concern": "Share safety SOP, female-friendly testimonials, on-ground contact. Offer call with past customer.",
  "No response": "Send WhatsApp nudge with itinerary teaser. Retry in 2h, then 24h, then mark cold.",
  "Dates not fixed": "Send flexi-date quote. Lock seasonal pricing for 7 days. Schedule follow-up in 48h.",
};

export const followUpRules: { situation: string; next: string }[] = [
  { situation: "Call not picked", next: "+2 Hours" },
  { situation: "Details sent", next: "+30 to 60 mins" },
  { situation: "Warm lead", next: "+12 Hours" },
  { situation: "Price objection", next: "+24 Hours" },
  { situation: "Cold lead", next: "+7 Days" },
];

export interface MessageTemplate {
  id: string;
  title: string;
  content: string;
  category: "WhatsApp" | "SMS" | "Email" | "General";
  lastUsed?: string;
  usageCount: number;
  tags: string[];
  fileUrl?: string;
  fileName?: string;
}

export const initialMessageTemplates: MessageTemplate[] = [
  {
    id: "T1",
    title: "First Message to a New Lead",
    content: "Hi @clientName, Thank you for your interest in Experience My India. I'll be happy to share more details about our @source packages. When would be a good time to connect?",
    category: "WhatsApp",
    usageCount: 12,
    tags: ["New Lead", "Introduction"],
  },
  {
    id: "T2",
    title: "Follow Up - Book Viewing",
    content: "Hi @clientName, I wanted to follow up and check if you had any questions about the @source itinerary I shared yesterday. We have a few slots open for next week.",
    category: "WhatsApp",
    usageCount: 5,
    tags: ["Follow-up"],
  },
  {
    id: "T3",
    title: "Meeting Reminder - Today",
    content: "Good morning @clientName! Looking forward to our call at 2 PM today to discuss your @source travel plans. See you soon!",
    category: "SMS",
    usageCount: 8,
    tags: ["Reminder"],
  },
  {
    id: "T4",
    title: "Latest Promotions",
    content: "Hi @clientName! Hope you're having a great week. I'm excited to share that we have a special 15% discount on group bookings for @source for the next 48 hours.",
    category: "General",
    usageCount: 20,
    tags: ["Promotion", "High Budget"],
  }
];

export const reports = [
  "Daily lead summary",
  "Employee performance",
  "Conversion rate",
  "Lost lead analysis",
  "Lead aging report",
  "Missed follow-up report",
  "Source-wise conversion report",
  "Objection frequency report",
];

export const initialStoredFiles: StoredFile[] = [
  { id: "F1", name: "Ayodhya_Itinerary_5D.pdf", url: "https://example.com/ayodhya-5d.pdf", tags: ["Ayodhya", "Family", "5 Days"], uploadedAt: "2024-05-01" },
  { id: "F2", name: "Varanasi_Ghat_Tour.pdf", url: "https://example.com/varanasi.pdf", tags: ["Varanasi", "High Budget"], uploadedAt: "2024-05-02" },
];

export interface OfficeDetail {
  name: string;
  address: string;
  phone: string;
}

export const getRegionalOffices = (destination: string): OfficeDetail[] => {
  const dest = (destination || "").toLowerCase();
  const headOffice = { name: "Delhi Head Office", address: "123 Connaught Place, New Delhi 110001", phone: "+91 98765 43210" };
  
  if (dest.includes("mathura") || dest.includes("vrindavan")) {
    return [
      headOffice,
      { name: "Mathura Office", address: "45 Krishna Nagar, Mathura", phone: "+91 91234 56789" },
      { name: "Vrindavan Support Office", address: "12 Iskcon Temple Road, Vrindavan", phone: "+91 91234 56790" }
    ];
  } else if (dest.includes("ayodhya") || dest.includes("varanasi")) {
    return [
      headOffice,
      { name: "Ayodhya Office", address: "Ram Path, Ayodhya", phone: "+91 92345 67890" },
      { name: "Varanasi Office", address: "Dashashwamedh Ghat Road, Varanasi", phone: "+91 92345 67891" }
    ];
  }
  return [headOffice];
};
