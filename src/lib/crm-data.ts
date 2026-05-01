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

export type EmployeeStatus = "Available" | "Busy" | "On Call" | "Break";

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
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string;
  source: LeadSource;
  assignee: string;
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
  { id: "E01", name: "Rahul Sharma", initials: "RS", role: "Sales Executive", status: "On Call", activeLeads: 4, callsDone: 28, detailsSent: 19, converted: 6, lost: 3, overdue: 1, conversionRate: 21.4 },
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
    createdAt: "10:02 AM", attempts: 0, slaMinutesLeft: -3, atRisk: "Untouched > 10 min",
    destination: "Ayodhya", travelDates: "12 – 15 Dec", budget: "₹ 45,000", travellers: 4,
    timeline: [
      { time: "10:00", label: "Lead Created from Ayodhya CRM" },
      { time: "10:02", label: "Assigned to Rahul Sharma", by: "Auto" },
    ],
  },
  {
    id: "EMI-10420", name: "Aman Gupta", phone: "+91 99887 22110",
    source: "Varanasi CRM", assignee: "Aman Gupta", status: "ATTEMPTED",
    createdAt: "09:48 AM", attempts: 2, slaMinutesLeft: 117,
    destination: "Varanasi", travelDates: "20 – 23 Dec", budget: "₹ 30,000", travellers: 2,
    timeline: [
      { time: "09:48", label: "Lead Created from Varanasi CRM" },
      { time: "09:50", label: "Assigned to Aman Gupta" },
      { time: "09:55", label: "Call Not Picked", by: "Aman" },
      { time: "10:10", label: "Call Not Picked — Retry scheduled +2h", by: "Aman" },
    ],
  },
  {
    id: "EMI-10419", name: "Priya Verma", phone: "+91 98765 44332", email: "priya.v@outlook.com",
    source: "Instagram CRM", assignee: "Priya Mehta", status: "CONNECTED",
    createdAt: "09:30 AM", attempts: 1, slaMinutesLeft: 14,
    destination: "Vrindavan", travelDates: "5 – 7 Jan", budget: "₹ 22,000", travellers: 3,
    vehicle: "Innova", hotel: "3-star",
    timeline: [
      { time: "09:30", label: "Lead Created from Instagram CRM" },
      { time: "09:32", label: "Assigned to Priya Mehta" },
      { time: "09:40", label: "Call Attempted", by: "Priya" },
      { time: "10:00", label: "Connected — Note: interested, asked for itinerary", by: "Priya" },
    ],
  },
  {
    id: "EMI-10418", name: "Karan Malhotra", phone: "+91 90909 12121",
    source: "WhatsApp CRM", assignee: "Vikram Singh", status: "DETAILS SENT",
    createdAt: "Yesterday", attempts: 1, slaMinutesLeft: 22,
    destination: "Ayodhya + Varanasi", travelDates: "1 – 5 Feb", budget: "₹ 80,000", travellers: 6,
    vehicle: "Tempo Traveller", hotel: "4-star", specialRequests: "Vegetarian meals only",
    timeline: [
      { time: "Y 16:00", label: "Lead Created" },
      { time: "Y 16:05", label: "Assigned to Vikram Singh" },
      { time: "Y 16:20", label: "Connected", by: "Vikram" },
      { time: "Y 16:45", label: "Details Sent — WhatsApp + PDF", by: "Vikram" },
    ],
  },
  {
    id: "EMI-10417", name: "Sanya Iyer", phone: "+91 88776 55443",
    source: "Vrindavan CRM", assignee: "Neha Kapoor", status: "FOLLOW UP",
    createdAt: "Yesterday", attempts: 2, slaMinutesLeft: -45, atRisk: "Follow-up missed > 90 min",
    destination: "Vrindavan", travelDates: "Open", budget: "₹ 18,000", travellers: 2,
    nextFollowUp: "Today 02:00 PM",
    timeline: [
      { time: "Y 11:00", label: "Lead Created from Vrindavan CRM" },
      { time: "Y 11:05", label: "Assigned to Neha Kapoor" },
      { time: "Y 11:30", label: "Connected", by: "Neha" },
      { time: "Y 12:00", label: "Details Sent", by: "Neha" },
      { time: "Y 14:00", label: "Follow-up scheduled +12h" },
    ],
  },
  {
    id: "EMI-10416", name: "Devansh Khanna", phone: "+91 99001 88776",
    source: "Ayodhya CRM", assignee: "Rahul Sharma", status: "NEGOTIATING",
    createdAt: "2 days ago", attempts: 3, slaMinutesLeft: 240,
    destination: "Ayodhya", travelDates: "10 – 13 Dec", budget: "₹ 60,000", travellers: 5,
    objection: "Comparing operators",
    timeline: [
      { time: "D-2 10:00", label: "Lead Created" },
      { time: "D-2 11:00", label: "Connected", by: "Rahul" },
      { time: "D-2 12:00", label: "Details Sent", by: "Rahul" },
      { time: "D-1 10:00", label: "Follow-up — objection: Comparing operators", by: "Rahul" },
    ],
  },
  {
    id: "EMI-10415", name: "Meera Joshi", phone: "+91 90011 22334", email: "meera.j@gmail.com",
    source: "Reference", assignee: "Aman Gupta", status: "CONFIRMED",
    createdAt: "3 days ago", attempts: 2, slaMinutesLeft: 0,
    destination: "Varanasi + Ayodhya", travelDates: "18 – 22 Dec", budget: "₹ 95,000", travellers: 4,
    vehicle: "Innova Crysta", hotel: "4-star",
    timeline: [
      { time: "D-3 09:00", label: "Lead Created" },
      { time: "D-3 11:00", label: "Connected", by: "Aman" },
      { time: "D-2 10:00", label: "Details Sent", by: "Aman" },
      { time: "D-1 15:00", label: "Negotiating — Budget issue resolved", by: "Aman" },
      { time: "Today 10:30", label: "Confirmed — booking placed", by: "Aman" },
    ],
  },
  {
    id: "EMI-10414", name: "Rohit Bansal", phone: "+91 91234 55667",
    source: "Instagram CRM", assignee: "Priya Mehta", status: "LOST",
    createdAt: "4 days ago", attempts: 4, slaMinutesLeft: 0,
    destination: "Vrindavan", travelDates: "—", budget: "₹ 15,000", travellers: 2,
    lostReason: "Chose another operator",
    timeline: [
      { time: "D-4", label: "Lead Created" },
      { time: "D-3", label: "Connected", by: "Priya" },
      { time: "D-2", label: "Details Sent", by: "Priya" },
      { time: "D-1", label: "Lost — Chose another operator", by: "Priya" },
    ],
  },
];

export const liveActivity: { time: string; text: string }[] = [
  { time: "just now", text: "Rahul called customer — EMI-10421" },
  { time: "1m ago", text: "Aman sent details — EMI-10420" },
  { time: "3m ago", text: "Priya marked Connected — EMI-10419" },
  { time: "8m ago", text: "Admin alert: untouched > 10 min — EMI-10421" },
  { time: "12m ago", text: "Vikram sent WhatsApp details — EMI-10418" },
  { time: "18m ago", text: "Neha missed follow-up — EMI-10417" },
  { time: "24m ago", text: "Auto-fetch from Ayodhya CRM — 6 new leads" },
  { time: "32m ago", text: "Aman confirmed booking — EMI-10415" },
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
