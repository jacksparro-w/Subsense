import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, TrendingDown, AlertCircle, Info, RefreshCw } from "lucide-react";
import { aiApi, AIInsight } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

const iconMap = {
  saving: TrendingDown,
  warning: AlertCircle,
  info: Info,
};

const colorMap = {
  saving: "text-success bg-success/10 border-success/20",
  warning: "text-warning bg-warning/10 border-warning/20",
  info: "text-info bg-info/10 border-info/20",
};

const InsightCard = ({ insight, index }: { insight: AIInsight; index: number }) => {
  const Icon = iconMap[insight.type] || Info;
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08, duration: 0.3 }}
      className={`flex gap-3 p-3 rounded-lg border ${colorMap[insight.type] || colorMap.info}`}
    >
      <Icon className="h-4 w-4 mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="text-sm font-medium">{insight.title}</p>
        <p className="text-xs opacity-80 mt-0.5">{insight.description}</p>
        {insight.potential_saving && (
          <p className="text-xs font-semibold mt-1">
            Save ${Number(insight.potential_saving).toFixed(2)}/mo
          </p>
        )}
      </div>
    </motion.div>
  );
};

const AIInsightsPanel = () => {
  const { user } = useAuth();
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchInsights = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await aiApi.getInsights();
      setInsights(data);
    } catch (e) {
      console.error("Failed to fetch insights", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInsights(); }, [user]);

  const totalSavings = insights.reduce((sum, i) => sum + Number(i.potential_saving || 0), 0);

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg gradient-hero flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground text-sm">AI Insights</h3>
            <p className="text-xs text-muted-foreground">
              Potential savings: ${totalSavings.toFixed(2)}/mo
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={fetchInsights} disabled={loading} className="h-7 w-7">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>
      <div className="space-y-2">
        {insights.length === 0 && !loading ? (
          <p className="text-xs text-muted-foreground text-center py-4">
            Add subscriptions to get AI insights
          </p>
        ) : (
          insights.map((insight, i) => (
            <InsightCard key={insight.id} insight={insight} index={i} />
          ))
        )}
      </div>
    </div>
  );
};

export default AIInsightsPanel;
