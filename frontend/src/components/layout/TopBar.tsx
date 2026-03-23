import { useState, useEffect } from "react";
import { Bell, Menu, Search, Sparkles } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import AppSidebar from "./AppSidebar";
import { useAuth } from "@/contexts/AuthContext";
import { notificationApi } from "@/lib/api";
import type { Notification } from "@/lib/api";

const TopBar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);

  const initials = user?.display_name
    ? user.display_name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : user?.email?.charAt(0).toUpperCase() || "?";

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const fetchNotifs = async () => {
    try {
      const data = await notificationApi.list();
      setNotifications(data);
    } catch {}
  };

  useEffect(() => {
    if (user) fetchNotifs();
  }, [user]);

  const markAsRead = async (id: number) => {
    await notificationApi.markRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const markAllRead = async () => {
    await notificationApi.markAllRead();
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border">
      <div className="flex items-center justify-between h-14 px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-64">
              <AppSidebar className="flex" />
            </SheetContent>
          </Sheet>
          <Link to="/" className="lg:hidden flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg gradient-primary flex items-center justify-center">
              <Sparkles className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">SubSense</span>
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-2 bg-muted rounded-lg px-3 py-1.5 w-80">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            type="text" placeholder="Search subscriptions..."
            className="bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground w-full"
          />
        </div>

        <div className="flex items-center gap-2">
          <Popover open={notifOpen} onOpenChange={setNotifOpen}>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive" />
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0">
              <div className="flex items-center justify-between px-4 py-3">
                <h3 className="text-sm font-semibold text-foreground">Notifications</h3>
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="text-xs text-primary hover:underline">
                    Mark all read
                  </button>
                )}
              </div>
              <Separator />
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center">
                    <Bell className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No notifications yet</p>
                  </div>
                ) : (
                  notifications.map(n => (
                    <button key={n.id}
                      onClick={() => { markAsRead(n.id); setNotifOpen(false); navigate("/notifications"); }}
                      className={`w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors border-b border-border last:border-0 ${!n.is_read ? "bg-primary/5" : ""}`}
                    >
                      <div className="flex items-start gap-2">
                        {!n.is_read && <span className="mt-1.5 h-2 w-2 rounded-full bg-primary shrink-0" />}
                        <div className={!n.is_read ? "" : "ml-4"}>
                          <p className="text-sm font-medium text-foreground line-clamp-1">{n.title}</p>
                          <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{n.message}</p>
                          <p className="text-[10px] text-muted-foreground mt-1">{timeAgo(n.created_at)}</p>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
              <Separator />
              <Link to="/notifications" onClick={() => setNotifOpen(false)}
                className="block text-center text-xs text-primary py-2.5 hover:underline">
                View all notifications
              </Link>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <button className="focus:outline-none rounded-full ring-2 ring-transparent hover:ring-primary/30 transition-all">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user?.avatar_url || ""} />
                  <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-56 p-0">
              <div className="px-4 py-3">
                <p className="text-sm font-semibold text-foreground">{user?.display_name || "User"}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
              <Separator />
              <div className="py-1">
                <button onClick={() => navigate("/settings")}
                  className="w-full text-left px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors">
                  Profile & Settings
                </button>
                <button onClick={() => navigate("/notifications")}
                  className="w-full text-left px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors">
                  Notifications
                  {unreadCount > 0 && (
                    <span className="ml-2 text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </button>
              </div>
              <Separator />
              <div className="py-1">
                <button onClick={signOut}
                  className="w-full text-left px-4 py-2 text-sm text-destructive hover:bg-muted transition-colors">
                  Sign Out
                </button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
