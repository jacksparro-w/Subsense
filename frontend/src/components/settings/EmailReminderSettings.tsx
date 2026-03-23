import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { authApi } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const EmailReminderSettings = () => {
  const { user, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const prefs = (user?.preferences as Record<string, boolean>) || {};
  const [reminders, setReminders] = useState({
    email_reminders_enabled: prefs.email_reminders_enabled ?? true,
    reminder_7days: prefs.reminder_7days ?? true,
    reminder_3days: prefs.reminder_3days ?? true,
    reminder_1day: prefs.reminder_1day ?? true,
  });

  const toggle = async (key: keyof typeof reminders) => {
    const updated = { ...reminders, [key]: !reminders[key] };
    setReminders(updated);
    setSaving(true);
    try {
      await authApi.updateMe({ preferences: { ...prefs, ...updated } });
      await refreshProfile();
      toast({ title: "Preferences saved" });
    } catch (e: any) {
      toast({ title: "Failed to save", description: e.message, variant: "destructive" });
      setReminders(reminders); // revert
    } finally {
      setSaving(false);
    }
  };

  const items = [
    { key: "email_reminders_enabled" as const, label: "Email Reminders", description: "Receive email alerts for upcoming renewals" },
    { key: "reminder_7days" as const, label: "7-Day Notice", description: "Alert 7 days before renewal" },
    { key: "reminder_3days" as const, label: "3-Day Notice", description: "Alert 3 days before renewal" },
    { key: "reminder_1day" as const, label: "1-Day Notice", description: "Alert 1 day before renewal" },
  ];

  return (
    <div className="space-y-4">
      {saving && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3 w-3 animate-spin" />
          Saving…
        </div>
      )}
      {items.map(item => (
        <div key={item.key} className="flex items-center justify-between">
          <div>
            <Label className="text-sm font-medium text-foreground">{item.label}</Label>
            <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
          </div>
          <Switch
            checked={reminders[item.key]}
            onCheckedChange={() => toggle(item.key)}
            disabled={saving || (item.key !== "email_reminders_enabled" && !reminders.email_reminders_enabled)}
          />
        </div>
      ))}
    </div>
  );
};

export default EmailReminderSettings;
