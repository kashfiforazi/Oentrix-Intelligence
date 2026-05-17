import { useState, useEffect } from "react";
import { 
  Settings as SettingsIcon, Shield, User as UserIcon, 
  Cpu, Moon, Bell, Globe, Trash2, Mail, Camera, Save, CheckCircle
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useAuth } from "@/src/context/AuthContext";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/src/lib/firebase";

const SECTIONS = [
  { id: "profile", name: "Profile Settings", icon: UserIcon },
  { id: "ai", name: "AI Intelligence", icon: Cpu },
  { id: "security", name: "Security & Keys", icon: Shield },
  { id: "appearance", name: "Interface", icon: Moon },
  { id: "notifications", name: "Notifications", icon: Bell },
];

export default function Settings() {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState("profile");
  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (user?.displayName) {
      setDisplayName(user.displayName);
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      await updateDoc(doc(db, "users", user.uid), {
        displayName: displayName,
        updatedAt: new Date()
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile. Please try again.");
    }
    setIsSaving(false);
  };

  return (
    <div className="pt-24 px-4 pb-12 max-w-5xl mx-auto min-h-screen">
      <header className="mb-12">
        <h1 className="text-4xl font-black mb-2 tracking-tight light:text-slate-900">Preferences</h1>
        <p className="text-white/40 light:text-slate-500 font-medium">Customize your Oentrix experience to fit your workflow.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Navigation */}
        <aside className="md:col-span-4 space-y-2">
          {SECTIONS.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={cn(
                "w-full flex items-center gap-4 p-4 rounded-2xl transition-all",
                activeSection === section.id 
                  ? "glass border border-white/10 light:border-black/5 text-brand-blue shadow-lg shadow-brand-blue/10" 
                  : "text-white/40 light:text-slate-400 hover:text-white light:hover:text-slate-900 hover:bg-white/5 light:hover:bg-black/5"
              )}
            >
              <section.icon className="w-5 h-5" />
              <span className="font-bold text-sm uppercase tracking-widest">{section.name}</span>
            </button>
          ))}
        </aside>

        {/* Content */}
        <main className="md:col-span-8">
          <div className="p-8 rounded-[40px] glass border border-white/10 light:border-black/5">
            {activeSection === "profile" && (
              <div className="space-y-10">
                <div className="flex flex-col items-center text-center">
                  <div className="relative group mb-6">
                    <div className="w-32 h-32 rounded-full gradient-bg p-1 shadow-2xl">
                      <div className="w-full h-full rounded-full bg-dark-bg overflow-hidden flex items-center justify-center text-4xl font-black">
                        {user?.photoURL ? (
                          <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          user?.displayName?.[0] || user?.email?.[0]?.toUpperCase()
                        )}
                      </div>
                    </div>
                    <button className="absolute bottom-2 right-2 p-3 rounded-full bg-brand-blue text-white shadow-xl hover:scale-110 active:scale-95 transition-all">
                      <Camera className="w-5 h-5" />
                    </button>
                  </div>
                  <h2 className="text-2xl font-black light:text-slate-900">{user?.displayName || "Oentrix Member"}</h2>
                  <p className="text-white/40 light:text-slate-500 font-medium">{user?.email}</p>
                </div>

                <div className="space-y-6 pt-6 border-t border-white/5 light:border-black/5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-widest font-bold text-white/30 light:text-slate-400">Display Name</label>
                      <div className="relative">
                        <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 light:text-slate-400" />
                        <input 
                          type="text" 
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          placeholder="Your Name"
                          className="w-full bg-white/5 light:bg-black/5 border border-white/10 light:border-black/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-blue/50 outline-none light:text-slate-900"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-widest font-bold text-white/30 light:text-slate-400">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 light:text-slate-400" />
                        <input 
                          type="email" 
                          disabled 
                          value={user?.email || ""} 
                          className="w-full bg-white/5 light:bg-black/5 border border-white/10 light:border-black/10 rounded-xl py-3 pl-12 pr-4 text-sm opacity-50 cursor-not-allowed light:text-slate-900"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeSection === "ai" && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-xl font-bold mb-6 light:text-slate-900">AI Configuration</h2>
                  
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold light:text-slate-800">Default Model</div>
                        <div className="text-xs text-white/40 light:text-slate-400 mt-1">The AI engine that starts with every new chat.</div>
                      </div>
                      <select className="bg-white/5 light:bg-black/5 border border-white/10 light:border-black/10 rounded-xl py-2 px-4 text-sm focus:border-brand-blue/50 outline-none light:text-slate-800">
                        <option className="bg-dark-bg light:bg-white">Gemini 3.1 Flash</option>
                        <option className="bg-dark-bg light:bg-white">Gemini 3.1 Pro</option>
                        <option className="bg-dark-bg light:bg-white">GPT-4 Turbo</option>
                        <option className="bg-dark-bg light:bg-white">Claude 3 Opus</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold light:text-slate-800">AI Personality</div>
                        <div className="text-xs text-white/40 light:text-slate-400 mt-1">Adjust how focused or creative the AI responds.</div>
                      </div>
                      <div className="flex gap-2 p-1 rounded-xl bg-white/5 light:bg-black/5">
                        <button className="px-3 py-1.5 rounded-lg bg-brand-blue text-white text-xs font-bold">Standard</button>
                        <button className="px-3 py-1.5 rounded-lg hover:bg-white/5 light:hover:bg-black/10 text-white/40 light:text-slate-400 text-xs font-bold transition-colors">Creative</button>
                        <button className="px-3 py-1.5 rounded-lg hover:bg-white/5 light:hover:bg-black/10 text-white/40 light:text-slate-400 text-xs font-bold transition-colors">Precise</button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold light:text-slate-800">Markdown Support</div>
                        <div className="text-xs text-white/40 light:text-slate-400 mt-1">Render rich text and code blocks automatically.</div>
                      </div>
                      <div className="w-12 h-6 bg-brand-blue rounded-full relative cursor-pointer">
                        <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-md" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-8 border-t border-white/5 light:border-black/5">
                  <h3 className="text-sm font-bold text-red-400 light:text-red-500 mb-4 uppercase tracking-widest">Danger Zone</h3>
                  <button className="flex items-center gap-2 text-red-500 light:text-red-600 hover:text-red-400 Transition-colors py-2 font-bold text-sm">
                    <Trash2 className="w-4 h-4" /> Clear All Conversation History
                  </button>
                </div>
              </div>
            )}

            {activeSection !== "ai" && (
              <div className="h-64 flex flex-center items-center justify-center text-white/20 light:text-slate-300 italic font-medium">
                Detailed settings for {activeSection} Coming Soon...
              </div>
            )}

            <div className="mt-12 flex justify-end">
              <button 
                onClick={handleSave}
                disabled={isSaving}
                className={cn(
                  "px-8 py-3 rounded-2xl font-bold gradient-bg shadow-xl transition-all flex items-center gap-2",
                  isSaving ? "opacity-50 cursor-not-allowed" : "hover:scale-[1.02] active:scale-95 shadow-brand-blue/20",
                  saveSuccess && "bg-green-500 shadow-green-500/20"
                )}
              >
                {isSaving ? "Saving..." : saveSuccess ? <><CheckCircle className="w-5 h-5"/> Saved</> : <><Save className="w-5 h-5"/> Save Changes</>}
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
