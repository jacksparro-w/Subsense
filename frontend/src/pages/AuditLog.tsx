import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { auditApi } from "@/lib/api";
import type { AuditLog as AuditEntry } from "@/lib/api";
import { ScrollArea } from "@/components/ui/scroll-area";
import { History, Plus, Edit2, Trash2, ToggleLeft, Download } from "lucide-react";
import { motion } from "framer-motion";
import { format, formatDistanceToNow } from "date-fns";

const actionConfig: Record<string, { icon: typeof Plus; color: string; label: string }> = {
  created: { icon: Plus, color: "text-success", label: "Created" },
  updated: { icon: Edit2, color: "text-info", label: "Updated" },
  deleted: { icon: Trash2, color: "text-destructive", label: "Deleted" },
  toggled: { icon: ToggleLeft, color: "text-warning", label: "Toggled" },
  exported: { icon: Download, color: "text-primary", label: "Exported" },
};

const AuditLog = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    auditApi.list().then(setLogs).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Activity Log</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Track all changes to your subscriptions</p>
        </div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card">
          {loading ? (
            <div className="p-12 text-center">
              <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full mx-auto" />
            </div>
          ) : logs.length === 0 ? (
            <div className="p-12 text-center">
              <History className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No activity yet</p>
            </div>
          ) : (
            <ScrollArea className="max-h-[600px]">
              <div className="divide-y divide-border">
                {logs.map((log, i) => {
                  const config = actionConfig[log.action] || actionConfig.updated;
                  const Icon = config.icon;
                  return (
                    <motion.div key={log.id}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.02 }}
                      className="flex items-start gap-4 p-4 hover:bg-muted/30 transition-colors"
                    >
                      <div className={`mt-0.5 ${config.color}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground">
                          <span className="font-medium">{config.label}</span>{" "}
                          <span className="text-muted-foreground">{log.entity_type}</span>{" "}
                          {log.entity_name && <span className="font-medium">"{log.entity_name}"</span>}
                        </p>
                        {log.details && Object.keys(log.details).length > 0 && (
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">
                            {Object.entries(log.details).map(([k, v]) => `${k}: ${v}`).join(", ")}
                          </p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                        </p>
                        <p className="text-[10px] text-muted-foreground/60">
                          {format(new Date(log.created_at), "MMM d, h:mm a")}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </ScrollArea>
          )}
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default AuditLog;
