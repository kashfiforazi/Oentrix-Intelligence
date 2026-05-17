import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send, Bot, User, Trash2, Plus, Menu, X, 
  Settings, Copy, RotateCcw, ChevronDown, 
  Sparkles, Code, Cpu, Globe, MessageSquare,
  MoreVertical, LogOut, LayoutDashboard, BadgeCheck
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { cn } from "@/src/lib/utils";
import { db, auth, OperationType, handleFirestoreError } from "@/src/lib/firebase";
import { 
  collection, addDoc, serverTimestamp, query, 
  orderBy, onSnapshot, getDocs, doc, setDoc, 
  updateDoc, deleteDoc, limit 
} from "firebase/firestore";
import { useAuth } from "@/src/context/AuthContext";
import { useNavigate } from "react-router-dom";

interface Message {
  role: "user" | "model";
  parts: [{ text: string }];
}

interface ChatMetadata {
  id: string;
  title: string;
  modelId: string;
  createdAt: any;
}

const MODELS = [
  { id: "gemini-3-flash-preview", name: "Gemini 3.1 Flash", icon: Sparkles, desc: "Fast & Efficient" },
  { id: "gemini-3-pro-preview", name: "Gemini 3.1 Pro", icon: Cpu, desc: "Complex Reasoning" },
  { id: "gpt-4-turbo", name: "GPT-4 Turbo", icon: Bot, desc: "via OpenRouter" },
  { id: "claude-3-opus", name: "Claude 3 Opus", icon: Globe, desc: "via OpenRouter" },
];

