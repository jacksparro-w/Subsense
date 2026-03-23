import { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, MoreVertical, Trash2, Edit2, Power } from "lucide-react";
import { Subscription } from "@/types/subscription";
import { useSubscriptions } from "@/contexts/SubscriptionContext";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { format, differenceInDays, parseISO } from "date-fns";
import EditSubscriptionDialog from "./EditSubscriptionDialog";

interface Props {
  subscription: Subscription;
  index: number;
}

const SubscriptionCard = ({ subscription, index }: Props) => {
  const { deleteSubscription, updateSubscription } = useSubscriptions();
  const [editOpen, setEditOpen] = useState(false);

  const daysUntilRenewal = differenceInDays(parseISO(subscription.renewal_date), new Date());
  const isRenewingSoon = daysUntilRenewal <= 3 && daysUntilRenewal >= 0;

  const toggleActive = () =>
    updateSubscription(subscription.id, { is_active: !subscription.is_active });

  const cycleLabel = { monthly: "mo", yearly: "yr", quarterly: "qtr", weekly: "wk" }[subscription.billing_cycle] ?? subscription.billing_cycle;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05, duration: 0.3 }}
        className={`glass-card p-4 flex items-center justify-between gap-4 group hover:border-primary/30 transition-colors ${
          !subscription.is_active ? "opacity-60" : ""
        }`}
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center text-lg font-bold text-foreground shrink-0">
            {subscription.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-foreground truncate">{subscription.name}</h3>
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0">
                {subscription.category}
              </Badge>
              {!subscription.is_active && (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-muted-foreground">
                  Paused
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">
                ${Number(subscription.cost).toFixed(2)}/{cycleLabel}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {format(parseISO(subscription.renewal_date), "MMM d")}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isRenewingSoon && subscription.is_active && (
            <Badge className="bg-warning/15 text-warning border-warning/20 text-[10px] shrink-0">
              Renews in {daysUntilRenewal}d
            </Badge>
          )}
          {subscription.usage_score !== undefined && subscription.usage_score !== null && (
            <div className="hidden sm:flex items-center gap-1.5">
              <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${subscription.usage_score}%`,
                    backgroundColor:
                      subscription.usage_score > 70 ? "hsl(var(--success))"
                        : subscription.usage_score > 40 ? "hsl(var(--warning))"
                        : "hsl(var(--destructive))",
                  }}
                />
              </div>
              <span className="text-[10px] text-muted-foreground w-7">{subscription.usage_score}%</span>
            </div>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger className="p-1 rounded-md opacity-0 group-hover:opacity-100 hover:bg-muted transition-all">
              <MoreVertical className="h-4 w-4 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setEditOpen(true)}>
                <Edit2 className="h-3.5 w-3.5 mr-2" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={toggleActive}>
                <Power className="h-3.5 w-3.5 mr-2" />
                {subscription.is_active ? "Pause" : "Resume"}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => deleteSubscription(subscription.id)}
              >
                <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </motion.div>

      <EditSubscriptionDialog
        subscription={subscription}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
    </>
  );
};

export default SubscriptionCard;
