import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, Calendar, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";

interface ReminderEntry {
  scholarshipId: number;
  scholarshipTitle: string;
  applicationDeadline: string;
  reminderDate: string;
}

function getDaysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function getReminderKey(): ReminderEntry[] {
  try {
    return JSON.parse(localStorage.getItem("scholarhub-reminders") ?? "[]");
  } catch {
    return [];
  }
}

export function saveReminder(entry: ReminderEntry) {
  const current = getReminderKey();
  const updated = current.filter((r) => r.scholarshipId !== entry.scholarshipId);
  updated.push(entry);
  localStorage.setItem("scholarhub-reminders", JSON.stringify(updated));
}

export function removeReminder(scholarshipId: number) {
  const current = getReminderKey();
  localStorage.setItem("scholarhub-reminders", JSON.stringify(current.filter((r) => r.scholarshipId !== scholarshipId)));
}

export function hasReminder(scholarshipId: number): ReminderEntry | undefined {
  return getReminderKey().find((r) => r.scholarshipId === scholarshipId);
}

export function getDueReminders(): ReminderEntry[] {
  const reminders = getReminderKey();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return reminders.filter((r) => {
    const reminderDay = new Date(r.reminderDate);
    return reminderDay <= today;
  });
}

interface DeadlineReminderBannerProps {
  onDismiss: (scholarshipId: number) => void;
}

export function DeadlineReminderBanner({ onDismiss }: DeadlineReminderBannerProps) {
  const { t } = useTranslation();
  const due = getDueReminders();

  if (due.length === 0) return null;

  return (
    <AnimatePresence>
      <div className="space-y-2 mb-6">
        {due.map((reminder) => {
          const daysLeft = getDaysUntil(reminder.applicationDeadline);
          const isUrgent = daysLeft <= 7;
          const isExpired = daysLeft < 0;

          return (
            <motion.div
              key={reminder.scholarshipId}
              initial={{ opacity: 0, y: -8, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -8, height: 0 }}
              className={`flex items-center gap-3 p-3 rounded-lg border text-sm ${
                isExpired
                  ? "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800"
                  : isUrgent
                  ? "bg-orange-50 border-orange-200 dark:bg-orange-950/30 dark:border-orange-800"
                  : "bg-blue-50 border-blue-200 dark:bg-blue-950/30 dark:border-blue-800"
              }`}
            >
              <Bell className={`h-4 w-4 shrink-0 ${isExpired ? "text-red-500" : isUrgent ? "text-orange-500" : "text-blue-500"}`} />
              <div className="flex-1 min-w-0">
                <span className="font-medium truncate">{reminder.scholarshipTitle}</span>
                <span className="text-muted-foreground ml-2">
                  {isExpired
                    ? "Deadline passed"
                    : daysLeft === 0
                    ? "Deadline is today!"
                    : t("common.daysLeft", { days: daysLeft })}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Link href={`/scholarships/${reminder.scholarshipId}`}>
                  <Button variant="ghost" size="sm" className="h-7 px-2 text-xs gap-1">
                    View <ExternalLink className="h-3 w-3" />
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-foreground"
                  onClick={() => {
                    removeReminder(reminder.scholarshipId);
                    onDismiss(reminder.scholarshipId);
                  }}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </AnimatePresence>
  );
}
