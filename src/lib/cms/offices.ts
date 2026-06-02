export interface Office {
  id: string;
  name: string;
  state: string;
  country: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  mapsLink?: string;
  supportContact?: string;
  emergencyContact?: string;
  status: 'Active' | 'Inactive';
  isHeadOffice?: boolean;
}

export const OFFICES: Office[] = [
  {
    id: "off_noida_01",
    name: "Delhi Head Office",
    state: "Uttar Pradesh",
    country: "India",
    address: "A-24, Sector 62, Noida, Uttar Pradesh - 201309, India",
    phone: "+91 98102 33445",
    whatsapp: "+91 98102 33445",
    email: "info@experiencemyindia.com",
    website: "https://experiencemyindia.com",
    supportContact: "support@experiencemyindia.com",
    emergencyContact: "+91 99999 00000",
    status: "Active",
    isHeadOffice: true
  },
  {
    id: "off_varanasi_01",
    name: "Varanasi Office",
    state: "Uttar Pradesh",
    country: "India",
    address: "Dashashwamedh Ghat Road, Varanasi, Uttar Pradesh",
    phone: "+91 92355 66777",
    whatsapp: "+91 92355 66777",
    email: "varanasi@experiencemyindia.com",
    website: "https://experiencemyindia.com/varanasi",
    status: "Active"
  },
  {
    id: "off_mathura_01",
    name: "Mathura Office",
    state: "Uttar Pradesh",
    country: "India",
    address: "45 Krishna Nagar, Mathura, Uttar Pradesh",
    phone: "+91 91234 56789",
    whatsapp: "+91 91234 56789",
    email: "mathura@experiencemyindia.com",
    website: "https://experiencemyindia.com/mathura",
    status: "Active"
  },
  {
    id: "off_mumbai_01",
    name: "Mumbai Office",
    state: "Maharashtra",
    country: "India",
    address: "Bandra Kurla Complex, Mumbai, Maharashtra",
    phone: "+91 98888 77777",
    whatsapp: "+91 98888 77777",
    email: "mumbai@experiencemyindia.com",
    website: "https://experiencemyindia.com/mumbai",
    status: "Active"
  },
  {
    id: "off_kerala_01",
    name: "Kerala Branch",
    state: "Kerala",
    country: "India",
    address: "MG Road, Kochi, Kerala",
    phone: "+91 97777 66666",
    whatsapp: "+91 97777 66666",
    email: "kerala@experiencemyindia.com",
    website: "https://experiencemyindia.com/kerala",
    status: "Active"
  },
  {
    id: "off_thai_01",
    name: "Thailand Operations",
    state: "Phuket",
    country: "Thailand",
    address: "Patong Beach Rd, Phuket, Thailand",
    phone: "+66 81 234 5678",
    whatsapp: "+66 81 234 5678",
    email: "thailand@experiencemyindia.com",
    website: "https://experiencemyindia.com/thailand",
    status: "Active"
  }
];

export function getHeadOffice(): Office {
  let activeOfficesList = OFFICES;
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem("cms-data");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.offices && parsed.offices.length > 0) {
          activeOfficesList = parsed.offices;
        }
      } catch(e) {}
    }
  }
  return activeOfficesList.find(o => o.isHeadOffice && o.status === 'Active') || activeOfficesList[0];
}
