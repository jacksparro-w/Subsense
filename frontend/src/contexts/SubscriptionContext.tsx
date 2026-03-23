import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { subscriptionApi, Subscription } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface SubscriptionContextType {
  subscriptions: Subscription[];
  addSubscription: (sub: Omit<Subscription, "id" | "created_at">) => Promise<void>;
  updateSubscription: (id: number, sub: Partial<Subscription>) => Promise<void>;
  deleteSubscription: (id: number) => Promise<void>;
  totalMonthlySpend: number;
  loading: boolean;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const useSubscriptions = () => {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) throw new Error("useSubscriptions must be used within SubscriptionProvider");
  return ctx;
};

const toMonthly = (cost: number, cycle: string) => {
  switch (cycle) {
    case "yearly": return cost / 12;
    case "quarterly": return cost / 3;
    case "weekly": return cost * 4.33;
    default: return cost;
  }
};

export const SubscriptionProvider = ({ children }: { children: ReactNode }) => {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchSubscriptions = useCallback(async () => {
    if (!user) { setSubscriptions([]); setLoading(false); return; }
    try {
      const data = await subscriptionApi.list();
      setSubscriptions(data);
    } catch {
      toast({ title: "Error loading subscriptions", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => { fetchSubscriptions(); }, [fetchSubscriptions]);

  const addSubscription = useCallback(async (sub: Omit<Subscription, "id" | "created_at">) => {
    try {
      await subscriptionApi.create(sub);
      toast({ title: "Subscription added" });
      fetchSubscriptions();
    } catch (e: any) {
      toast({ title: "Error adding subscription", description: e.message, variant: "destructive" });
    }
  }, [toast, fetchSubscriptions]);

  const updateSubscription = useCallback(async (id: number, updates: Partial<Subscription>) => {
    try {
      await subscriptionApi.update(id, updates);
      fetchSubscriptions();
    } catch (e: any) {
      toast({ title: "Error updating subscription", description: e.message, variant: "destructive" });
    }
  }, [toast, fetchSubscriptions]);

  const deleteSubscription = useCallback(async (id: number) => {
    try {
      await subscriptionApi.delete(id);
      toast({ title: "Subscription deleted" });
      fetchSubscriptions();
    } catch (e: any) {
      toast({ title: "Error deleting subscription", description: e.message, variant: "destructive" });
    }
  }, [toast, fetchSubscriptions]);

  const totalMonthlySpend = subscriptions
    .filter(s => s.is_active)
    .reduce((sum, s) => sum + toMonthly(Number(s.cost), s.billing_cycle), 0);

  return (
    <SubscriptionContext.Provider
      value={{ subscriptions, addSubscription, updateSubscription, deleteSubscription, totalMonthlySpend, loading }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
};
