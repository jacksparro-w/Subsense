import DashboardLayout from "@/components/layout/DashboardLayout";
import { motion } from "framer-motion";
import { Bell, AlertCircle, CheckCircle, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { notificationApi } from "@/lib/api";
import type { Notification } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";

const Notifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const data = await notificationApi.list();
      setNotifications(data);
    } catch {} finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchNotifications();
  }, [user]);

  const markAsRead = async (id: number) => {
    await notificationApi.markRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const deleteNotification = async (id: number) => {
    await notificationApi.delete(id);
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Renewal alerts and AI insights</p>
        </div>

        {loading ? (
          <div className="glass-card p-12 text-center">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <CheckCircle className="h-10 w-10 text-success mx-auto mb-3" />
            <p className="text-foreground font-medium">All clear!</p>
            <p className="text-sm text-muted-foreground mt-1">No notifications yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((notif, i) => (
              <motion.div key={notif.id}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`glass-card p-4 flex items-center gap-4 cursor-pointer ${!notif.is_read ? "border-primary/30" : ""}`}
                onClick={() => !notif.is_read && markAsRead(notif.id)}
              >
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${
                  notif.type.includes("1day") ? "bg-destructive/10" : "bg-warning/10"
                }`}>
                  {notif.type.includes("1day")
                    ? <AlertCircle className="h-5 w-5 text-destructive" />
                    : <Bell className="h-5 w-5 text-warning" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{notif.title}</p>
                  <p className="text-xs text-muted-foreground">{notif.message}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {format(new Date(notif.created_at), "MMM d, h:mm a")}
                  </p>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0"
                  onClick={e => { e.stopPropagation(); deleteNotification(notif.id); }}>
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Notifications;
