import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Zap, Crown, Rocket, Star, Copy, Send, CheckCircle, X, CreditCard, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/src/context/AuthContext";
import { db } from "@/src/lib/firebase";
import { doc, getDoc, addDoc, collection } from "firebase/firestore";
import { cn } from "@/src/lib/utils";

const PLANS = [
  {
    name: "Explorer",
    price: "0",
    desc: "Perfect for casual chatting and exploring basic capabilities.",
    features: [
      "Access to standard Gemini models",
      "Standard response time",
      "Basic priority support",
      "3 messages per day",
      "Web-only access"
    ],
    icon: Zap,
    color: "from-blue-500/20 to-cyan-500/20",
    borderColor: "border-blue-500/20",
    buttonText: "Current Plan",
    featured: false
  },
  {
    name: "Pro",
    price: "19",
    desc: "For heavy users looking for speed and advanced logic.",
    features: [
      "Access to all Pro models",
      "2x faster response time",
      "24/7 Priority support",
      "Unlimited daily messages",
      "Premium Verification Badge",
      "API Access (beta)"
    ],
    icon: Crown,
    color: "from-purple-500/20 to-pink-500/20",
    borderColor: "border-purple-500/30",
    buttonText: "Upgrade to Pro",
    featured: true
  },
  {
    name: "Neural Elite",
    price: "49",
    desc: "The ultimate peak of AI intelligence for professionals.",
    features: [
      "Access to Experimental Neural models",
      "Instant response time",
      "Dedicated account manager",
      "White-label capabilities",
      "Custom training data injection",
      "Full API endpoints access"
    ],
    icon: Rocket,
    color: "from-amber-500/20 to-orange-500/20",
    borderColor: "border-amber-500/30",
    buttonText: "Go Elite",
    featured: false
  }
];

