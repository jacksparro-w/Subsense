import DashboardLayout from "@/components/layout/DashboardLayout";
import { useSubscriptions } from "@/contexts/SubscriptionContext";
import { useAuth } from "@/contexts/AuthContext";
import { useEmailReminders } from "@/hooks/useEmailReminders";
import { motion } from "framer-motion";
import { CreditCard, TrendingUp, AlertTriangle, Sparkles } from "lucide-react";
import { differenceInDays, parseISO } from "date-fns";
import AIInsightsPanel from "@/components/dashboard/AIInsightsPanel";

const Dashboard = () => {
  const { user } = useAuth();
  const { subscriptions, totalMonthlySpend, loading } = useSubscriptions();
  const reminders = useEmailReminders();

  const activeSubscriptions = subscriptions.filter(s => s.is_active);
  const renewingThisWeek = subscriptions.filter(s => {
    try {
      const days = differenceInDays(parseISO(s.renewal_date), new Date());
      return days >= 0 && days <= 7 && s.is_active;
    } catch { return false; }
  });

  const yearlySpend = totalMonthlySpend * 12;

  const stats = [
    {
      label: "Monthly Spend",
      value: `$${totalMonthlySpend.toFixed(2)}`,
      sub: `$${yearlySpend.toFixed(2)}/yr`,
      icon: CreditCard,
      color: "text-primary bg-primary/10",
    },
    {
      label: "Active Subscriptions",
      value: activeSubscriptions.length,
      sub: `${subscriptions.length} total`,
      icon: Sparkles,
      color: "text-success bg-success/10",
    },
    {
      label: "Renewing This Week",
      value: renewingThisWeek.length,
      sub: renewingThisWeek.length > 0
        ? `${renewingThisWeek.map(s => s.name).slice(0, 2).join(", ")}${renewingThisWeek.length > 2 ? "…" : ""}`
        : "All clear",
      icon: AlertTriangle,
      color: renewingThisWeek.length > 0 ? "text-warning bg-warning/10" : "text-success bg-success/10",
    },
    {
      label: "Avg Cost / Sub",
      value: activeSubscriptions.length > 0
        ? `$${(totalMonthlySpend / activeSubscriptions.length).toFixed(2)}`
        : "$0",
      sub: "per month",
      icon: TrendingUp,
      color: "text-info bg-info/10",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back{user?.display_name ? `, ${user.display_name.split(" ")[0]}` : ""}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Here's an overview of your subscriptions
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }} className="glass-card p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="h-4.5 w-4.5" />
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">{loading ? "—" : stat.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
              <p className="text-[10px] text-muted-foreground/60 mt-0.5 truncate">{stat.sub}</p>
            </motion.div>
          ))}
        </div>

        {/* Renewals + AI */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            <h2 className="font-semibold text-foreground">Upcoming Renewals</h2>
            {renewingThisWeek.length === 0 ? (
              <div className="glass-card p-6 text-center text-sm text-muted-foreground">
                No renewals in the next 7 days
              </div>
            ) : (
              renewingThisWeek.map((sub, i) => {
                const days = differenceInDays(parseISO(sub.renewal_date), new Date());
                return (
                  <motion.div key={sub.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }} className="glass-card p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-warning/10 flex items-center justify-center font-bold text-sm text-warning">
                        {sub.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">{sub.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Renews in {days === 0 ? "today" : `${days} day${days !== 1 ? "s" : ""}`}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold text-foreground text-sm">
                      ${Number(sub.cost).toFixed(2)}
                    </span>
                  </motion.div>
                );
              })
            )}
          </div>

          <div>
            <h2 className="font-semibold text-foreground mb-3">AI Insights</h2>
            <AIInsightsPanel />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
