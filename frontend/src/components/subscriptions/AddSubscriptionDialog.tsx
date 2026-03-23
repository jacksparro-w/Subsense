import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";
import { useSubscriptions } from "@/contexts/SubscriptionContext";
import { CATEGORIES, BillingCycle, SubscriptionCategory } from "@/types/subscription";

const AddSubscriptionDialog = () => {
  const { addSubscription } = useSubscriptions();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    cost: "",
    billing_cycle: "monthly" as BillingCycle,
    renewal_date: "",
    category: "SaaS" as SubscriptionCategory,
    notes: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.cost || !form.renewal_date) return;
    addSubscription({
      name: form.name,
      cost: parseFloat(form.cost),
      billing_cycle: form.billing_cycle,
      renewal_date: form.renewal_date,
      category: form.category,
      notes: form.notes,
      is_active: true,
      usage_score: 50,
    });
    setForm({ name: "", cost: "", billing_cycle: "monthly", renewal_date: "", category: "SaaS", notes: "" });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gradient-primary text-primary-foreground gap-2">
          <Plus className="h-4 w-4" />
          Add Subscription
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Subscription</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" placeholder="e.g., Netflix" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Cost ($)</Label>
              <Input type="number" step="0.01" placeholder="9.99" value={form.cost}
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
            <Label>Notes (optional)</Label>
            <Textarea placeholder="Any notes..." value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} />
          </div>
          <Button type="submit" className="w-full gradient-primary text-primary-foreground">
            Add Subscription
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddSubscriptionDialog;
