import DashboardLayout from "@/components/layout/DashboardLayout";
import { useSubscriptions } from "@/contexts/SubscriptionContext";
import { motion } from "framer-motion";
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { CATEGORY_COLORS, SubscriptionCategory } from "@/types/subscription";
import { useMemo } from "react";
import { format, startOfMonth, addMonths } from "date-fns";

const toMonthly = (cost: number, cycle: string) => {
  switch (cycle) {
    case "yearly": return cost / 12;
    case "quarterly": return cost / 3;
    case "weekly": return cost * 4.33;
    default: return cost;
  }
};

const Analytics = () => {
  const { subscriptions } = useSubscriptions();

  const active = subscriptions.filter(s => s.is_active);

  // Spending by category
  const byCategory = useMemo(() => {
    const map: Record<string, number> = {};
    active.forEach(s => {
      const cat = s.category || "Other";
      map[cat] = (map[cat] || 0) + toMonthly(Number(s.cost), s.billing_cycle);
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) }))
      .sort((a, b) => b.value - a.value);
  }, [active]);

  // Monthly projection (next 6 months)
  const monthlyProjection = useMemo(() => {
    const base = active.reduce((sum, s) => sum + toMonthly(Number(s.cost), s.billing_cycle), 0);
    return Array.from({ length: 6 }, (_, i) => ({
      month: format(addMonths(startOfMonth(new Date()), i), "MMM"),
      spend: parseFloat(base.toFixed(2)),
    }));
  }, [active]);

  // Top 5 by cost
  const topSubs = useMemo(() =>
    [...active]
      .sort((a, b) => toMonthly(Number(b.cost), b.billing_cycle) - toMonthly(Number(a.cost), a.billing_cycle))
      .slice(0, 5)
      .map(s => ({ name: s.name, monthly: parseFloat(toMonthly(Number(s.cost), s.billing_cycle).toFixed(2)) })),
    [active]
  );

  const totalMonthly = active.reduce((sum, s) => sum + toMonthly(Number(s.cost), s.billing_cycle), 0);

  const COLORS = [
    "hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))",
    "hsl(var(--chart-4))", "hsl(var(--chart-5))",
    "hsl(var(--primary))", "hsl(var(--success))", "hsl(var(--warning))",
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-popover border border-border rounded-lg px-3 py-2 text-xs shadow-lg">
        <p className="font-medium text-foreground mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.dataKey} style={{ color: p.color }}>
            {p.name}: ${p.value}
          </p>
        ))}
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Spending breakdown · ${totalMonthly.toFixed(2)}/mo · ${(totalMonthly * 12).toFixed(2)}/yr
          </p>
        </div>

        {subscriptions.length === 0 ? (
          <div className="glass-card p-12 text-center text-muted-foreground">
            Add subscriptions to see analytics
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Spending by category pie */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className="glass-card p-5">
              <h2 className="font-semibold text-foreground mb-4 text-sm">Spend by Category</h2>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={byCategory} dataKey="value" nameKey="name"
                    cx="50%" cy="50%" outerRadius={80} innerRadius={40}
                    paddingAngle={3} label={({ name, percent }) => {
                      const pct = percent ?? 0;
                      return pct > 0.06 ? `${name} ${(pct * 100).toFixed(0)}%` : "";
                    }} labelLine={false}>
                    {byCategory.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => [`$${Number(v).toFixed(2)}`, "Monthly"]} />
                </PieChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Monthly projection */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.07 }} className="glass-card p-5">
              <h2 className="font-semibold text-foreground mb-4 text-sm">Monthly Projection</h2>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={monthlyProjection}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                    tickFormatter={v => `$${v}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="spend" name="Spend"
                    stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))" }} />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Top subscriptions bar */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.14 }} className="glass-card p-5">
              <h2 className="font-semibold text-foreground mb-4 text-sm">Top 5 by Monthly Cost</h2>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={topSubs} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                    tickFormatter={v => `$${v}`} />
                  <YAxis type="category" dataKey="name" width={80}
                    tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="monthly" name="Monthly" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Category breakdown table */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.21 }} className="glass-card p-5">
              <h2 className="font-semibold text-foreground mb-4 text-sm">Category Breakdown</h2>
              <div className="space-y-2">
                {byCategory.map((cat, i) => {
                  const pct = totalMonthly > 0 ? (cat.value / totalMonthly) * 100 : 0;
                  return (
                    <div key={cat.name}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-foreground font-medium">{cat.name}</span>
                        <span className="text-muted-foreground">${cat.value}/mo · {pct.toFixed(0)}%</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: COLORS[i % COLORS.length],
                          }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Analytics;
