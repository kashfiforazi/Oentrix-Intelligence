import { motion } from "motion/react";
import { Brain, Cpu, Shield, Users, Target, Globe } from "lucide-react";

export default function About() {
  return (
    <div className="pt-32 px-4 pb-20 max-w-7xl mx-auto min-h-screen">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-32">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-brand-blue/30 bg-brand-blue/10 text-brand-blue text-[10px] font-black uppercase tracking-widest mb-6">
            <Target className="w-3 h-3" /> Our Mission
          </div>
          <h1 className="text-4xl md:text-7xl font-black mb-8 tracking-tighter leading-[0.9] light:text-slate-900">
            BRIDGING HUMANITY <br />
            <span className="gradient-text">& INTELLIGENCE.</span>
          </h1>
          <p className="text-lg text-white/60 light:text-slate-500 mb-8 max-w-xl leading-relaxed font-medium">
            Oentrix Intelligence was founded on a simple premise: that AI should be more than just a tool—it should be a companion that understands context, emotion, and nuance.
          </p>
          <div className="grid grid-cols-2 gap-8">
            <div>
              <div className="text-4xl font-black text-brand-blue mb-2">1M+</div>
              <div className="text-xs uppercase tracking-widest font-bold text-white/30 light:text-slate-400">Conversations Managed</div>
            </div>
            <div>
              <div className="text-4xl font-black text-brand-purple mb-2">99.9%</div>
              <div className="text-xs uppercase tracking-widest font-bold text-white/30 light:text-slate-400">Logic Accuracy</div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="relative aspect-square rounded-[60px] overflow-hidden group shadow-2xl"
        >
          <img 
            src="https://images.unsplash.com/photo-1614728263952-84ea206f9c45?auto=format&fit=crop&q=80&w=1000" 
            alt="AI Future" 
            className="w-full h-full object-cover transition-transform duration-[10s] group-hover:scale-110"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-linear-to-t from-dark-bg/80 via-transparent to-transparent" />
          <div className="absolute bottom-8 left-8 p-6 glass rounded-3xl border border-white/10 max-w-sm">
            <p className="text-sm font-bold leading-relaxed italic">
              "We aren't just building chat models; we're architecting the next evolution of cognitive assistants."
            </p>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: Brain, title: "Contextual Awareness", desc: "Our models don't just process words; they understand the narrative arc of your conversation." },
          { icon: Shield, title: "Ethical Integrity", desc: "Safety is hard-coded into our core. We prioritize responsible AI usage above all metrics." },
          { icon: Globe, title: "Global Accessibility", desc: "Breaking down language barriers to provide elite intelligence to users across the globe." }
        ].map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="p-10 rounded-[40px] glass border border-white/5"
          >
            <div className="w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center mb-8">
              <item.icon className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-2xl font-black mb-4 light:text-slate-900">{item.title}</h3>
            <p className="text-white/40 light:text-slate-500 font-medium leading-relaxed">{item.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
