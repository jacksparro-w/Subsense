export type BillingCycle = "monthly" | "yearly" | "weekly" | "quarterly";

export type SubscriptionCategory =
  | "Streaming"
  | "SaaS"
  | "Utilities"
  | "Productivity"
  | "Cloud Storage"
  | "Fitness"
  | "Music"
  | "Design"
  | "Development"
  | "Other";

// Re-export API Subscription shape with string id for UI compatibility
export interface Subscription {
  id: number;
  name: string;
  cost: number;
  billing_cycle: BillingCycle;
  renewal_date: string;
  category: SubscriptionCategory;
  notes?: string;
  logo?: string;
  is_active: boolean;
  usage_score?: number;
  created_at: string;
}

export interface SpendingInsight {
  id: number;
  type: "saving" | "warning" | "info";
  title: string;
  description: string;
  potential_saving?: number;
}

export const CATEGORIES: SubscriptionCategory[] = [
  "Streaming", "SaaS", "Utilities", "Productivity",
  "Cloud Storage", "Fitness", "Music", "Design", "Development", "Other",
];

export const CATEGORY_COLORS: Record<SubscriptionCategory, string> = {
  Streaming: "hsl(var(--chart-4))",
  SaaS: "hsl(var(--chart-1))",
  Utilities: "hsl(var(--chart-3))",
  Productivity: "hsl(var(--chart-2))",
  "Cloud Storage": "hsl(var(--chart-5))",
  Fitness: "hsl(var(--success))",
  Music: "hsl(var(--chart-4))",
  Design: "hsl(var(--chart-2))",
  Development: "hsl(var(--chart-1))",
  Other: "hsl(var(--muted-foreground))",
};
