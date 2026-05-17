import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  User, MessageSquare, Zap, Activity, 
  TrendingUp, Clock, Star, ShieldCheck, BadgeCheck
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useAuth } from "@/src/context/AuthContext";
import { db } from "@/src/lib/firebase";
import { doc, onSnapshot, collection, query, orderBy, limit } from "firebase/firestore";

export default function Dashboard() {
  const { user, userData } = useAuth();
  const [stats, setStats] = useState({
    totalChats: 0,
    tokensUsed: 0,
    avgResponse: "0.8s",
    status: "Free"
  });
  const [recentChats, setRecentChats] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    setStats(prev => ({
      ...prev,
      status: userData?.isPremium ? "Pro" : "Free"
    }));

    // User profile/stats (redundant now with AuthContext, but keeping for usage tracking if needed)
    const userRef = doc(db, "users", user.uid);
    const unsubscribeUser = onSnapshot(userRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setStats(prev => ({
          ...prev,
          totalChats: data.totalChats || 0,
          tokensUsed: data.tokensUsed || 0
        }));
      }
    });

    // Recent chats
    const chatsRef = collection(db, "users", user.uid, "chats");
    const q = query(chatsRef, orderBy("updatedAt", "desc"), limit(4));
    const unsubscribeChats = onSnapshot(q, (snapshot) => {
      const chatList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setRecentChats(chatList);
    });

    return () => {
      unsubscribeUser();
      unsubscribeChats();
    };
  }, [user]);

  const STATS_DATA = [
    { label: "Total Chats", value: stats.totalChats.toLocaleString(), icon: MessageSquare, color: "text-brand-blue" },
    { label: "AI Tokens Used", value: (stats.tokensUsed / 1000).toFixed(1) + "k", icon: Zap, color: "text-yellow-400" },
    { label: "Avg Response Time", value: stats.avgResponse, icon: Clock, color: "text-brand-purple" },
    { label: "Account Status", value: stats.status, icon: ShieldCheck, color: "text-brand-cyan" },
  ];

  return (
    <div className="pt-24 px-4 pb-12 max-w-7xl mx-auto">
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black mb-2 tracking-tight light:text-slate-900">User Dashboard</h1>
          <p className="text-white/40 light:text-slate-500">Welcome back, {user?.displayName || "Explorer"}. Here's your AI usage overview.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="h-4 w-4 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-500/50" />
          <span className="text-sm font-bold text-green-500 uppercase tracking-widest">Systems Online</span>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {STATS_DATA.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 rounded-[32px] glass border border-white/10"
          >
            <div className={cn("w-10 h-10 rounded-xl bg-white/5 light:bg-black/5 flex items-center justify-center mb-4", stat.color)}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-black mb-1 light:text-slate-900">{stat.value}</div>
            <div className="text-xs uppercase tracking-widest text-white/40 light:text-slate-400 font-bold">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-8 rounded-[40px] glass border border-white/10">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold flex items-center gap-2 light:text-slate-900">
                <Activity className="w-5 h-5 text-brand-blue" /> Recent Conversations
              </h2>
              <button 
                onClick={() => window.location.href='/chat'}
                className="text-sm text-brand-blue font-bold hover:underline"
              >
                View All
              </button>
            </div>
            
            <div className="space-y-4">
              {recentChats.length === 0 ? (
                <div className="text-center py-12 text-white/20 light:text-slate-400 italic">No recent chats found. Start your first AI conversation!</div>
              ) : recentChats.map((chat, i) => (
                <div 
                  key={chat.id} 
                  onClick={() => window.location.href = `/chat`}
                  className="flex items-center justify-between p-4 rounded-2xl bg-white/5 light:bg-black/5 border border-white/5 light:border-black/5 hover:border-brand-blue/30 transition-all group cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-black/50 light:bg-white flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Star className="w-4 h-4 text-brand-purple" />
                    </div>
                    <div>
                      <div className="font-bold text-sm truncate max-w-[200px] md:max-w-md light:text-slate-900">{chat.title}</div>
                      <div className="text-[10px] text-white/30 light:text-slate-400 uppercase tracking-wider">
                        {chat.updatedAt?.toDate().toLocaleDateString() || "Just now"}
                      </div>
                    </div>
                  </div>
                  <div className="text-[10px] font-bold px-3 py-1 rounded-full bg-white/5 light:bg-black/10 border border-white/10 light:border-black/10 text-white/50 light:text-slate-500">
                    {chat.modelId}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* User Profile Summary */}
        <div className="space-y-6">
          <div className="p-8 rounded-[40px] glass border border-white/10 text-center">
            <div className="relative w-24 h-24 mx-auto mb-6">
              <div className="absolute inset-0 gradient-bg rounded-full animate-glow blur-md opacity-50" />
              <div className="relative w-full h-full rounded-full gradient-bg border-4 border-dark-bg light:border-white flex items-center justify-center text-3xl font-black overflow-hidden bg-dark-bg transition-transform hover:scale-105">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="User Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  user?.displayName?.[0] || user?.email?.[0]?.toUpperCase()
                )}
              </div>
            </div>
            <h3 className="text-xl font-bold mb-1 truncate px-2 light:text-slate-900 flex items-center justify-center gap-1">
              {userData?.displayName || user?.displayName || "Explorer"}
              {userData?.isVerified && <BadgeCheck className="w-5 h-5 text-brand-blue" />}
            </h3>
            <p className="text-white/40 light:text-slate-500 text-xs mb-4 uppercase tracking-widest truncate px-2">{user?.email}</p>
            
            {userData?.isPremium ? (
              <div className="p-4 rounded-2xl bg-brand-blue/10 border border-brand-blue/20 text-brand-blue text-sm mb-4">
                Premium Subscription <span className="font-black">Active</span>
                <p className="text-[10px] mt-1 text-brand-blue/70">Unlimited intelligence access</p>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-white/40 text-sm mb-4">
                Free Plan <span className="font-black">Regular User</span>
                <div className="mt-3 space-y-2">
                  <div className="flex justify-between text-[10px] uppercase font-black tracking-widest">
                    <span>Daily Limit</span>
                    <span>{userData?.dailyMessageCount || 0} / 3</span>
                  </div>
                  <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-brand-blue transition-all" 
                      style={{ width: `${Math.min(((userData?.dailyMessageCount || 0) / 3) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
            
            <button 
              onClick={() => window.location.href = '/pricing'}
              className="w-full py-3 rounded-2xl font-bold text-sm bg-white light:bg-black text-black light:text-white hover:bg-white/90 light:hover:bg-black/90 transition-colors"
            >
              {userData?.isPremium ? "Manage Subscription" : "Upgrade Plan"}
            </button>
          </div>

          <div className="p-8 rounded-[40px] glass border border-white/10">
            <h4 className="font-bold mb-6 flex items-center gap-2 light:text-slate-900">
              <TrendingUp className="w-5 h-5 text-brand-cyan" /> Usage Insights
            </h4>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] uppercase font-bold text-white/40 light:text-slate-400">
                  <span>Daily Quota</span>
                  <span>{Math.min(100, Math.round((stats.tokensUsed / 5000) * 100))}%</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 light:bg-black/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-brand-blue rounded-full shadow-lg shadow-brand-blue/50 transition-all duration-1000" 
                    style={{ width: `${Math.min(100, (stats.tokensUsed / 5000) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] uppercase font-bold text-white/40 light:text-slate-400">
                  <span>Knowledge Base</span>
                  <span>45%</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 light:bg-black/5 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-purple w-[45%] rounded-full shadow-lg shadow-brand-purple/50" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

