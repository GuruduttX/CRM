import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import Leads from "./pages/Leads.tsx";
import LeadCard from "./pages/LeadCard.tsx";
import Employees from "./pages/Employees.tsx";
import Integrations from "./pages/Integrations.tsx";
import Automation from "./pages/Automation.tsx";
import Reports from "./pages/Reports.tsx";
import Notifications from "./pages/Notifications.tsx";
import Audit from "./pages/Audit.tsx";
import NotFound from "./pages/NotFound.tsx";
import { RoleProvider } from "./lib/role-context";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <RoleProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/leads" element={<Leads />} />
          <Route path="/leads/:id" element={<LeadCard />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/integrations" element={<Integrations />} />
          <Route path="/automation" element={<Automation />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/audit" element={<Audit />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      </RoleProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
