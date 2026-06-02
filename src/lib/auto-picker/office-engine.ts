import { OFFICES, getHeadOffice, Office } from '@/lib/cms/offices';

export function selectOffice(
  destState?: string,
  destCountry?: string,
  custState?: string,
  custCountry?: string
): Office {
  
  const match = (val1?: string, val2?: string) => {
    if (!val1 || !val2) return false;
    return val1.toLowerCase().includes(val2.toLowerCase()) || val2.toLowerCase().includes(val1.toLowerCase());
  };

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

  const activeOffices = activeOfficesList.filter((o: Office) => o.status === 'Active');

  // 1. Destination State Office
  const byDestState = activeOffices.find(o => match(o.state, destState));
  if (byDestState) return byDestState;

  // 2. Destination Country Office
  const byDestCountry = activeOffices.find(o => match(o.country, destCountry) && !o.isHeadOffice); // prefer local over head if possible
  if (byDestCountry) return byDestCountry;

  // 3. Customer State Office
  const byCustState = activeOffices.find(o => match(o.state, custState));
  if (byCustState) return byCustState;

  // 4. Customer Country Office
  const byCustCountry = activeOffices.find(o => match(o.country, custCountry) && !o.isHeadOffice);
  if (byCustCountry) return byCustCountry;

  // 5. Head Office Fallback
  return getHeadOffice();
}
