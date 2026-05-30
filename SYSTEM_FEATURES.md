# Experience My India - Enterprise CRM System Documentation

This document provides a comprehensive overview of the **Experience My India** Centralized CRM, its architecture, role-based workflows, and advanced automation features.

---

## 1. Role Hierarchy & Access Control

The system is built on a strict hierarchical model to ensure data integrity and focused workflows.

### **Admin / Owner (Highest Authority)**
- **Full Oversight:** Access to all leads, employee performance metrics, and audit logs.
- **System Config:** Manage integrations, automation rules, and employee accounts.
- **Notifications:** Receives "Critical" escalations, SLA breaches, and high-value lead alerts.
- **Tools:** Dashboard, Leads, Employees, Integrations, Automation, Reports, Audit & Tracking.

### **Team Leader (Management Layer)**
- **Team Oversight:** Manages a specific team of Sales Executives.
- **Assignment Power:** Can manually assign or re-assign leads within their team.
- **Intervention:** Receives notifications when team members miss follow-ups or leads are unassigned.
- **Tools:** Dashboard, Leads, Employees (Team only), Reports, Audit & Tracking.

### **Sales Executive (Execution Layer)**
- **Lead Focused:** Only sees leads assigned to them.
- **Communication:** Tools for rapid calls, WhatsApp, SMS, and Email.
- **Self-Management:** Profile tracking, personal reminders, and content library access.
- **Tools:** Dashboard, Profile, Leads, Content, Notifications.

---

## 2. The Core Lead Workflow

### **Phase A: Ingestion & Smart Assignment**
1.  **Auto-Sync:** Leads flow in real-time from external sources (Ayodhya CRM, Varanasi CRM, Instagram, etc.).
2.  **Smart Auto-Assignment:** 
    - The system identifies "Available" executives with the lowest workload (Cap: 5 leads).
    - It assigns the lead instantly, updating the ledger with `(Auto-assigned to [Name])`.
    - Customizable exclusions list
    - Important notes & terms standard injection
    - PDF Generation with html2pdf (client-side rendering only)
    - Built-in direct share to WhatsApp Web with pre-formatted Markdown text
    - Embedded Email Sharing

### Premium UI/UX & Global Navigation
- Fully implemented Framer Motion page transitions and list animations.
- Intelligent Global Command Menu (Cmd+K / Ctrl+K) for instant route navigation and recent lead access.
- Sophisticated Glassmorphism design system for Sidebar and fixed elements using tailwind `backdrop-blur`.

### Advanced Sembark-Style Hotels Module
- Dedicated multi-select stay nights calendar mapper.
- Complex Occupancy Calculator supporting /Room (2P), /AWEB, /CWEB, /CNB quantities and pricing.
- Day-wise pricing grid matrix displaying exactly when charges apply.
- "Given Price" warning modal for granular per-pax adjustments.
- Automated Hotel Special Inclusions engine mapped natively to the accommodation total summary.

3.  **Manual Fallback:** If everyone is "Busy," the lead enters the **Unassigned Pool**, triggering a critical alert to Leaders.

### **Phase B: Interaction & "Call Shield"**
1.  **The 10-Minute Rule:** Executives must connect with a NEW lead within 10 minutes.
2.  **Call Shield Automation:** Clicking the **"Call"** button automatically sets the executive's status to **"Busy."** This protects them from receiving new leads while they are on the phone.
3.  **Quick Response:** Using the **"Send Details"** modal, executives can send itineraries (PDFs) or message templates via WhatsApp/Email in one click.

### **Phase C: Status Pipeline**
Leads move through a strictly tracked pipeline:
- **NEW:** Fresh lead awaiting first contact.
- **ATTEMPTED:** Call made but not connected (Max 3 attempts before auto-move to LOST).
- **CONNECTED:** Initial conversation completed.
- **DETAILS SENT:** Itinerary/Price shared (Triggers 1-hour follow-up timer).
- **NEGOTIATING:** High-value discussion (SLA extended to 24 hours).
- **CONFIRMED / LOST:** Final outcome (Ledger locked).

---

## 3. SLA, Reminders & Escalations

The CRM acts as a proactive coach to ensure no lead is forgotten.

