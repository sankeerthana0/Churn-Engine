import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Initialize the Google Gen AI client with appropriate headers
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsing middleware
  app.use(express.json());

  // API: Health probe
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", time: new Date().toISOString() });
  });

  // API: AI Retention Strategy Copilot using Gemini 3.5 Flash
  app.post("/api/generate-strategy", async (req, res) => {
    try {
      const { segment, riskScore, avgTenure, monthlyCharges, keyBehavior } = req.body;

      if (!segment) {
        return res.status(400).json({ error: "Missing segment name parameter" });
      }

      if (!process.env.GEMINI_API_KEY) {
        // Fallback for environment without keys, to keep the client fully active
        return res.json({
          emailSubject: `Exclusive Loyalty Reward: We value your journey with us!`,
          emailBody: `Dear Customer,\n\nWe noticed you are in our key [${segment}] tier. We appreciate your tenure of ${avgTenure} months and want to ensure you have the best experience. Here is an exclusive offer tailored just for you.\n\nWarm regards,\nRetention Team`,
          offerDetails: "Get 20% discount on your next 3 billing cycles.",
          playbookSteps: [
            "Trigger proactive email campaign with unique discount code.",
            "Schedule follow-up phone call if no click-through within 3 days.",
            "Alert account manager to review historical support tickets."
          ],
          outreachScript: `Hi [Customer Name], this is from customer success. I noticed your tenure of ${avgTenure} months and wanted to personally thank you, and offer a special 20% off on your plan...`,
          isFallback: true
        });
      }

      const prompt = `You are an expert Chief Marketing Officer and Churn Prevention automated strategist.
Analyze the following customer segment and design an elite, high-conversion retention campaign.
Segment Data:
- Segment Name: ${segment}
- Churn Risk Level: ${riskScore} (0-100 scale)
- Average Tenure: ${avgTenure} months
- Average Monthly Charges: $${monthlyCharges}
- Core Behavior Profile: ${keyBehavior}

Formulate an actionable campaign with structured items:
1. High-impact Email Subject Line.
2. Formatted Email body copy (rich, personal, addressing the behavior profile).
3. Elite Offer Details (promos, incentives, or billing reliefs specific to the monthly charges).
4. Concrete Account Management Playbook (step-by-step outreach sequence).
5. Conversational phone / chat outreach script.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an Elite Customer Retention Specialist and Data Scientist. You communicate with clarity, high professional style, and extreme metrics-driven personalization.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              emailSubject: {
                type: Type.STRING,
                description: "Retention-centric compelling subject line"
              },
              emailBody: {
                type: Type.STRING,
                description: "Full body text of the personalized outreach email"
              },
              offerDetails: {
                type: Type.STRING,
                description: "Unique high-incentive offer crafted for this customer segment"
              },
              playbookSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Chronological operational steps for active retention"
              },
              outreachScript: {
                type: Type.STRING,
                description: "Phone script or live-chat outreach script for human reps"
              }
            },
            required: ["emailSubject", "emailBody", "offerDetails", "playbookSteps", "outreachScript"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Empty response received from Gemini API");
      }

      const campaignData = JSON.parse(responseText.trim());
      res.json(campaignData);
    } catch (error: any) {
      console.error("Gemini API campaign generation failed:", error);
      res.status(500).json({
        error: "Campaign generation failed",
        details: error?.message || String(error)
      });
    }
  });

  // Vite Assets Serving in Development vs. Production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("[Express] Mounted Vite middleware successfully.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log(`[Express] Serving static assets from ${distPath}`);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Express] Server running on port ${PORT} (Ingress Route ready)`);
  });
}

startServer();
