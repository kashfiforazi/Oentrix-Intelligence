import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { 
  Bot, Zap, Shield, Cpu, ArrowRight, MessageCircle, 
  Sparkles, Globe, Brain, Layers, Crown, Activity
} from "lucide-react";

const FEATURES = [
  {
    icon: Brain,
    title: "Neural Core V3",
    desc: "Advanced logic processing powered by deep neural networks for human-like reasoning.",
    color: "from-blue-500 to-cyan-400",
    shadow: "shadow-blue-500/20"
  },
  {
    icon: Sparkles,
    title: "Infinite Creativity",
    desc: "Break free from writer's block with creative models designed for art and literature.",
    color: "from-purple-500 to-pink-500",
    shadow: "shadow-purple-500/20"
  },
  {
    icon: Globe,
    title: "Multilingual Pro",
    desc: "Seamlessly switch between 100+ languages including native support for Bengali.",
    color: "from-emerald-500 to-teal-400",
    shadow: "shadow-emerald-500/20"
  },
  {
    icon: Shield,
    title: "Enterprise Grade",
    desc: "End-to-end encryption for all your conversations. Your data stays yours.",
    color: "from-orange-500 to-amber-400",
    shadow: "shadow-orange-500/20"
  },
  {
    icon: Cpu,
    title: "Fast Lane Access",
    desc: "Priority routing ensures sub-second latency even during peak global usage.",
    color: "from-red-500 to-rose-400",
    shadow: "shadow-red-500/20"
  },
  {
    icon: Activity,
    title: "Live Analysis",
    desc: "Watch the AI think in real-time with step-by-step reasoning visualization.",
    color: "from-indigo-500 to-blue-600",
    shadow: "shadow-indigo-500/20"
  }
];

export default function Home() {
  return (
    <div className="pt-24">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center text-center px-4 overflow-hidden">
        {/* Animated Background Highlights */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-blue/10 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-brand-purple/10 rounded-full blur-[120px] animate-pulse delay-700" />
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 max-w-5xl pt-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 glass mb-8 animate-glow">
            <Crown className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-black tracking-widest text-amber-400 uppercase">Premium AI Experience</span>
          </div>
          
          <h1 className="text-5xl md:text-8xl lg:text-9xl font-black mb-8 tracking-tighter leading-[0.8] light:text-slate-900">
            INTELLIGENCE <br />
            <span className="gradient-text drop-shadow-[0_0_30px_rgba(0,184,255,0.3)]">REIMAGINED.</span>
          </h1>
          
          <p className="text-lg md:text-2xl text-white/60 light:text-slate-500 mb-12 max-w-3xl mx-auto leading-relaxed font-medium">
            Step into the next dimension of human-AI collaboration. Oentrix Intelligence brings you hyper-realistic conversation and unparalleled problem-solving capabilities.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link
              to="/chat"
              className="group relative px-10 py-5 rounded-2xl gradient-bg overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-brand-blue/30"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <span className="relative z-10 flex items-center gap-3 text-xl font-black italic">
                EXPLORE NOW <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
              </span>
            </Link>
            
            <Link
              to="/dashboard"
              className="px-10 py-5 rounded-2xl border border-white/10 glass hover:bg-white/5 transition-all text-xl font-black italic hover:border-white/30"
            >
              VIEW STATS
            </Link>
          </div>
        </motion.div>

        {/* High-End Visual Decoration */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 1.2 }}
          className="mt-24 relative w-full max-w-6xl aspect-[21/9] rounded-[48px] p-1 gradient-bg shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] overflow-hidden"
        >
          <div className="w-full h-full rounded-[44px] bg-dark-bg overflow-hidden relative">
            <img 
              src="https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=2000"
              alt="Neural AI Grid"
              className="w-full h-full object-cover opacity-60 scale-110 hover:scale-100 transition-transform duration-[10s]"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-linear-to-t from-dark-bg via-transparent to-transparent" />
            
            {/* Floating UI Elements */}
            <div className="absolute bottom-12 left-12 right-12 flex items-center justify-between">
              <div className="glass p-6 rounded-3xl border border-white/10 flex items-center gap-6">
                <div className="w-12 h-12 rounded-2xl bg-brand-blue/20 flex items-center justify-center">
                  <Cpu className="w-6 h-6 text-brand-blue" />
                </div>
                <div>
                  <div className="text-xs uppercase font-black tracking-widest text-white/40 mb-1">Compute Power</div>
                  <div className="text-xl font-black">2.4 Petaflops/s</div>
                </div>
              </div>
              
              <div className="glass p-6 rounded-3xl border border-white/10 hidden md:flex items-center gap-6">
                <div className="w-12 h-12 rounded-2xl bg-brand-purple/20 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-brand-purple" />
                </div>
                <div>
                  <div className="text-xs uppercase font-black tracking-widest text-white/40 mb-1">Latency</div>
                  <div className="text-xl font-black">12ms Average</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Grid Features */}
      <section className="py-40 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
            <h2 className="text-4xl md:text-6xl font-black mb-6 light:text-slate-900 tracking-tighter">THE APEX OF INNOVATION</h2>
            <p className="text-white/40 light:text-slate-500 text-lg max-w-2xl mx-auto font-medium">Built with precision engineering to deliver a premium user experience across all devices.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -12, scale: 1.02 }}
                className={cn(
                  "p-10 rounded-[48px] glass border border-white/5 transition-all text-left group",
                  "hover:border-white/20 hover:bg-white/[0.03]"
                )}
              >
                <div className={cn(
                  "w-16 h-16 rounded-[24px] bg-linear-to-br flex items-center justify-center mb-8 shadow-2xl transition-transform group-hover:rotate-12",
                  feature.color,
                  feature.shadow
                )}>
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-black mb-4 light:text-slate-900 tracking-tight">{feature.title}</h3>
                <p className="text-white/40 light:text-slate-500 leading-relaxed font-medium">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 mb-32">
        <div className="max-w-7xl mx-auto rounded-[60px] gradient-bg p-2 shadow-[0_0_100px_rgba(0,184,255,0.2)]">
          <div className="bg-dark-bg/40 backdrop-blur-3xl rounded-[56px] py-20 px-8 md:px-20 text-center border border-white/10 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
              <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
            </div>
            
            <h2 className="text-4xl md:text-7xl font-black mb-8 tracking-tighter italic">READY TO JOIN THE ELITE?</h2>
            <p className="text-lg md:text-xl text-white/60 mb-12 max-w-2xl mx-auto">Access the full potential of Oentrix Intelligence Premium today and redefine your workflow.</p>
            
            <Link
              to="/chat"
              className="inline-flex items-center gap-3 px-12 py-5 rounded-2xl bg-white text-black text-xl font-black italic hover:scale-110 active:scale-95 transition-all shadow-2xl"
            >
              GET STARTED <ArrowRight className="w-6 h-6" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

// Helper for cn
function cn(...classes: any[]) {
  return classes.filter(Boolean).join(" ");
}
