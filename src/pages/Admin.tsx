import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Users, Settings, Database, Shield, Ban, Check, 
  Trash2, Search, Filter, Key, MessageSquare, 
  Save, AlertCircle, RefreshCw, Plus, CreditCard, Star
} from "lucide-react";
import { useAuth } from "@/src/context/AuthContext";
import { Navigate } from "react-router-dom";
import { db } from "@/src/lib/firebase";
import { 
  collection, getDocs, doc, updateDoc, setDoc, getDoc, query, orderBy, serverTimestamp 
} from "firebase/firestore";
import { cn } from "@/src/lib/utils";

import { handleFirestoreError, OperationType } from "@/src/lib/firebaseUtils";

const ADMIN_EMAIL = "mdkawsarforazi.biz@gmail.com";

export default function Admin() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"users" | "config" | "training" | "payments">("users");
  const [users, setUsers] = useState<any[]>([]);
  const [apiKeyConfig, setApiKeyConfig] = useState({
    geminiKey: "",
    openRouterKey: "",
    activeModel: "gemini-pro",
    stripeKey: "",
    bkashNumber: "",
    nagadNumber: "",
    binanceAddress: "",
    premiumPrice: "19"
  });
  const [payments, setPayments] = useState<any[]>([]);
  const [trainingData, setTrainingData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newTraining, setNewTraining] = useState({ question: "", answer: "" });

  const ADMIN_UID = "nKWRhV4OLuQeeN6xGRRbpylPyuu1";

  // Safety check: redirect non-admins
  const isAdminUser = user && (
    user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() || 
    user.uid === ADMIN_UID
  );

  if (!user || !isAdminUser) {
    return <Navigate to="/" />;
  }

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setIsLoading(true);
    console.log("Fetching data for tab:", activeTab);
    try {
      if (activeTab === "users") {
        const path = "users";
        try {
          const snapshot = await getDocs(collection(db, path));
          console.log("Users fetched:", snapshot.size);
          setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (error) {
          console.error("Users list error:", error);
          handleFirestoreError(error, OperationType.LIST, path);
        }
      } else if (activeTab === "config") {
        const path = "app_config/main";
        try {
          const configDoc = await getDoc(doc(db, "app_config", "main"));
          if (configDoc.exists()) {
            console.log("Config fetched:", configDoc.data());
            setApiKeyConfig(configDoc.data() as any);
          } else {
            console.log("No config document found.");
          }
        } catch (error) {
          console.error("Config get error:", error);
          handleFirestoreError(error, OperationType.GET, path);
        }
      } else if (activeTab === "training") {
        const path = "training_data";
        try {
          const snapshot = await getDocs(query(collection(db, path), orderBy("createdAt", "desc")));
          setTrainingData(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (error) {
          handleFirestoreError(error, OperationType.LIST, path);
        }
      } else if (activeTab === "payments") {
        const path = "payments";
        try {
          const snapshot = await getDocs(query(collection(db, path), orderBy("createdAt", "desc")));
          console.log("Payments fetched:", snapshot.size);
          setPayments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (error) {
          console.error("Payments list error:", error);
          handleFirestoreError(error, OperationType.LIST, path);
        }
      }
    } catch (error) {
      console.error("Panel error scope:", error);
    }
    setIsLoading(false);
  };

  const toggleUserBan = async (userId: string, currentStatus: boolean) => {
    const path = `users/${userId}`;
    try {
      await updateDoc(doc(db, "users", userId), { isBanned: !currentStatus });
      fetchData();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const saveConfig = async () => {
    const path = "app_config/main";
    try {
      await setDoc(doc(db, "app_config", "main"), {
        ...apiKeyConfig,
        updatedAt: serverTimestamp()
      }, { merge: true });
      alert("Configuration saved successfully!");
      fetchData(); // Refresh state
    } catch (error) {
      console.error("Config save error:", error);
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const approvePayment = async (payment: any) => {
    try {
      // 1. Update user to premium
      await updateDoc(doc(db, "users", payment.userId), {
        isPremium: true,
        isVerified: true,
        updatedAt: serverTimestamp()
      });
      // 2. Mark payment as approved
      await updateDoc(doc(db, "payments", payment.id), {
        status: "approved",
        updatedAt: serverTimestamp()
      });
      alert("Subscription approved!");
      fetchData();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, "payments/users");
    }
  };

  const rejectPayment = async (paymentId: string) => {
    try {
      await updateDoc(doc(db, "payments", paymentId), {
        status: "rejected",
        updatedAt: serverTimestamp()
      });
      fetchData();
    } catch (error) {
       handleFirestoreError(error, OperationType.UPDATE, "payments");
    }
  };

  const addTrainingData = async () => {
    if (!newTraining.question || !newTraining.answer) return;
    const path = "training_data";
    try {
      const newDocRef = doc(collection(db, path));
      await setDoc(newDocRef, {
        ...newTraining,
        createdAt: serverTimestamp()
      });
      setNewTraining({ question: "", answer: "" });
      fetchData();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  return (
    <div className="pt-24 px-4 pb-12 max-w-7xl mx-auto min-h-screen">
      <header className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 text-red-500 text-[10px] font-black uppercase tracking-widest mb-2 border border-red-500/20">
            <Shield className="w-3 h-3" /> System Administrator
          </div>
          <h1 className="text-4xl font-black light:text-slate-900 tracking-tighter">OENTRIX PANEL</h1>
        </div>
        
        <div className="flex items-center gap-2 bg-white/5 light:bg-black/5 p-1 rounded-2xl border border-white/10">
          <button 
            onClick={() => setActiveTab("users")}
            className={cn(
              "px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
              activeTab === "users" ? "gradient-bg text-white shadow-lg" : "text-white/40 light:text-slate-500"
            )}
          >
            Users
          </button>
          <button 
            onClick={() => setActiveTab("config")}
            className={cn(
              "px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
              activeTab === "config" ? "gradient-bg text-white shadow-lg" : "text-white/40 light:text-slate-500"
            )}
          >
            Config
          </button>
          <button 
            onClick={() => setActiveTab("training")}
            className={cn(
              "px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
              activeTab === "training" ? "gradient-bg text-white shadow-lg" : "text-white/40 light:text-slate-500"
            )}
          >
            Training
          </button>
          <button 
            onClick={() => setActiveTab("payments")}
            className={cn(
              "px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
              activeTab === "payments" ? "gradient-bg text-white shadow-lg" : "text-white/40 light:text-slate-500"
            )}
          >
            Payments
          </button>
        </div>
      </header>

      <main>
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <RefreshCw className="w-8 h-8 animate-spin text-brand-blue" />
          </div>
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {activeTab === "users" && (
              <div className="glass border border-white/10 light:border-black/5 rounded-[40px] overflow-hidden">
                <div className="p-6 border-b border-white/10 flex items-center justify-between">
                  <div className="relative w-full max-w-sm">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                    <input 
                      type="text" 
                      placeholder="Search users..." 
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm outline-none"
                    />
                  </div>
                  <button onClick={fetchData} className="p-3 rounded-xl hover:bg-white/5 transition-colors">
                    <RefreshCw className="w-5 h-5 text-white/40" />
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/5 text-[10px] uppercase font-black tracking-widest text-white/30">
                        <th className="px-8 py-4">User</th>
                        <th className="px-8 py-4">Email</th>
                        <th className="px-8 py-4">Status</th>
                        <th className="px-8 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.length === 0 ? (
                        <tr><td colSpan={4} className="px-8 py-12 text-center text-white/20">No users found.</td></tr>
                      ) : (
                        users.map((u) => (
                          <tr key={u.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                            <td className="px-8 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-[10px] font-bold">
                                  {u.displayName?.[0] || "U"}
                                </div>
                                <span className="font-bold light:text-slate-900">{u.displayName || "Unknown User"}</span>
                              </div>
                            </td>
                            <td className="px-8 py-4 text-white/50 light:text-slate-500 font-medium">{u.email}</td>
                            <td className="px-8 py-4">
                              <span className={cn(
                                "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                u.isBanned ? "bg-red-500/20 text-red-500" : "bg-green-500/20 text-green-500"
                              )}>
                                {u.isBanned ? "Banned" : "Active"}
                              </span>
                            </td>
                            <td className="px-8 py-4 text-right space-x-2">
                              <button 
                                onClick={() => toggleUserBan(u.id, u.isBanned)}
                                className={cn(
                                  "p-2 rounded-lg transition-colors",
                                  u.isBanned ? "text-green-400 hover:bg-green-500/10" : "text-red-400 hover:bg-red-500/10"
                                )}
                              >
                                {u.isBanned ? <Check size={18} /> : <Ban size={18} />}
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "config" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="glass border border-white/10 rounded-[40px] p-8 space-y-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Key className="w-6 h-6 text-brand-blue" />
                    <h3 className="text-xl font-bold">API Credentials</h3>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/30">Gemini Key</label>
                    <input 
                      type="password" 
                      value={apiKeyConfig.geminiKey}
                      onChange={(e) => setApiKeyConfig({...apiKeyConfig, geminiKey: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/30">OpenRouter Key</label>
                    <input 
                      type="password"
                      value={apiKeyConfig.openRouterKey}
                      onChange={(e) => setApiKeyConfig({...apiKeyConfig, openRouterKey: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none"
                    />
                  </div>
                  <button 
                    onClick={saveConfig}
                    className="w-full py-4 rounded-2xl gradient-bg font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl"
                  >
                    <Save className="w-5 h-5" /> Save Configuration
                  </button>
                </div>

                <div className="glass border border-white/10 rounded-[40px] p-8 space-y-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Settings className="w-6 h-6 text-brand-purple" />
                    <h3 className="text-xl font-bold">System Status</h3>
                  </div>
                  <div className="p-6 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold">Neural Engine Status</div>
                      <div className="text-xs text-green-400">All systems operational</div>
                    </div>
                    <div className="w-4 h-4 rounded-full bg-green-500 animate-pulse" />
                  </div>
                  <div className="p-6 rounded-3xl bg-white/5 border border-white/10 space-y-4">
                    <div className="text-sm font-bold">Default AI Model</div>
                    <select 
                      value={apiKeyConfig.activeModel}
                      onChange={(e) => setApiKeyConfig({...apiKeyConfig, activeModel: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm"
                    >
                      <option value="gemini-pro">Gemini Pro 1.5</option>
                      <option value="openai/gpt-4o">GPT-4o</option>
                      <option value="anthropic/claude-3-opus">Claude 3 Opus</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "training" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-4 glass border border-white/10 rounded-[40px] p-8 h-fit space-y-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Plus className="w-6 h-6 text-brand-blue" />
                    <h3 className="text-xl font-bold">Add Train Data</h3>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/30">User Inquiry / Prompt</label>
                    <textarea 
                      value={newTraining.question}
                      onChange={(e) => setNewTraining({...newTraining, question: e.target.value})}
                      rows={3} 
                      className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm resize-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/30">AI Target Response</label>
                    <textarea 
                      value={newTraining.answer}
                      onChange={(e) => setNewTraining({...newTraining, answer: e.target.value})}
                      rows={5} 
                      className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm resize-none"
                    />
                  </div>
                  <button 
                    onClick={addTrainingData}
                    className="w-full py-4 rounded-2xl gradient-bg font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-3"
                  >
                    <Database className="w-5 h-5" /> Train Model
                  </button>
                  <p className="text-[10px] text-white/30 text-center font-bold">
                    Custom data will be injected into AI context.
                  </p>
                </div>

                <div className="lg:col-span-8 glass border border-white/10 rounded-[40px] p-8">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-bold flex items-center gap-3">
                      <Database className="w-6 h-6 text-brand-purple" /> Knowledge Base
                    </h3>
                  </div>
                  <div className="space-y-4">
                    {trainingData.length === 0 ? (
                      <div className="py-12 text-center text-white/20 font-bold italic">No training data yet.</div>
                    ) : (
                      trainingData.map((t) => (
                        <div key={t.id} className="p-6 rounded-3xl bg-white/5 border border-white/10 group">
                          <div className="flex items-start justify-between mb-4">
                            <div className="text-sm font-black text-brand-blue uppercase tracking-widest">User Case</div>
                            <button className="opacity-0 group-hover:opacity-100 p-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-all">
                              <Trash2 size={16} />
                            </button>
                          </div>
                          <p className="text-sm text-white/60 mb-4 bg-black/20 p-4 rounded-xl italic">"{t.question}"</p>
                          <div className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-2">Neural Answer</div>
                          <p className="text-sm font-medium light:text-slate-900">{t.answer}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "payments" && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="glass border border-white/10 rounded-[40px] p-8 space-y-6">
                    <div className="flex items-center gap-3 mb-4">
                      <CreditCard className="w-6 h-6 text-brand-cyan" />
                      <h3 className="text-xl font-bold">Payment Methods</h3>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-white/30">Stripe Public Key</label>
                      <input 
                        type="text" 
                        value={apiKeyConfig.stripeKey}
                        onChange={(e) => setApiKeyConfig({...apiKeyConfig, stripeKey: e.target.value})}
                        placeholder="pk_test_..."
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-white/30">bKash</label>
                        <input type="text" value={apiKeyConfig.bkashNumber} onChange={(e) => setApiKeyConfig({...apiKeyConfig, bkashNumber: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-white/30">Nagad</label>
                        <input type="text" value={apiKeyConfig.nagadNumber} onChange={(e) => setApiKeyConfig({...apiKeyConfig, nagadNumber: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs outline-none" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-white/30">Binance ID/Address</label>
                      <input type="text" value={apiKeyConfig.binanceAddress} onChange={(e) => setApiKeyConfig({...apiKeyConfig, binanceAddress: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs outline-none" />
                    </div>
                    <button onClick={saveConfig} className="w-full py-4 rounded-2xl gradient-bg font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl">
                      <Save className="w-5 h-5" /> Save Gateway Settings
                    </button>
                  </div>

                  <div className="glass border border-white/10 rounded-[40px] p-8 space-y-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Star className="w-6 h-6 text-amber-400" />
                      <h3 className="text-xl font-bold">Subscription Pricing</h3>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-white/30">Premium Monthly Price ($)</label>
                      <input type="number" value={apiKeyConfig.premiumPrice} onChange={(e) => setApiKeyConfig({...apiKeyConfig, premiumPrice: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none" />
                    </div>
                  </div>
                </div>

                <div className="glass border border-white/10 rounded-[40px] p-8">
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
                    <RefreshCw className="w-6 h-6 text-brand-blue" /> User Subscription Requests
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-white/5 text-[10px] uppercase font-black tracking-widest text-white/30">
                          <th className="px-4 py-4">User</th>
                          <th className="px-4 py-4">Method</th>
                          <th className="px-4 py-4">Transaction ID</th>
                          <th className="px-4 py-4">Status</th>
                          <th className="px-4 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {payments.length === 0 ? (
                          <tr><td colSpan={5} className="px-4 py-12 text-center text-white/20 font-bold italic">No requests.</td></tr>
                        ) : (
                          payments.map((p) => (
                            <tr key={p.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                              <td className="px-4 py-4">
                                <span className="font-bold block text-sm">{p.email || "Unknown"}</span>
                                <span className="text-[10px] text-white/30 uppercase">{p.userId}</span>
                              </td>
                              <td className="px-4 py-4">
                                <span className="px-2 py-1 rounded bg-white/5 text-[10px] font-black uppercase tracking-widest">{p.method}</span>
                              </td>
                              <td className="px-4 py-4 font-mono text-xs">{p.transactionId}</td>
                              <td className="px-4 py-4">
                                <span className={cn(
                                  "px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                  p.status === "pending" ? "bg-amber-400/20 text-amber-400" : 
                                  p.status === "approved" ? "bg-green-500/20 text-green-500" : "bg-red-500/20 text-red-500"
                                )}>
                                  {p.status}
                                </span>
                              </td>
                              <td className="px-4 py-4 text-right space-x-2">
                                {p.status === "pending" && (
                                  <>
                                    <button onClick={() => approvePayment(p)} className="p-2 rounded-lg text-green-400 hover:bg-green-500/10"><Check size={18} /></button>
                                    <button onClick={() => rejectPayment(p.id)} className="p-2 rounded-lg text-red-400 hover:bg-red-500/10"><Ban size={18} /></button>
                                  </>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
}
