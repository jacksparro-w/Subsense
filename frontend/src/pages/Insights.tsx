import { useState, useRef, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { aiApi, AIInsight } from "@/lib/api";
import { useSubscriptions } from "@/contexts/SubscriptionContext";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { Sparkles, Send, Bot, User, TrendingDown, AlertCircle, Info, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Message { role: "user" | "assistant"; content: string; }

const iconMap = { saving: TrendingDown, warning: AlertCircle, info: Info };
const colorMap = {
  saving: "text-success bg-success/10 border-success/20",
  warning: "text-warning bg-warning/10 border-warning/20",
  info: "text-info bg-info/10 border-info/20",
};

const Insights = () => {
  const { user } = useAuth();
  const { subscriptions } = useSubscriptions();
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [insightsLoading, setInsightsLoading] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    aiApi.getInsights().then(setInsights).catch(() => {}).finally(() => setInsightsLoading(false));
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || chatLoading) return;
    const userMsg: Message = { role: "user", content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setChatLoading(true);

    // Build context for AI
    const systemContext = subscriptions.length > 0
      ? `The user has these subscriptions: ${subscriptions.map(s =>
          `${s.name} ($${s.cost}/${s.billing_cycle}, ${s.category}, renews ${s.renewal_date})`
        ).join("; ")}.`
      : "The user has no subscriptions yet.";

    const apiMessages = [
      { role: "user" as const, content: `[Context: ${systemContext}] ${userMsg.content}` },
    ];

    try {
      const res = await aiApi.chat(apiMessages);
      if (!res.ok) throw new Error("Chat failed");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";
      setMessages(prev => [...prev, { role: "assistant", content: "" }]);

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6).trim();
              if (data === "[DONE]") continue;
              try {
                const json = JSON.parse(data);
                const delta = json.choices?.[0]?.delta?.content || "";
                assistantText += delta;
                setMessages(prev => {
                  const updated = [...prev];
                  updated[updated.length - 1] = { role: "assistant", content: assistantText };
                  return updated;
                });
              } catch {}
            }
          }
        }
      }
    } catch {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "Sorry, I couldn't connect to the AI service. Make sure GEMINI_API_KEY is set on the backend.",
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">AI Insights</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Smart recommendations and chat assistant</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Insights panel */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5 space-y-3">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <h2 className="font-semibold text-foreground">Recommendations</h2>
            </div>
            {insightsLoading ? (
              <div className="py-8 flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : insights.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                Add subscriptions to get personalized insights
              </p>
            ) : (
              insights.map((insight, i) => {
                const Icon = iconMap[insight.type] || Info;
                return (
                  <motion.div key={insight.id}
                    initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className={`flex gap-3 p-3 rounded-lg border ${colorMap[insight.type] || colorMap.info}`}
                  >
                    <Icon className="h-4 w-4 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium">{insight.title}</p>
                      <p className="text-xs opacity-80 mt-0.5">{insight.description}</p>
                      {insight.potential_saving && (
                        <p className="text-xs font-semibold mt-1">
                          Save ${Number(insight.potential_saving).toFixed(2)}/mo
                        </p>
                      )}
                    </div>
                  </motion.div>
                );
              })
            )}
          </motion.div>

          {/* Chat panel */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }} className="glass-card flex flex-col" style={{ height: "480px" }}>
            <div className="flex items-center gap-2 p-4 border-b border-border">
              <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
                <Bot className="h-4 w-4 text-primary-foreground" />
              </div>
              <div>
                <h2 className="font-semibold text-foreground text-sm">AI Assistant</h2>
                <p className="text-xs text-muted-foreground">Ask about your subscriptions</p>
              </div>
            </div>

            <ScrollArea className="flex-1 p-4">
              {messages.length === 0 && (
                <div className="text-center py-8">
                  <Sparkles className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Ask me about your subscriptions!</p>
                  <div className="mt-4 flex flex-wrap gap-2 justify-center">
                    {[
                      "What's my total monthly spend?",
                      "Which subscriptions should I cancel?",
                      "How can I save money?",
                    ].map(q => (
                      <button key={q} onClick={() => setInput(q)}
                        className="text-xs bg-muted px-3 py-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors">
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="space-y-4">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex gap-2 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                    <div className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 ${
                      msg.role === "user" ? "bg-primary/10" : "gradient-primary"}`}>
                      {msg.role === "user"
                        ? <User className="h-3.5 w-3.5 text-primary" />
                        : <Bot className="h-3.5 w-3.5 text-primary-foreground" />}
                    </div>
                    <div className={`max-w-[80%] rounded-xl px-3 py-2 text-sm ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground"}`}>
                      {msg.content || <span className="animate-pulse">▌</span>}
                    </div>
                  </div>
                ))}
              </div>
              <div ref={messagesEndRef} />
            </ScrollArea>

            <div className="p-3 border-t border-border flex gap-2">
              <Input value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && sendMessage()}
                placeholder="Ask about your subscriptions..." className="text-sm"
                disabled={chatLoading} />
              <Button onClick={sendMessage} disabled={chatLoading || !input.trim()} size="icon"
                className="gradient-primary text-primary-foreground shrink-0">
                {chatLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Insights;
