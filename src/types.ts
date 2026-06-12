export interface Customer {
  id: string;
  name: string;
  email: string;
  cohort: string; // e.g., '2025-01'
  contract: "Month-to-month" | "One year" | "Two year";
  paymentMethod: "Electronic check" | "Mailed check" | "Credit card" | "Bank transfer";
  monthlyCharges: number;
  totalCharges: number;
  tenure: number; // in months
  recency: number; // days since last active contact
  frequency: number; // interactions per month
  supportTickets: number;
  loyaltyScore: number; // 1-10
  churnProb?: number; // predicted probability (0-1)
  segment: "Champions" | "Loyal Customers" | "At-Risk Premium" | "Hibernating" | "New Onboarders";
}

export interface SegmentDetail {
  name: string;
  color: string;
  description: string;
  count: number;
  avgChurnRisk: number;
  avgCLV: number; // Customer Lifetime Value
  avgMonthlyCharges: number;
  avgTenure: number;
  keyBehavior: string;
}

export interface SQLResult {
  headers: string[];
  rows: any[][];
  count: number;
  executionTimeMs: number;
  query: string;
}

export interface MLFeatures {
  supportTicketsWeight: number;
  priceHikeWeight: number;
  lowFrequencyWeight: number;
  monthToMonthWeight: number;
  inactiveDaysWeight: number;
  targetAccuracy: number;
}

export interface MLModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  auc: number;
  featureImportance: { name: string; value: number }[];
  confusionMatrix: {
    trueNegative: number;  // Predicted No, Actual No
    falsePositive: number; // Predicted Yes, Actual No
    falseNegative: number; // Predicted No, Actual Yes
    truePositive: number;  // Predicted Yes, Actual Yes
  };
}

export interface AIRetentionCampaign {
  emailSubject: string;
  emailBody: string;
  offerDetails: string;
  playbookSteps: string[];
  outreachScript: string;
  isFallback?: boolean;
}

export interface BusinessRequirement {
  id: string;
  title: string;
  objective: string;
  kpiTarget: string;
  segmentOfInterest: string;
  riskThreshold: number;
  updatedAt: string;
}
