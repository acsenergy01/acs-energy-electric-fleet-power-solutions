
import React from 'react';
import { 
  FileText, 
  MapPin, 
  FileCheck, 
  Zap, 
  ShieldCheck, 
  Settings, 
  BarChart3, 
  Globe, 
  Clock 
} from 'lucide-react';

export const STATES = [
  "Maharashtra", "Karnataka", "Tamil Nadu", "Delhi", "Gujarat", "Uttar Pradesh", "West Bengal", "Other"
];

export const DISCOMS: Record<string, string[]> = {
  "Maharashtra": ["MSEDCL", "Adani Electricity", "Tata Power", "BEST"],
  "Karnataka": ["BESCOM", "MESCOM", "HESCOM", "GESCOM"],
  "Tamil Nadu": ["TANGEDCO"],
  "Gujarat": ["PGVCL", "DGVCL", "MGVCL", "UGVCL", "Torrent Power"],
  "Other": ["Other DISCOM"]
};

export const VALUE_PROPS = [
  {
    title: "8-Year Structured Contracts",
    description: "Predictable pricing and long-term savings visibility for your fleet operations.",
    icon: <Clock className="w-8 h-8 text-emerald-500" />
  },
  {
    title: "No Upfront Cost",
    description: "We structure supply and operations; you keep your capital free for fleet expansion.",
    icon: <ShieldCheck className="w-8 h-8 text-emerald-500" />
  },
  {
    title: "AI + Human Energy Desk",
    description: "Automated tariff modelling backed by expert regulatory execution for maximum uptime.",
    icon: <Settings className="w-8 h-8 text-emerald-500" />
  }
];

export const STEPS = [
  { id: 1, title: "Upload Bill", icon: <FileText className="w-6 h-6" />, desc: "Securely share your recent utility bill." },
  { id: 2, title: "Site Details", icon: <MapPin className="w-6 h-6" />, desc: "Provide depot connection & load info." },
  { id: 3, title: "Savings Report", icon: <BarChart3 className="w-6 h-6" />, desc: "Get AI-verified feasibility assessment." },
  { id: 4, title: "Managed Contract", icon: <FileCheck className="w-6 h-6" />, desc: "Roll out renewable power supply." }
];

export const FAQS = [
  {
    q: "Do you replace my DISCOM?",
    a: "No, we work within the existing framework. You remain connected to the DISCOM grid, while we optimize the power sourcing via Open Access or Captive structures."
  },
  {
    q: "Can I use it if my depot is LT?",
    a: "Currently, our structured contracts are most effective for HT (High Tension) connections. However, we are launching solutions for LT clusters soon."
  },
  {
    q: "Do I need to invest upfront?",
    a: "No. ACS Energy manages the infrastructure and power supply transition. Our model is OPEX-based, ensuring immediate savings without CAPEX."
  },
  {
    q: "What is the contract duration?",
    a: "Standard contracts range from 5 to 8 years to ensure deep pricing stability and amortize infrastructure costs."
  },
  {
    q: "What documents are required?",
    a: "A recent electricity bill (all pages) and sanctioned load details are usually sufficient for the initial assessment."
  },
  {
    q: "How long does it take?",
    a: "Initial savings report takes 24-72 hours. Complete rollout depends on the state regulatory approval, typically 45-90 days."
  }
];
