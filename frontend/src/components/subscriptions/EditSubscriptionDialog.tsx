import { useState, useEffect } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useSubscriptions } from "@/contexts/SubscriptionContext";
import { Subscription, CATEGORIES, BillingCycle, SubscriptionCategory } from "@/types/subscription";

interface Props {
  subscription: Subscription;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const EditSubscriptionDialog = ({ subscription, open, onOpenChange }: Props) => {
  const { updateSubscription } = useSubscriptions();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    cost: "",
    billing_cycle: "monthly" as BillingCycle,
    renewal_date: "",
    category: "SaaS" as SubscriptionCategory,
    notes: "",
  });

  useEffect(() => {
    if (subscription) {
      setForm({
        name: subscription.name,
        cost: subscription.cost.toString(),
        billing_cycle: subscription.billing_cycle,
        renewal_date: subscription.renewal_date,
        category: subscription.category as SubscriptionCategory,
        notes: subscription.notes || "",
      });
    }
  }, [subscription]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.cost || !form.renewal_date) return;
    setSaving(true);
    await updateSubscription(subscription.id, {
      name: form.name,
      cost: parseFloat(form.cost),
      billing_cycle: form.billing_cycle,
      renewal_date: form.renewal_date,
      category: form.category,
      notes: form.notes,
    });
    setSaving(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>Edit Subscription</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Cost ($)</Label>
              <Input type="number" step="0.01" value={form.cost}
                onChange={e => setForm({ ...form, cost: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label>Billing Cycle</Label>
              <Select value={form.billing_cycle}
                onValueChange={v => setForm({ ...form, billing_cycle: v as BillingCycle })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Renewal Date</Label>
              <Input type="date" value={form.renewal_date}
                onChange={e => setForm({ ...form, renewal_date: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.category}
                onValueChange={v => setForm({ ...form, category: v as SubscriptionCategory })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} />
          </div>
          <Button type="submit" disabled={saving} className="w-full gradient-primary text-primary-foreground">
            {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Save Changes
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditSubscriptionDialog;
