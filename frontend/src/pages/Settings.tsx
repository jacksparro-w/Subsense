import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { authApi } from "@/lib/api";
import { useState } from "react";
import { motion } from "framer-motion";
import { Bell, Shield, Palette, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import EmailReminderSettings from "@/components/settings/EmailReminderSettings";

const Settings = () => {
  const { user, signOut, refreshProfile } = useAuth();
  const { toast } = useToast();
  const prefs = (user?.preferences as Record<string, boolean>) || {};

  const [notifPrefs, setNotifPrefs] = useState({
    push_notifications: prefs.push_notifications ?? true,
    weekly_report: prefs.weekly_report ?? false,
  });

  const togglePref = async (key: keyof typeof notifPrefs) => {
    const updated = { ...notifPrefs, [key]: !notifPrefs[key] };
    setNotifPrefs(updated);
    try {
      await authApi.updateMe({ preferences: { ...prefs, ...updated } });
      await refreshProfile();
      toast({ title: "Settings saved" });
    } catch (e: any) {
      toast({ title: "Failed to save", description: e.message, variant: "destructive" });
      setNotifPrefs(notifPrefs);
    }
  };

  const sections = [
    {
      icon: Bell,
      title: "Notifications",
      content: (
        <div className="space-y-4">
          <EmailReminderSettings />
          <Separator />
          {([
            { key: "push_notifications" as const, label: "Push Notifications", description: "In-app alerts" },
            { key: "weekly_report" as const, label: "Weekly Report", description: "Weekly spending summary email" },
          ]).map(item => (
            <div key={item.key} className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium text-foreground">{item.label}</Label>
                <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
              </div>
              <Switch checked={notifPrefs[item.key]} onCheckedChange={() => togglePref(item.key)} />
            </div>
          ))}
        </div>
      ),
    },
    {
      icon: Shield,
      title: "Security",
      content: (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Email</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={signOut}
            className="text-destructive border-destructive/30 hover:bg-destructive/5">
            Sign Out of All Devices
          </Button>
        </div>
      ),
    },
    {
      icon: Palette,
      title: "Appearance",
      content: (
        <p className="text-sm text-muted-foreground">
          Use the theme toggle in the sidebar to switch between light and dark mode.
        </p>
      ),
    },
    {
      icon: Trash2,
      title: "Danger Zone",
      content: (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Permanently delete your account and all associated data. This action cannot be undone.
          </p>
          <Button variant="destructive" size="sm" disabled>Delete Account</Button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-lg space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage your preferences</p>
        </div>

        {sections.map((section, i) => (
          <motion.div key={section.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }} className="glass-card p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <section.icon className="h-4 w-4 text-primary" />
              </div>
              <h2 className="font-semibold text-foreground">{section.title}</h2>
            </div>
            <Separator />
            {section.content}
          </motion.div>
        ))}
      </div>
    </DashboardLayout>
  );
};

export default Settings;
