import { motion } from "motion/react";
import { Mail, MessageSquare, Globe, Send, Phone, MapPin } from "lucide-react";

export default function Contact() {
  return (
    <div className="pt-32 px-4 pb-20 max-w-7xl mx-auto min-h-screen">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-7xl font-black mb-4 tracking-tighter light:text-slate-900 uppercase italic">GET IN TOUCH</h1>
        <p className="text-white/40 light:text-slate-500 max-w-xl mx-auto font-medium">Have questions or want to collaborate? Our neural network is always listening.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Contact Info */}
        <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            { icon: Mail, label: "Email Us", value: "hello@oentrix.ai", sub: "Neural Support Team" },
            { icon: Phone, label: "Call Us", value: "+1 (555) AI-CORE", sub: "Available 24/7" },
            { icon: MapPin, label: "Visit Us", value: "Silicon Valley, CA", sub: "Neural Headquarters" }
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="p-8 rounded-[40px] glass border border-white/5 text-center group hover:border-brand-blue/30 transition-all"
            >
              <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <item.icon className="w-8 h-8 text-brand-blue" />
              </div>
              <div className="text-xs uppercase tracking-widest font-black text-white/20 light:text-slate-400 mb-2">{item.label}</div>
              <div className="text-xl font-black light:text-slate-900 mb-1">{item.value}</div>
              <div className="text-xs font-bold text-white/40 light:text-slate-500">{item.sub}</div>
            </motion.div>
          ))}
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-10 rounded-[48px] glass border border-white/10"
          >
            <form className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-black text-white/30 light:text-slate-400 ml-4">Your Name</label>
                  <input 
                    type="text" 
                    placeholder="John Doe"
                    className="w-full bg-white/5 light:bg-black/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none focus:border-brand-blue/50 transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-black text-white/30 light:text-slate-400 ml-4">Your Email</label>
                  <input 
                    type="email" 
                    placeholder="john@example.com"
                    className="w-full bg-white/5 light:bg-black/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none focus:border-brand-blue/50 transition-colors"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-black text-white/30 light:text-slate-400 ml-4">Message Topic</label>
                <select className="w-full bg-white/5 light:bg-black/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none focus:border-brand-blue/50 transition-colors appearance-none">
                  <option>General Inquiry</option>
                  <option>Technical Support</option>
                  <option>Partnership Idea</option>
                  <option>Elite Plan Inquiry</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-black text-white/30 light:text-slate-400 ml-4">Your Message</label>
                <textarea 
                  rows={6}
                  placeholder="Tell us what's on your mind..."
                  className="w-full bg-white/5 light:bg-black/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none focus:border-brand-blue/50 transition-colors resize-none"
                />
              </div>
              <button className="w-full py-5 rounded-2xl gradient-bg font-black uppercase tracking-widest shadow-xl shadow-brand-blue/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3">
                Send Neural Transmission <Send className="w-5 h-5" />
              </button>
            </form>
          </motion.div>
        </div>

        {/* Sidebar help */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-8 rounded-[40px] gradient-bg text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
            <h3 className="text-xl font-black mb-4 italic">Neural Support</h3>
            <p className="text-sm font-medium text-white/80 leading-relaxed mb-6">
              Our AI support agents are ready to help you with common issues instantly.
            </p>
            <button className="w-full py-4 rounded-xl bg-white text-black font-black uppercase tracking-widest text-xs">
              Chat with Support
            </button>
          </div>
          <div className="p-8 rounded-[40px] glass border border-white/10">
            <h3 className="text-xl font-black mb-4 light:text-slate-900 uppercase italic">Social Feed</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-4 text-white/40 light:text-slate-500 hover:text-white transition-colors cursor-pointer">
                <Globe className="w-5 h-5" /> <span className="text-sm font-bold">Twitter / X</span>
              </div>
              <div className="flex items-center gap-4 text-white/40 light:text-slate-500 hover:text-white transition-colors cursor-pointer">
                <MessageSquare className="w-5 h-5" /> <span className="text-sm font-bold">Discord Community</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
