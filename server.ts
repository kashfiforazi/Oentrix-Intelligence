import express from "express";
import path from "path";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

dotenv.config();

// Initialize Firebase Admin
let db: any = null;
try {
  const firebaseConfigPath = path.join(process.cwd(), "firebase-applet-config.json");
  if (fs.existsSync(firebaseConfigPath)) {
    const config = JSON.parse(fs.readFileSync(firebaseConfigPath, "utf8"));
    
    // Explicitly set GOOGLE_CLOUD_PROJECT to help underlying libraries
    process.env.GOOGLE_CLOUD_PROJECT = config.projectId;
    process.env.GCLOUD_PROJECT = config.projectId;

    const adminApp = initializeApp({
      projectId: config.projectId,
    }, "oentrix-admin-v3");

    // Explicitly pass the app to getFirestore
    db = getFirestore(adminApp, config.firestoreDatabaseId || "(default)");
    console.log(`[Firebase] Admin initialized for ${config.projectId} (${config.firestoreDatabaseId || "default"})`);
  } else {
    console.warn("[Firebase] No config found, using default initializeApp");
    initializeApp();
    db = getFirestore();
  }
} catch (e: any) {
  if (e.code === "app/duplicate-app") {
    console.log("[Firebase] Reusing existing admin app");
  } else {
    console.error("[Firebase] Critical Init Error:", e.message);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cors());

  // API Routes
  app.get("/api/health", (req, res) => res.json({ status: "ok", db: !!db }));

  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history, model, systemPrompt, userId } = req.body;

      // 1. Check User Status (Ban & Message Limits)
      if (db && userId) {
        try {
          const userDoc = await db.collection("users").doc(userId).get();
          if (userDoc.exists) {
            const userData = userDoc.data();
            
            if (userData.isBanned) {
              return res.status(403).json({ error: "Your account is currently banned from using Oentrix Intelligence." });
            }

            // Message Limits for Free Users
            if (!userData.isPremium) {
              const today = new Date().toISOString().split("T")[0];
              let { dailyMessageCount = 0, lastMessageReset = "" } = userData;
              
              if (lastMessageReset !== today) {
                dailyMessageCount = 0;
                lastMessageReset = today;
              }

              if (dailyMessageCount >= 3) {
                return res.status(403).json({ 
                  error: "You have reached your daily limit of 3 messages. Upgrade to Pro for unlimited intelligence!",
                  isLimitExceeded: true
                });
              }

              // Increment count
              await db.collection("users").doc(userId).update({
                dailyMessageCount: dailyMessageCount + 1,
                lastMessageReset: today
              });
            }
          }
        } catch (dbErr: any) {
          console.warn("[Chat] User check skipped due to DB error:", dbErr.message);
        }
      }

      // 2. Fetch Dynamic Config
      let dynamicGeminiKey = process.env.GEMINI_API_KEY;
      let dynamicOpenRouterKey = process.env.OPENROUTER_API_KEY;
      let trainingContext = "";

      if (db) {
        try {
          // Fetch config and training data
          const configDoc = await db.collection("app_config").doc("main").get();
          if (configDoc.exists) {
            const config = configDoc.data();
            if (config.geminiKey) dynamicGeminiKey = config.geminiKey;
            if (config.openRouterKey) dynamicOpenRouterKey = config.openRouterKey;
          }

          const trainingSnapshot = await db.collection("training_data").orderBy("createdAt", "desc").limit(10).get();
          if (!trainingSnapshot.empty) {
            trainingContext = "\n\nKnowledge Base:\n" + 
              trainingSnapshot.docs.map((d: any) => `Q: ${d.data().question}\nA: ${d.data().answer}`).join("\n");
          }
        } catch (dbErr: any) {
          console.warn("[Chat] Config fetch skipped:", dbErr.message);
        }
      }

      const activeModel = model || "gemini-3-flash-preview";
      const isOpenRouterModel = !activeModel.startsWith("gemini");

      console.log(`[Chat] Query: "${message.slice(0, 50)}..." | Model: ${activeModel}`);

      const defaultPrompt = `You are Oentrix Intelligence, a smart and versatile AI companion. 
When user chooses "Friendly" mood, talk like a best friend using informal language (e.g., "tui" in Bengali).
When context is "Normal" or "Family", keep the conversation polite but natural. 
MANDATORY: Do NOT start every response with the user's name. Use the name sparingly.
Be helpful, clever, and engaging. ${trainingContext}`;

      if (isOpenRouterModel) {
        if (!dynamicOpenRouterKey || dynamicOpenRouterKey === "MY_OPENROUTER_API_KEY") {
          return res.status(400).json({ error: "OpenRouter API Key not configured." });
        }

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${dynamicOpenRouterKey}`,
            "Content-Type": "application/json",
            "X-Title": "Oentrix Intelligence",
          },
          body: JSON.stringify({
            model: activeModel,
            messages: [
              { role: "system", content: systemPrompt || defaultPrompt },
              ...(history || []).map((m: any) => ({
                role: m.role === "model" ? "assistant" : "user",
                content: m.parts[0].text
              })),
              { role: "user", content: message }
            ],
          }),
        });

        const data = await response.json();
        return res.json({ text: data.choices?.[0]?.message?.content || "No response from OpenRouter." });
      }

      // Gemini Branch
      if (!dynamicGeminiKey || dynamicGeminiKey === "MY_GEMINI_API_KEY") {
         return res.status(400).json({ error: "Gemini API Key is not configured." });
      }
      
      const ai = new GoogleGenAI({ apiKey: dynamicGeminiKey });
      const modelInstance = ai.models.get(activeModel);
      
      const contents = [
        { role: 'system', parts: [{ text: systemPrompt || defaultPrompt }] },
        ...(history || []).map((h: any) => ({
          role: h.role === 'model' ? 'model' : 'user',
          parts: h.parts
        })),
        { role: 'user', parts: [{ text: message }] }
      ];

      const result = await modelInstance.generateContent({ contents });
      if (!result || !result.text) throw new Error("Empty response from Gemini.");
      
      res.json({ text: result.text });
    } catch (error: any) {
      console.error("[Chat] Runtime Error:", error.message);
      res.status(500).json({ error: error.message || "Neural Engine Error" });
    }
  });

  // Vite / Static context
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => res.sendFile(path.join(process.cwd(), "dist", "index.html")));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Active on port ${PORT}`);
  });
}

startServer();
