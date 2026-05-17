import { Bot, Github, Twitter, Linkedin, Mail } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="glass border-t border-white/10 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 overflow-hidden flex items-center justify-center rounded-2xl bg-white/5 border border-white/10 shadow-xl">
                <img 
                  src="https://i.postimg.cc/TwvtmgRF/file-00000000a36472089c7f0f49cb955d75.png" 
                  alt="Oentrix" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tighter leading-none light:text-slate-900">OENTRIX</span>
                <span className="text-[10px] font-bold tracking-[0.2em] text-brand-blue uppercase font-bold">Intelligence</span>
              </div>
            </Link>
            <p className="text-white/50 light:text-slate-600 text-sm leading-relaxed mb-6">
              Your Intelligent AI Companion. Experience the future of AI conversation with advanced multimodality.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="p-2 rounded-lg bg-white/5 light:bg-black/5 hover:bg-brand-blue/20 hover:text-brand-blue transition-all">
                <Github className="w-5 h-5 light:text-slate-600" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-white/5 light:bg-black/5 hover:bg-brand-blue/20 hover:text-brand-blue transition-all">
                <Twitter className="w-5 h-5 light:text-slate-600" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-white/5 light:bg-black/5 hover:bg-brand-blue/20 hover:text-brand-blue transition-all">
                <Linkedin className="w-5 h-5 light:text-slate-600" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-6 light:text-slate-900">Platform</h4>
            <ul className="space-y-4 text-white/50 light:text-slate-500 text-sm">
              <li><Link to="/chat" className="hover:text-brand-blue transition-colors">AI Chat</Link></li>
              <li><Link to="/models" className="hover:text-brand-blue transition-colors">AI Models</Link></li>
              <li><Link to="/pricing" className="hover:text-brand-blue transition-colors">Pricing</Link></li>
              <li><Link to="/api" className="hover:text-brand-blue transition-colors">API Keys</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6 light:text-slate-900">Resources</h4>
            <ul className="space-y-4 text-white/50 light:text-slate-500 text-sm">
              <li><Link to="/docs" className="hover:text-brand-blue transition-colors">Documentation</Link></li>
              <li><Link to="/blog" className="hover:text-brand-blue transition-colors">AI Blog</Link></li>
              <li><Link to="/support" className="hover:text-brand-blue transition-colors">Support Center</Link></li>
              <li><Link to="/status" className="hover:text-brand-blue transition-colors">System Status</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6 light:text-slate-900">Legal</h4>
            <ul className="space-y-4 text-white/50 light:text-slate-500 text-sm">
              <li><Link to="/privacy" className="hover:text-brand-blue transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-brand-blue transition-colors">Terms of Service</Link></li>
              <li><Link to="/cookies" className="hover:text-brand-blue transition-colors">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-white/5 light:border-black/10 text-white/30 light:text-slate-500 text-xs text-center md:text-left gap-4">
          <p>© 2026 Oentrix Intelligence. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Powered by Gemini & OpenRouter</span>
            <span>Handcrafted for the future</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
