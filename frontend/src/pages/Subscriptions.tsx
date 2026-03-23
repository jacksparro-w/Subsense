import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useSubscriptions } from "@/contexts/SubscriptionContext";
import SubscriptionCard from "@/components/subscriptions/SubscriptionCard";
import AddSubscriptionDialog from "@/components/subscriptions/AddSubscriptionDialog";
import { auditApi } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Download, Filter, Search } from "lucide-react";
import { motion } from "framer-motion";
import { CATEGORIES } from "@/types/subscription";

const Subscriptions = () => {
  const { subscriptions, loading } = useSubscriptions();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("all");

  const filtered = subscriptions.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === "All" || s.category === category;
    const matchStatus = status === "all" || (status === "active" ? s.is_active : !s.is_active);
    return matchSearch && matchCat && matchStatus;
  });

  const exportCSV = async () => {
    const headers = ["Name", "Cost", "Billing Cycle", "Category", "Renewal Date", "Active", "Usage Score"];
    const rows = subscriptions.map(s => [
      s.name, s.cost, s.billing_cycle, s.category, s.renewal_date, s.is_active, s.usage_score ?? "",
    ]);
    const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "subscriptions.csv"; a.click();
    URL.revokeObjectURL(url);

    try {
      await auditApi.create({ action: "exported", entity_type: "subscriptions", details: { count: subscriptions.length } });
    } catch {}
  };

  const activeCount = subscriptions.filter(s => s.is_active).length;
  const totalMonthly = subscriptions
    .filter(s => s.is_active)
    .reduce((sum, s) => {
      const cost = Number(s.cost);
      if (s.billing_cycle === "yearly") return sum + cost / 12;
      if (s.billing_cycle === "quarterly") return sum + cost / 3;
      if (s.billing_cycle === "weekly") return sum + cost * 4.33;
      return sum + cost;
    }, 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Subscriptions</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {activeCount} active · ${totalMonthly.toFixed(2)}/mo
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={exportCSV} className="gap-1.5">
              <Download className="h-3.5 w-3.5" /> Export
            </Button>
            <AddSubscriptionDialog />
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-52">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search..." className="pl-9" value={search}
              onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-40">
              <Filter className="h-3.5 w-3.5 mr-1.5" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All categories</SelectItem>
              {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="flex gap-1">
            {["all", "active", "paused"].map(s => (
              <Button key={s} variant={status === s ? "default" : "ghost"} size="sm"
                onClick={() => setStatus(s)} className="capitalize text-xs h-9">
                {s}
              </Button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
          </div>
        ) : filtered.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="glass-card p-12 text-center">
            <p className="text-muted-foreground font-medium">No subscriptions found</p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              {subscriptions.length === 0 ? "Add your first subscription to get started" : "Try adjusting your filters"}
            </p>
          </motion.div>
        ) : (
          <div className="space-y-2">
            {filtered.map((sub, i) => (
              <SubscriptionCard key={sub.id} subscription={sub} index={i} />
            ))}
          </div>
        )}

        {/* Category breakdown badges */}
        {subscriptions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {CATEGORIES
              .map(cat => ({ cat, count: subscriptions.filter(s => s.category === cat).length }))
              .filter(({ count }) => count > 0)
              .map(({ cat, count }) => (
                <Badge key={cat} variant="secondary" className="cursor-pointer text-xs"
                  onClick={() => setCategory(category === cat ? "All" : cat)}>
                  {cat} ({count})
                </Badge>
              ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Subscriptions;
