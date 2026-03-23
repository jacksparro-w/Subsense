import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Sparkles, CreditCard, BarChart3, Bell, Shield, ArrowRight,
  TrendingDown, CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: CreditCard,
    title: "Track Every Subscription",
    description: "See all your recurring charges in one place. Never forget a renewal again.",
  },
  {
    icon: BarChart3,
    title: "Spending Analytics",
    description: "Visualise monthly and yearly spend by category with beautiful charts.",
  },
  {
    icon: Bell,
    title: "Renewal Alerts",
    description: "Get notified 7, 3, and 1 day before any subscription renews.",
  },
  {
    icon: Sparkles,
    title: "AI Insights",
    description: "Rule-based and LLM-powered recommendations to cut wasteful spending.",
  },
  {
    icon: TrendingDown,
    title: "Usage Tracking",
    description: "Rate how much you use each service and spot low-value subscriptions fast.",
  },
  {
    icon: Shield,
    title: "Your Data, Your Server",
    description: "Self-hosted FastAPI + PostgreSQL backend. No third-party SaaS lock-in.",
  },
];

const Landing = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg gradient-primary flex items-center justify-center">
              <Sparkles className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">SubSense</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/auth">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link to="/auth?signup=true">
              <Button size="sm" className="gradient-primary text-primary-foreground">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-4 py-24 text-center">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-medium px-3 py-1.5 rounded-full mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered Subscription Manager
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
            Stop overpaying for<br />
            <span className="bg-gradient-to-r from-primary to-violet-500 bg-clip-text text-transparent">
              subscriptions you forget
            </span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
            SubSense tracks all your recurring payments, alerts you before renewals,
            and uses AI to find savings — all on your own self-hosted backend.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3 flex-wrap">
            <Link to="/auth?signup=true">
              <Button size="lg" className="gradient-primary text-primary-foreground gap-2 px-8">
                Start for Free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/auth">
              <Button size="lg" variant="outline" className="px-8">Sign In</Button>
            </Link>
          </div>
        </motion.div>

        {/* Social proof */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="mt-10 flex items-center justify-center gap-6 text-sm text-muted-foreground">
          {["Open source", "Self-hosted", "No vendor lock-in"].map(label => (
            <span key={label} className="flex items-center gap-1.5">
              <CheckCircle className="h-4 w-4 text-success" />
              {label}
            </span>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 pb-24">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature, i) => (
            <motion.div key={feature.title}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.07 }}
              className="glass-card p-5 hover:border-primary/30 transition-colors group">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="h-4.5 w-4.5 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-1.5">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border">
        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">Ready to take control?</h2>
          <p className="text-muted-foreground mb-8">
            Create a free account and connect your own backend in minutes.
          </p>
          <Link to="/auth?signup=true">
            <Button size="lg" className="gradient-primary text-primary-foreground gap-2 px-10">
              Get Started <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            SubSense
          </span>
          <span>FastAPI · PostgreSQL · React</span>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
