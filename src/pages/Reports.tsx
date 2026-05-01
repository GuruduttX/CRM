import { AppShell } from "@/components/crm/AppShell";
import { reports, employees } from "@/lib/crm-data";
import { FileBarChart, Download } from "lucide-react";

const sourcePerf = [
  { src: "Ayodhya CRM", leads: 142, conv: 32, rate: 22.5 },
  { src: "Varanasi CRM", leads: 118, conv: 26, rate: 22.0 },
  { src: "Vrindavan CRM", leads: 76, conv: 14, rate: 18.4 },
  { src: "Instagram CRM", leads: 92, conv: 12, rate: 13.0 },
  { src: "WhatsApp CRM", leads: 84, conv: 18, rate: 21.4 },
];

const objectionFreq = [
  { name: "Price too high", count: 28 },
  { name: "Comparing operators", count: 19 },
  { name: "Not decided", count: 17 },
  { name: "Family approval", count: 11 },
  { name: "Dates not fixed", count: 9 },
  { name: "Budget issue", count: 8 },
  { name: "Safety concern", count: 4 },
  { name: "No response", count: 14 },
];

const Reports = () => {
  const max = Math.max(...sourcePerf.map((s) => s.leads));
  const objMax = Math.max(...objectionFreq.map((o) => o.count));

  return (
    <AppShell title="Reports" subtitle="Daily summaries · Conversion · Lost analysis · Aging · Source-wise · Objection frequency">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {reports.map((r) => (
          <button key={r} className="card-surface p-3.5 text-left hover:bg-muted/40 transition group">
            <FileBarChart className="h-4 w-4 text-muted-foreground mb-2" />
            <div className="text-[12.5px] font-medium leading-snug">{r}</div>
            <div className="mt-1 text-[11px] text-muted-foreground inline-flex items-center gap-1 group-hover:text-accent">
              <Download className="h-3 w-3" /> Download
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card-surface">
          <div className="px-4 py-3 border-b border-border/70">
            <div className="text-[13px] font-semibold">Source-wise Conversion</div>
            <div className="text-[11.5px] text-muted-foreground">Last 30 days</div>
          </div>
          <ul className="p-4 space-y-3.5">
            {sourcePerf.map((s) => (
              <li key={s.src}>
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="font-medium">{s.src}</span>
                  <span className="num text-muted-foreground">{s.leads} leads · {s.conv} conv · <span className="text-foreground font-semibold">{s.rate}%</span></span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-accent" style={{ width: `${(s.leads / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="card-surface">
          <div className="px-4 py-3 border-b border-border/70">
            <div className="text-[13px] font-semibold">Objection Frequency</div>
            <div className="text-[11.5px] text-muted-foreground">Why leads stall</div>
          </div>
          <ul className="p-4 space-y-3">
            {objectionFreq.map((o) => (
              <li key={o.name} className="flex items-center gap-3">
                <span className="w-44 text-[12.5px]">{o.name}</span>
                <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: `${(o.count / objMax) * 100}%` }} />
                </div>
                <span className="num text-[12px] w-8 text-right">{o.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 card-surface">
        <div className="px-4 py-3 border-b border-border/70">
          <div className="text-[13px] font-semibold">Employee Performance — Daily</div>
        </div>
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-[11px] uppercase tracking-wider text-muted-foreground">
              <th className="text-left font-medium px-4 py-2">Employee</th>
              <th className="text-right font-medium px-3 py-2">Assigned</th>
              <th className="text-right font-medium px-3 py-2">Calls</th>
              <th className="text-right font-medium px-3 py-2">Details Sent</th>
              <th className="text-right font-medium px-3 py-2">Converted</th>
              <th className="text-right font-medium px-3 py-2">Lost</th>
              <th className="text-right font-medium px-3 py-2">Overdue</th>
              <th className="text-right font-medium px-4 py-2">Conv. Rate</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.id} className="border-t border-border/60 hover:bg-muted/30">
                <td className="px-4 py-2.5 font-medium">{e.name}</td>
                <td className="px-3 py-2.5 text-right num">{e.activeLeads + e.converted + e.lost}</td>
                <td className="px-3 py-2.5 text-right num">{e.callsDone}</td>
                <td className="px-3 py-2.5 text-right num">{e.detailsSent}</td>
                <td className="px-3 py-2.5 text-right num text-success">{e.converted}</td>
                <td className="px-3 py-2.5 text-right num text-destructive">{e.lost}</td>
                <td className="px-3 py-2.5 text-right num text-warning">{e.overdue}</td>
                <td className="px-4 py-2.5 text-right num font-semibold">{e.conversionRate.toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
};

export default Reports;
