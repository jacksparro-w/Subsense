import { useAuth } from "@/contexts/AuthContext";

export interface EmailReminderSettings {
  emailRemindersEnabled: boolean;
  reminder7Days: boolean;
  reminder3Days: boolean;
  reminder1Day: boolean;
}

/**
 * Reads email reminder preferences from the user's profile preferences object.
 * Preferences are stored server-side via authApi.updateMe({ preferences: {...} }).
 */
export const useEmailReminders = (): EmailReminderSettings => {
  const { user } = useAuth();
  const prefs = (user?.preferences as Record<string, boolean>) || {};

  return {
    emailRemindersEnabled: prefs.email_reminders_enabled ?? true,
    reminder7Days: prefs.reminder_7days ?? true,
    reminder3Days: prefs.reminder_3days ?? true,
    reminder1Day: prefs.reminder_1day ?? true,
  };
};