export default function Chat() {
  const { user, userData } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [chats, setChats] = useState<ChatMetadata[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState(MODELS[0]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [chatMood, setChatMood] = useState<"friendly" | "normal">("friendly");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fetch Sidebar Chats
  useEffect(() => {
    if (!user) return;
    const chatsRef = collection(db, "users", user.uid, "chats");
    const q = query(chatsRef, orderBy("createdAt", "desc"), limit(20));
    
    return onSnapshot(q, (snapshot) => {
      const chatList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ChatMetadata[];
      setChats(chatList);
    });
  }, [user]);

  // Fetch Active Chat Messages
  useEffect(() => {
    if (!user || !activeChatId) {
      setMessages([]);
      return;
    }
    const msgsRef = collection(db, "users", user.uid, "chats", activeChatId, "messages");
    const q = query(msgsRef, orderBy("createdAt", "asc"));
    
    return onSnapshot(q, (snapshot) => {
      const msgList = snapshot.docs.map(doc => ({
        role: doc.data().role,
        parts: [{ text: doc.data().text }]
      })) as Message[];
      setMessages(msgList);
    });
  }, [user, activeChatId]);

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const saveMessage = async (chatId: string, role: string, text: string) => {
    if (!user) return;
    const msgsRef = collection(db, "users", user.uid, "chats", chatId, "messages");
    try {
      await addDoc(msgsRef, {
        role,
        text,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/chats/${chatId}/messages`);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading || !user) return;

    let currentChatId = activeChatId;
    const originalInput = input;
    setInput("");
    setIsLoading(true);

    try {
      // Create chat if it doesn't exist
      if (!currentChatId) {
        const chatsRef = collection(db, "users", user.uid, "chats");
        const newChat = await addDoc(chatsRef, {
          title: originalInput.slice(0, 30) + (originalInput.length > 30 ? "..." : ""),
          modelId: selectedModel.id,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        currentChatId = newChat.id;
        setActiveChatId(currentChatId);
      }

      // Save user message
      await saveMessage(currentChatId, "user", originalInput);

      // Call API with systemPrompt providing user context
      const userContext = `The user's name is ${user.displayName || "Friend"}. Your mood is set to "${chatMood}". 
      ${chatMood === "friendly" 
        ? "Only mention their name when it feels natural in a deeply informal conversation, not in every sentence. Use 'tui' tone in Bengali." 
        : "Be professional and helpful. Use neutral tone."}`;

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: originalInput,
          history: messages,
          model: selectedModel.id,
          systemPrompt: userContext,
          chatMood: chatMood,
          userId: user.uid
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage = errorData.error || "Failed to get response";
        
        if (errorData.isLimitExceeded) {
          const limitMsg: Message = {
            role: "model",
            parts: [{ text: "🚨 **Daily Limit Reached**\n\nYou've used your 3 free messages for today. Upgrade to **Pro** for unlimited intelligence, faster responses, and exclusive features! [Upgrade Now](/pricing)" }]
          };
          setMessages(prev => [...prev, limitMsg]);
        } else {
          const errorMsg: Message = {
            role: "model",
            parts: [{ text: `❌ **Error:** ${errorMessage}\n\nPlease try again or check your settings.` }]
          };
          setMessages(prev => [...prev, errorMsg]);
        }
        setIsLoading(false);
        return;
      }
      const data = await response.json();
      
      // Save AI message
      await saveMessage(currentChatId, "model", data.text);
      
      // Update chat timestamp
      await updateDoc(doc(db, "users", user.uid, "chats", currentChatId), {
        updatedAt: serverTimestamp()
      });

    } catch (error: any) {
      console.error("Chat error:", error);
      const errorMsg: Message = {
        role: "model",
        parts: [{ text: `❌ **Connection Error:** ${error.message || "Could not connect to the neural engine."}` }]
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const startNewChat = () => {
    setActiveChatId(null);
    setMessages([]);
  };

  const deleteChat = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
    try {
      await deleteDoc(doc(db, "users", user.uid, "chats", id));
      if (activeChatId === id) startNewChat();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/chats/${id}`);
    }
  };

  const clearChat = () => setMessages([]);

  return (
    <div className="flex h-screen bg-dark-bg light:bg-white overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="flex flex-col h-full bg-[#0d0d0d] light:bg-[#f9f9f9] border-r border-white/5 light:border-black/5 z-20"
          >
            {/* Sidebar Header */}
            <div className="p-4 flex items-center justify-between">
              <button
                onClick={startNewChat}
                className="flex-1 flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 light:hover:bg-black/5 transition-all text-sm font-medium group"
              >
                <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center text-white shrink-0">
                  <Plus className="w-5 h-5" />
                </div>
                <span className="light:text-slate-900">New Chat</span>
              </button>
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="p-2 rounded-lg hover:bg-white/5 light:hover:bg-black/5 text-white/40 light:text-slate-400 lg:hidden"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto px-3 space-y-1 py-4">
              <div className="px-3 py-2 text-[10px] uppercase tracking-widest text-white/30 light:text-slate-400 font-bold">Recent</div>
              
              {chats.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => setActiveChatId(chat.id)}
                  className={cn(
                    "group relative w-full flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all",
                    activeChatId === chat.id 
                      ? "bg-white/10 light:bg-black/5" 
                      : "hover:bg-white/[0.03] light:hover:bg-black/[0.03]"
                  )}
                >
                  <MessageSquare className={cn("w-4 h-4 shrink-0", activeChatId === chat.id ? "text-brand-blue" : "text-white/20 light:text-slate-300")} />
                  <span className={cn(
                    "text-sm truncate flex-1", 
                    activeChatId === chat.id ? "text-white light:text-slate-900 font-medium" : "text-white/50 light:text-slate-500 group-hover:text-white light:group-hover:text-slate-900"
                  )}>
                    {chat.title}
                  </span>
                  
                  <div className="relative">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuId(activeMenuId === chat.id ? null : chat.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-white/10 text-white/30 hover:text-white transition-all"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                    
                    {activeMenuId === chat.id && (
                      <div className="absolute right-0 top-full mt-1 w-32 glass border border-white/10 rounded-xl p-1 z-50 shadow-2xl">
                        <button 
                          onClick={(e) => deleteChat(chat.id, e)}
                          className="w-full flex items-center gap-2 p-2 rounded-lg text-xs text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Profile Section */}
            <div className="p-3 border-t border-white/5 light:border-black/5 relative">
              <button 
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 light:hover:bg-black/5 transition-all text-left"
              >
                <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-white text-xs font-bold shrink-0 overflow-hidden">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    user?.displayName?.[0] || user?.email?.[0]?.toUpperCase()
                  )}
                </div>
                <div className="flex-1 overflow-hidden">
                  <div className="text-sm font-medium truncate light:text-slate-900 flex items-center gap-1">
                    {userData?.displayName || user?.displayName || "Profile"}
                    {userData?.isVerified && <BadgeCheck className="w-3.5 h-3.5 text-brand-blue" />}
                  </div>
                </div>
                <MoreVertical className="w-4 h-4 text-white/30 light:text-slate-400" />
              </button>

              {/* Profile Context Menu */}
              <AnimatePresence>
                {profileMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute bottom-full left-3 right-3 mb-2 glass border border-white/10 light:border-black/5 rounded-2xl p-1.5 shadow-2xl z-50"
                  >
                    <button 
                      onClick={() => navigate("/dashboard")}
                      className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 light:hover:bg-black/5 text-sm text-white/70 light:text-slate-600 hover:text-white light:hover:text-slate-900 transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-brand-blue" /> Dashboard
                    </button>
                    <button 
                      onClick={() => navigate("/settings")}
                      className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 light:hover:bg-black/5 text-sm text-white/70 light:text-slate-600 hover:text-white light:hover:text-slate-900 transition-colors"
                    >
                      <Settings className="w-4 h-4 text-brand-purple" /> Settings
                    </button>
                    <div className="h-px bg-white/5 light:bg-black/5 my-1" />
                    <button 
                      onClick={() => auth.signOut()}
                      className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 light:hover:bg-black/5 text-sm text-red-400 hover:text-red-500 transition-colors"
                    >
                      <LogOut className="w-4 h-4" /> Log out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col h-full bg-dark-bg/50 light:bg-white relative">
        {/* Top Header */}
        <header className="h-14 border-b border-white/5 light:border-black/5 flex items-center justify-between px-6 bg-dark-bg/30 backdrop-blur-md">
          <div className="flex items-center gap-4">
            {!isSidebarOpen && (
              <button 
                onClick={() => setIsSidebarOpen(true)} 
                className="text-white/60 light:text-slate-500 hover:text-white light:hover:text-slate-900 p-2 hover:bg-white/5 light:hover:bg-black/5 rounded-lg transition-colors"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <div className="relative group">
              <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-white/5 light:hover:bg-black/5 transition-colors">
                <selectedModel.icon className="w-4 h-4 text-brand-blue" />
                <span className="text-sm font-medium light:text-slate-900">{selectedModel.name}</span>
                <ChevronDown className="w-4 h-4 text-white/40 light:text-slate-400" />
              </button>
              {/* Model Dropdown */}
              <div className="absolute top-full left-0 mt-2 w-64 glass border border-white/10 light:border-black/10 rounded-2xl p-2 hidden group-hover:block z-50">
                {MODELS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedModel(m)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 light:hover:bg-black/5 text-left transition-colors"
                  >
                    <m.icon className="w-5 h-5 text-brand-blue" />
                    <div>
                      <div className="text-sm font-bold light:text-slate-900">{m.name}</div>
                      <div className="text-[10px] text-white/40 light:text-slate-400">{m.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 bg-white/5 light:bg-black/5 p-1 rounded-xl">
              <button 
                onClick={() => setChatMood("friendly")}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
                  chatMood === "friendly" ? "bg-brand-blue text-white shadow-lg" : "text-white/40 light:text-slate-500 hover:text-white"
                )}
              >
                Friendly
              </button>
              <button 
                onClick={() => setChatMood("normal")}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
                  chatMood === "normal" ? "bg-brand-purple text-white shadow-lg" : "text-white/40 light:text-slate-500 hover:text-white"
                )}
              >
                Normal
              </button>
            </div>
            <div className="px-3 py-1 rounded-full bg-brand-cyan/20 text-brand-cyan text-[10px] font-bold uppercase tracking-wider shadow-sm">
              Neural Active
            </div>
          </div>
        </header>

        {/* Message List */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-8 space-y-6 scroll-smooth">
          {messages.length === 0 && !isLoading && (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
              <div className="w-20 h-20 mb-6 rounded-3xl overflow-hidden shadow-2xl shadow-brand-blue/20">
                <img 
                  src="https://i.postimg.cc/TwvtmgRF/file-00000000a36472089c7f0f49cb955d75.png" 
                  alt="AI Assistant" 
                  className="w-full h-full object-cover animate-pulse"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h2 className="text-2xl font-bold mb-2 light:text-slate-900">How can I help you today?</h2>
              <p className="max-w-md light:text-slate-500">I can help with coding, writing, learning, and more. Try asking for a project plan or some code!</p>
            </div>
          )}

          {messages.map((msg, i) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={i}
              className={cn(
                "max-w-4xl mx-auto flex gap-4 w-full",
                msg.role === "user" ? "flex-row-reverse" : "flex-row"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-xl overflow-hidden shrink-0",
                msg.role === "user" ? "bg-white/10 light:bg-black/5 flex items-center justify-center" : "bg-dark-bg"
              )}>
                {msg.role === "user" ? (
                  user?.photoURL ? (
                    <img src={user.photoURL} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <User className="w-6 h-6 light:text-slate-900" />
                  )
                ) : (
                  <img src="https://i.postimg.cc/TwvtmgRF/file-00000000a36472089c7f0f49cb955d75.png" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                )}
              </div>
              
              <div className={cn(
                "relative group flex flex-col gap-2 p-5 rounded-3xl max-w-[85%] border shadow-sm",
                msg.role === "user" 
                  ? "glass rounded-tr-none border-white/20 light:border-black/5" 
                  : "bg-white/5 light:bg-black/5 border-white/10 light:border-black/5 rounded-tl-none"
              )}>
                {msg.role === "user" && (
                  <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-white/30 mb-1">
                    {userData?.displayName || user?.displayName}
                    {userData?.isVerified && <BadgeCheck className="w-3 h-3 text-brand-blue" />}
                  </div>
                )}
                <div className="prose prose-invert light:prose-slate prose-sm max-w-none prose-pre:bg-black/50 light:prose-pre:bg-slate-100 prose-pre:border prose-pre:border-white/10 light:prose-pre:border-black/5 text-white/90 light:text-slate-800">
                  <ReactMarkdown>{msg.parts[0].text}</ReactMarkdown>
                </div>
                
                <div className="absolute top-4 right-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => navigator.clipboard.writeText(msg.parts[0].text)}
                    className="p-1.5 rounded-lg hover:bg-white/10 light:hover:bg-black/10 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5 text-white/40 light:text-slate-400" />
                  </button>
                  {msg.role === "model" && (
                    <button className="p-1.5 rounded-lg hover:bg-white/10 light:hover:bg-black/10 transition-colors">
                      <RotateCcw className="w-3.5 h-3.5 text-white/40 light:text-slate-400" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}

          {isLoading && (
            <div className="max-w-4xl mx-auto flex gap-4">
              <div className="w-10 h-10 rounded-xl overflow-hidden bg-dark-bg light:bg-slate-200 shrink-0 animate-pulse">
                <img src="https://i.postimg.cc/TwvtmgRF/file-00000000a36472089c7f0f49cb955d75.png" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="flex gap-1 items-center p-5 rounded-3xl bg-white/5 light:bg-black/5">
                <span className="w-2 h-2 rounded-full bg-brand-blue animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-brand-blue animate-bounce [animation-delay:0.2s]" />
                <span className="w-2 h-2 rounded-full bg-brand-blue animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
        </div>

        {/* Chat Input */}
        <div className="p-6">
          <div className="max-w-4xl mx-auto relative px-4">
            <form 
              onSubmit={handleSubmit}
              className="relative bg-white/5 light:bg-slate-100/80 backdrop-blur-2xl rounded-[32px] border border-white/10 light:border-slate-200 p-2 shadow-2xl focus-within:border-brand-blue/50 focus-within:ring-4 focus-within:ring-brand-blue/10 transition-all"
            >
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
                placeholder="Message Oentrix Intelligence..."
                className="w-full bg-transparent border-none focus:ring-0 resize-none py-4 px-6 min-h-[60px] max-h-48 text-white light:text-slate-900 placeholder:text-white/20 light:placeholder:text-slate-400 text-base"
              />
              <div className="flex items-center justify-between mt-1 px-3 pb-2">
                <div className="flex items-center gap-1">
                  <button type="button" className="p-2.5 rounded-full hover:bg-white/5 light:hover:bg-slate-200 text-white/40 light:text-slate-500 hover:text-brand-blue transition-all group">
                    <Code className="w-5 h-5 group-hover:scale-110" />
                  </button>
                  <button 
                    type="button" 
                    onClick={startNewChat}
                    className="p-2.5 rounded-full hover:bg-white/5 light:hover:bg-slate-200 text-white/40 light:text-slate-500 hover:text-brand-purple transition-all group"
                  >
                    <Plus className="w-5 h-5 group-hover:scale-110" />
                  </button>
                  <button type="button" className="p-2.5 rounded-full hover:bg-white/5 light:hover:bg-slate-200 text-white/40 light:text-slate-500 hover:text-brand-cyan transition-all group">
                    <Sparkles className="w-5 h-5 group-hover:scale-110" />
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className={cn(
                    "p-4 rounded-2xl transition-all flex items-center justify-center",
                    input.trim() && !isLoading 
                      ? "gradient-bg shadow-xl shadow-brand-blue/30 scale-100 hover:scale-105 active:scale-95" 
                      : "bg-white/5 light:bg-slate-200 text-white/10 light:text-slate-400 scale-100 font-bold"
                  )}
                >
                  <Send className={cn("w-5 h-5", input.trim() && !isLoading ? "text-white" : "text-current")} />
                </button>
              </div>
            </form>
            <p className="text-[10px] text-center text-white/20 light:text-slate-400 mt-4 uppercase tracking-[0.2em] font-bold">
              Oentrix Intelligence • Advanced Neural Engine v3.1
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