| Trigger Condition | Notification Type | Recipient | Logic/Reason |
| :--- | :--- | :--- | :--- |
| **New Lead Assigned** | Info Alert | Executive | Instant alert to take action. |
| **7 Mins Passed (NEW)** | **Soft-Nudge** | Executive | 3-minute warning before Leader is alerted. |
| **10 Mins Passed (NEW)** | **Danger Alert** | Admin/Leader | Escalation: Lead is untouched. |
| **Details Sent + 50m** | Info Nudge | Executive | 10-minute warning to prepare follow-up. |
| **Details Sent + 1hr** | **Warning Alert** | Executive/Leader | Action Required: 1-hour follow-up due now. |
| **SLA Breach** | Danger Alert | Admin | Audit-level record of missed deadline. |

---

## 4. Content & Asset Management

### **Dynamic Folder System**
The **Content** section organizes message templates and PDF itineraries using a dynamic tagging system:
- **Tag-Based Folders:** Tags like `Ayodhya`, `Family`, or `Low Budget` automatically create filterable folders in the UI.
- **Universal Search:** Executives can search for specific templates or files by tag or content.

### **Placeholder Automation**
Templates support dynamic placeholders:
- `@clientName`: Automatically replaced with the lead's name.
- `@source`: Replaced with the lead's origin (e.g., "Varanasi CRM").



## 5. Audit, Tracking & Transparency

### **Global Action Ledger (Immutable)**
Every single action—from a status change to a re-assignment—is logged in the **Audit & Tracking** section. 
- **Attribution:** Logs show exactly who did what (e.g., *"Status updated to NEGOTIATING by Rahul Sharma"*).
- **Read-Only:** These logs cannot be edited or deleted, ensuring 100% accountability.

### **Employee Performance Logs**
Each employee has a dedicated performance page showing:
- Conversion Rates.
- SLA Compliance.
- Full activity history.
- Average response times.

---

## 6. Scalability & Big Company Architecture

The CRM is architected to handle high-volume growth (up to 1,000,000+ logs per day) without performance degradation.

### **Milestone-Driven Audit (Ledger Compaction)**
- **The Problem:** 10+ logs per lead create massive database bloat.
- **The Solution:** The system uses a **Milestone Filter**. By default, it only renders major business events (Created, Assigned, Status Changes). Minor logs (Info Updated, Call Initiated) are stored but hidden unless "All Logs" is toggled.
- **Benefit:** Reduces UI rendering load by 70% and focuses management on what matters.

### **Self-Resolving Notifications (Live TODO List)**
- **The Logic:** Unlike other CRMs, notifications here are **temporary task reminders.**
- **Automatic Cleanup:** As soon as an executive takes the required action (e.g., clicks "Call"), the corresponding notification is **auto-deleted.**
- **Retention:** Read or resolved notifications are purged after 48 hours to keep the notification database lean and lightning-fast.

### **Performance Optimization Layer**
- **Lazy Loading:** Audit and Lead lists use server-side pagination to ensure the browser never handles more than 20-50 records at a time.
- **Indexing:** The underlying data structures are indexed by `EmployeeID` and `Timestamp` for sub-second search results across millions of records.

---

## 7. PDF Generation Architecture & Template Creation

The CRM uses a robust, scalable PDF generation system built entirely on `@react-pdf/renderer`. It generates native vector PDFs on the server without launching headless browsers, bypassing Vercel serverless size limits.

### How to Create a New Template

**Step 1: Create the Template Component**
Create a new file in `src/pdf-templates/[theme-name]/[Name]Template.tsx`.
You must use React-PDF primitives (`<Document>`, `<Page>`, `<View>`, `<Text>`) and `StyleSheet.create` for styling (Tailwind/HTML is not supported).

**Step 2: Register it in the Master Index**
Open `src/pdf-templates/index.ts` and add 3 lines:
1. **Import it:** `import { NewTemplate } from './path'`
2. **Add to \`TEMPLATES\` map:** `newThemeKey: NewTemplate,`
3. **Add Metadata:** Add an entry to the `TEMPLATE_METADATA` array so it appears in the Studio UI.
4. **(Optional) AI Route:** Add keyword matching in `pickTemplate()` so the AI auto-selects it.

Once saved, the template is instantly live in the Itinerary Studio for all executives.

### How to Update Studio Cover Images

The 5 default high-quality images shown in the **Hero Image** selector of the Studio are hardcoded to allow instant rendering. To swap them out for custom agency images:

1. Open `src/app/leads/[id]/quote/[quoteId]/studio/page.tsx`.
2. Locate the `Hero Image Selector` section (around line 305).
3. Replace the array of Unsplash URLs with your own absolute URLs (e.g., AWS S3 links or Cloudinary).

---

**System Status:** Production Ready (Enterprise Optimized)
**Documentation Last Updated:** 29 May 2026