export default function Pricing() {
  const { user } = useAuth();
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);
  const [transactionId, setTransactionId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"bkash" | "nagad" | "binance">("bkash");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [userData, setUserData] = useState<any>(null);

  useEffect(() => {
    const fetchConfig = async () => {
      const configDoc = await getDoc(doc(db, "app_config", "main"));
      if (configDoc.exists()) setConfig(configDoc.data());

      if (user) {
        const uDoc = await getDoc(doc(db, "users", user.uid));
        if (uDoc.exists()) setUserData(uDoc.data());
      }
    };
    fetchConfig();
  }, [user]);

  const handleUpgrade = (plan: any) => {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    setSelectedPlan(plan);
    setShowPayModal(true);
  };

  const submitPayment = async () => {
    if (!transactionId || !user) return;
    setIsSubmitting(true);
    try {
      console.log("Submitting payment request for user:", user.uid);
      const paymentData = {
        userId: user.uid,
        email: user.email,
        planName: selectedPlan.name,
        amount: selectedPlan.price,
        method: paymentMethod,
        transactionId,
        status: "pending",
        createdAt: new Date()
      };
      const docRef = await addDoc(collection(db, "payments"), paymentData);
      console.log("Payment submitted successfully with ID:", docRef.id);
      setSubmitSuccess(true);
      setTimeout(() => {
        setShowPayModal(false);
        setSubmitSuccess(false);
        setTransactionId("");
      }, 3000);
    } catch (error) {
      console.error("Payment error:", error);
      alert("Failed to submit. Please check your connection.");
    }
    setIsSubmitting(false);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Number copied to clipboard!");
  };

  return (
    <div className="pt-32 px-4 pb-20 max-w-7xl mx-auto min-h-screen">
      <div className="text-center mb-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-brand-blue/30 bg-brand-blue/10 text-brand-blue text-[10px] font-black uppercase tracking-widest mb-4"
        >
          <Star className="w-3 h-3" /> Pricing Plans
        </motion.div>
        <h1 className="text-4xl md:text-6xl font-black mb-4 light:text-slate-900 tracking-tighter">ELITE PLANS FOR ELITE USERS</h1>
        <p className="text-white/40 light:text-slate-500 max-w-2xl mx-auto font-medium">Choose the intelligence level that scales with your ambition.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
        {PLANS.map((plan, i) => (
          <motion.div
            key={plan.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={cn(
              "relative p-8 rounded-[40px] glass border transition-all flex flex-col h-full group hover:bg-white/[0.02]",
              plan.borderColor,
              userData?.isPremium && plan.name === "Pro" && "border-brand-blue shadow-2xl shadow-brand-blue/10"
            )}
          >
            {plan.featured && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full gradient-bg text-[10px] font-black uppercase tracking-widest shadow-xl">
                Most Popular
              </div>
            )}
            
            {userData?.isPremium && plan.name === "Pro" && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-green-500 text-[10px] font-black uppercase tracking-widest shadow-xl text-white">
                Active Plan
              </div>
            )}

            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${plan.color} flex items-center justify-center mb-8 shadow-2xl`}>
              <plan.icon className="w-7 h-7 text-white" />
            </div>

            <h3 className="text-2xl font-black mb-2 light:text-slate-900">{plan.name}</h3>
            <div className="flex items-baseline gap-1 mb-4">
              <span className="text-4xl font-black light:text-slate-900">${plan.name === "Pro" ? (config?.premiumPrice || plan.price) : plan.price}</span>
              <span className="text-white/40 light:text-slate-500 font-bold uppercase tracking-widest text-[10px]">/ month</span>
            </div>
            <p className="text-sm text-white/40 light:text-slate-500 mb-8 font-medium">{plan.desc}</p>

            <div className="space-y-4 mb-12 flex-1">
              {plan.features.map((feature) => (
                <div key={feature} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-brand-blue/20 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-brand-blue" />
                  </div>
                  <span className="text-sm text-white/60 light:text-slate-600 font-medium leading-tight">{feature}</span>
                </div>
              ))}
            </div>

            <button
              disabled={plan.name === "Explorer" || (userData?.isPremium && plan.name === "Pro")}
              onClick={() => handleUpgrade(plan)}
              className={cn(
                "w-full py-4 rounded-2xl font-black uppercase tracking-widest text-sm text-center transition-all",
                plan.featured 
                  ? "gradient-bg shadow-xl shadow-brand-blue/20 hover:scale-[1.02] active:scale-95" 
                  : "bg-white/5 light:bg-black/5 hover:bg-white/10 light:hover:bg-black/10 border border-white/10",
                (userData?.isPremium && plan.name === "Pro") && "opacity-50 cursor-default bg-green-500/20 text-green-500 border-green-500/30"
              )}
            >
              {userData?.isPremium && plan.name === "Pro" ? "Current Plan" : plan.buttonText}
            </button>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showPayModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPayModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg glass border border-white/10 rounded-[40px] p-8 shadow-2xl overflow-hidden"
            >
              <button 
                onClick={() => setShowPayModal(false)}
                className="absolute top-6 right-6 p-2 rounded-xl hover:bg-white/5 transition-colors text-white/40"
              >
                <X />
              </button>

              <div className="mb-8">
                <div className="w-12 h-12 rounded-2xl gradient-bg flex items-center justify-center mb-4">
                  <CreditCard className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-black tracking-tight mb-2">Upgrade to {selectedPlan?.name}</h2>
                <p className="text-white/40 text-sm font-medium italic">Complete payment and submit your transaction ID to upgrade.</p>
              </div>

              <div className="space-y-6">
                <div className="flex gap-2 p-1 rounded-2xl bg-white/5 border border-white/5">
                  {(['bkash', 'nagad', 'binance'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setPaymentMethod(m)}
                      className={cn(
                        "flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                        paymentMethod === m ? "gradient-bg text-white shadow-lg" : "text-white/40 hover:text-white"
                      )}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                <div className="p-6 rounded-3xl bg-white/5 border border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-white/30">{paymentMethod} Number:</span>
                    <button 
                      onClick={() => copyToClipboard(config?.[`${paymentMethod}Number`] || config?.[paymentMethod === 'binance' ? 'binanceAddress' : `${paymentMethod}Number`] || "Not Set")}
                      className="flex items-center gap-2 text-brand-blue text-[10px] font-black uppercase tracking-widest hover:underline"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </button>
                  </div>
                  <div className="text-lg font-mono font-bold tracking-wider">
                    {config?.[`${paymentMethod}Number`] || config?.[paymentMethod === 'binance' ? 'binanceAddress' : `${paymentMethod}Number`] || "Gateway Unset"}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/30 px-1">Transaction ID</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="Paste your transaction ID here"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none focus:border-brand-blue/50 transition-all font-mono"
                    />
                  </div>
                </div>

                <button 
                  onClick={submitPayment}
                  disabled={!transactionId || isSubmitting || submitSuccess}
                  className={cn(
                    "w-full py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-3 transition-all",
                    submitSuccess ? "bg-green-500 shadow-green-500/20" : "gradient-bg"
                  )}
                >
                  {isSubmitting ? <RefreshCw className="w-5 h-5 animate-spin" /> : 
                   submitSuccess ? <><CheckCircle className="w-5 h-5" /> Submitted!</> : 
                   <><Send className="w-5 h-5" /> Submit Request</>}
                </button>
                
                {submitSuccess && (
                  <p className="text-[10px] text-green-400 font-bold text-center uppercase tracking-widest animate-pulse">
                    Please wait while an admin approves your request.
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
