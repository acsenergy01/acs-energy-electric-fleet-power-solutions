
export interface AssessmentData {
  state: string;
  discom: string;
  consumerNumber: string;
  billFile: File | null;
  siteName: string;
  address: string;
  connectionType: 'LT' | 'HT';
  contractDemand: string;
  chargerCount?: string;
  monthlyUnits?: string;
}

export interface ReportResult {
  currentTariff: number;
  projectedTariff: number;
  monthlySavings: string;
  annualSavings: string;
  aiInsights: string;
  eligibilityScore: number;
}

export enum AppRoute {
  Home = '/',
  HowItWorks = '/how-it-works',
  ForFleets = '/for-fleets',
  FAQ = '/faq',
  Contact = '/contact',
  Assessment = '/assessment',
  Login = '/login',
  Dashboard = '/dashboard'
}
