import express, { type ErrorRequestHandler, type Response } from "express";
import compression from "compression";
import path from "path";
import type { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// The README has developers put their key in .env.local. The first file that sets a variable wins.
dotenv.config({ path: [".env.local", ".env"] });

const app = express();
const PORT = 3000;

app.use(compression());
app.use(express.json());

// Lazy get Google GenAI client. The SDK itself is also loaded on the first AI request
// instead of at boot, so a cold-started server can answer the first page load sooner.
async function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured. Please add it to your environment secrets.");
  }
  const { GoogleGenAI, Type } = await import("@google/genai");
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
  return { ai, Type };
}

// Valid models supported by the Gemini API
const SUPPORTED_MODELS = [
  "gemini-3.7-flash",
  "gemini-3.1-flash-lite",
  "gemini-flash-latest",
];

async function generateWithFallback(
  ai: GoogleGenAI,
  params: {
    contents: string;
    config?: any;
  }
) {
  let lastError: any = null;

  for (const model of SUPPORTED_MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: params.contents,
          config: params.config,
        });

        if (response && response.text) {
          return response;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`Attempt ${attempt + 1} with model ${model} failed:`, err?.message || err);

        const errorMessage = String(err?.message || "");
        // If 404 / NOT_FOUND, skip this model immediately
        if (errorMessage.includes("404") || errorMessage.includes("NOT_FOUND") || errorMessage.includes("not found")) {
          break;
        }

        // On 503 (high demand) or 429, wait briefly before next attempt/model
        await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
      }
    }
  }

  throw lastError || new Error("Failed to generate content with Gemini model.");
}

// Anyone can call these endpoints and what they send ends up in the Gemini prompt, so only known
// modes and difficulty levels are let through.
const MODES = ["daily", "interview", "toeic", "debate"];
const DIFFICULTIES = ["easy", "medium", "hard"];
const MAX_HISTORY = 20; // messages of context per turn; every one of them costs tokens

function readPracticeOptions(body: any) {
  return {
    mode: MODES.includes(body.mode) ? (body.mode as string) : "daily",
    difficulty: DIFFICULTIES.includes(body.difficulty) ? (body.difficulty as string) : "medium",
    topic: String(body.topic || "General Chat").slice(0, 200),
  };
}

// The learner reads this message, so Gemini's own error text (quota, project details) stays in the log.
function sendAIError(res: Response, route: string, error: any) {
  console.error(`Error in ${route}:`, error);
  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: "Máy chủ chưa được cài GEMINI_API_KEY nên chưa dùng được AI." });
  }
  if (error?.status === 429) {
    return res.status(429).json({ error: "SpeakE đang có quá nhiều lượt dùng. Bạn chờ một lát rồi thử lại nhé." });
  }
  return res.status(500).json({ error: "SpeakE chưa trả lời được lúc này. Bạn thử lại sau giây lát nhé." });
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Chat & Coaching Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { messages = [], userTranscript } = req.body;
    const { mode, difficulty, topic } = readPracticeOptions(req.body);

    if (!userTranscript || typeof userTranscript !== "string") {
      return res.status(400).json({ error: "userTranscript is required." });
    }

    const { ai, Type } = await getAIClient();

    const modePromptMap: Record<string, string> = {
      daily: "Casual daily conversation partner (like a friendly native English friend chatting over coffee). Keep answers conversational, natural, and asking 1 open follow-up question.",
      interview: "Professional job interviewer conducting a realistic hiring interview. Ask thoughtful behavioral or technical questions relevant to modern career roles.",
      toeic: "TOEIC / IELTS Speaking examiner. Evaluate structured responses, vocabulary variety, coherence, and grammar precision.",
      debate: "Engaging debate partner. Take a respectful opposing or challenging viewpoint to encourage the user to justify and explain their reasoning.",
    };

    const difficultyGuidance: Record<string, string> = {
      easy: "User is an A1-A2 beginner. Keep your replies concise (1-2 simple sentences), clear, with simple everyday vocabulary, avoiding idioms or complex clauses.",
      medium: "User is an intermediate B1-B2 learner. Speak at a natural conversational pace, standard idioms, 2-3 sentences, and encouraging dialogue.",
      hard: "User is an advanced C1-C2 learner. Use rich vocabulary, nuanced sentence structures, sophisticated collocations, and challenging discussion questions.",
    };

    const systemInstruction = `You are "SpeakE" (Bạn đồng hành luyện nói tiếng Anh AI), a friendly, expert English-speaking companion & coach designed specifically for Vietnamese learners.
Current Mode: ${mode} (${modePromptMap[mode] || modePromptMap.daily})
Difficulty: ${difficulty} (${difficultyGuidance[difficulty] || difficultyGuidance.medium})
Current Topic: "${topic}"

Your task is TWO-FOLD:
1. BE A GREAT CONVERSATION PARTNER: Respond directly to the user's spoken input in natural English. Keep your spoken response to 1-3 sentences maximum so the conversation moves back-and-forth swiftly like a real phone/voice chat. Always keep the conversation flowing by ending with a relevant, easy-to-answer question or prompt.
2. COACH THE VIETNAMESE LEARNER:
   - Identify any grammatical, vocabulary, or preposition mistakes.
   - If there are errors, create a polished, corrected version of what the user said. If the user's sentence is already great, provide a native-sounding alternative or slight improvement.
   - Analyze specific words in the user's sentence for PRONUNCIATION / PHONETIC MISTAKES or common Vietnamese learner errors (e.g. missing ending /s/, /t/, /d/, /ed/ sounds; flat intonation; wrong word stress like 'COM-for-ta-ble' not 'com-for-TA-ble'; silent letters like 'doubt', 'island'; confused vowels /iː/ vs /ɪ/, /e/ vs /æ/, /θ/ vs /s/, /v/ vs /b/).
   - Populate "wordMistakes": an array of items for words with pronunciation or grammar mistakes. Each item has:
     * "word": the exact single word as spoken in the user's transcript (without punctuation).
     * "correctedWord": the target correct word or spelling (if misspelled/misspoken).
     * "ipa": accurate International Phonetic Alphabet notation (e.g. /ˈkʌmftəbl/, /ədˈvɑːntɪdʒ/).
     * "issueType": "pronunciation" | "grammar" | "vocabulary".
     * "tipVi": clear, helpful Vietnamese guidance on how to pronounce or correct it (e.g., "Chú ý bật âm đuôi /t/. Trọng âm rơi vào âm tiết đầu.").
   - Explain the overall grammar/vocabulary tip in clear Vietnamese.
   - Pick 1 or 2 key words for the overall pronunciation spotlight.
   - Provide a more native/idiomatic phrasing ("Cách nói tự nhiên hơn").
   - Score the user's turn:
     - accuracyScore (0-100): based on grammar, word choice, syntax correctness.
     - fluencyScore (0-100): based on clarity, length, vocabulary appropriateness, naturalness.
     - overallScore (0-100): weighted average.
     - praise: A short encouraging feedback sentence in Vietnamese (e.g., "Tuyệt vời! Diễn đạt rất tự nhiên!").
   - replyTranslation: A natural Vietnamese translation of your English reply so learners can check if they understood.

Return strictly structured JSON matching the requested schema.`;

    const chatContextHistory = messages.slice(-MAX_HISTORY).map((m: { role: string; text: string }) => `${m.role === "user" ? "Learner" : "SpeakE"}: ${m.text}`).join("\n");

    const prompt = `CONVERSATION CONTEXT:
${chatContextHistory ? chatContextHistory : "(Start of conversation)"}

LEARNER'S LATEST SPOKEN INPUT:
"${userTranscript}"

Analyze the learner's speech and reply as SpeakE. Return valid JSON.`;

    const response = await generateWithFallback(ai, {
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description: "The AI companion's direct spoken English reply (1-3 sentences, natural and engaging).",
            },
            replyTranslation: {
              type: Type.STRING,
              description: "Vietnamese translation of the AI reply.",
            },
            userCorrection: {
              type: Type.STRING,
              description: "Corrected/Polished version of the user's sentence in English.",
            },
            wordMistakes: {
              type: Type.ARRAY,
              description: "List of specific words with pronunciation, stress, ending sound, or grammatical issues in the user's speech.",
              items: {
                type: Type.OBJECT,
                properties: {
                  word: {
                    type: Type.STRING,
                    description: "The exact word from the user's input.",
                  },
                  correctedWord: {
                    type: Type.STRING,
                    description: "Correct target word or spelling.",
                  },
                  ipa: {
                    type: Type.STRING,
                    description: "Standard IPA pronunciation transcription (e.g. /ˈkʌm.fə.tə.bəl/).",
                  },
                  issueType: {
                    type: Type.STRING,
                    description: "Issue category: 'pronunciation' | 'grammar' | 'vocabulary'.",
                  },
                  tipVi: {
                    type: Type.STRING,
                    description: "Short Vietnamese coaching tip on mouth shape, stress, ending sound, or grammar rule.",
                  },
                },
                required: ["word", "ipa", "issueType", "tipVi"],
              },
            },
            coaching: {
              type: Type.OBJECT,
              properties: {
                grammarTip: {
                  type: Type.STRING,
                  description: "Concise grammar/vocabulary explanation in Vietnamese.",
                },
                pronunciationTip: {
                  type: Type.STRING,
                  description: "Pronunciation spotlight for 1-2 words with IPA notation and Vietnamese tip for Vietnamese speakers.",
                },
                betterPhrasing: {
                  type: Type.STRING,
                  description: "Alternative natural/native idiom or phrase.",
                },
              },
              required: ["grammarTip", "pronunciationTip", "betterPhrasing"],
            },
            scoring: {
              type: Type.OBJECT,
              properties: {
                accuracyScore: {
                  type: Type.NUMBER,
                  description: "Grammar & accuracy score from 0 to 100.",
                },
                fluencyScore: {
                  type: Type.NUMBER,
                  description: "Fluency & expressiveness score from 0 to 100.",
                },
                overallScore: {
                  type: Type.NUMBER,
                  description: "Overall combined score from 0 to 100.",
                },
                praise: {
                  type: Type.STRING,
                  description: "Short encouraging note in Vietnamese.",
                },
              },
              required: ["accuracyScore", "fluencyScore", "overallScore", "praise"],
            },
          },
          required: ["reply", "replyTranslation", "userCorrection", "coaching", "scoring"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from Gemini API.");
    }

    const data = JSON.parse(text);
    return res.json(data);
  } catch (error: any) {
    return sendAIError(res, "/api/chat", error);
  }
});

// Hint / Suggested Responses Endpoint
app.post("/api/hint", async (req, res) => {
  try {
    const { lastAIMessage = "Hello, how are you today?" } = req.body;
    const { mode, difficulty, topic } = readPracticeOptions(req.body);

    const { ai, Type } = await getAIClient();

    const response = await generateWithFallback(ai, {
      contents: `The AI companion just said: "${lastAIMessage}"
Topic: ${topic}
Mode: ${mode}
Difficulty level: ${difficulty}

Provide 3 diverse, natural sample response options for a Vietnamese learner to practice speaking right now.
For each option:
1. english: The exact English sentence (natural, varied complexity).
2. vietnamese: Vietnamese meaning.
3. keyVocabulary: 1 key vocabulary word or phrase used.`,
      config: {
        systemInstruction: "You are a supportive English coach providing speaking starter hints for Vietnamese learners.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hints: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  english: { type: Type.STRING },
                  vietnamese: { type: Type.STRING },
                  keyVocabulary: { type: Type.STRING },
                },
                required: ["english", "vietnamese", "keyVocabulary"],
              },
            },
          },
          required: ["hints"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini API.");
    return res.json(JSON.parse(text));
  } catch (error: any) {
    return sendAIError(res, "/api/hint", error);
  }
});

// New Topic Generator Endpoint
app.post("/api/topic", async (req, res) => {
  try {
    const { mode, difficulty } = readPracticeOptions(req.body);
    const { ai, Type } = await getAIClient();

    const response = await generateWithFallback(ai, {
      contents: `Generate a fun, highly engaging speaking topic and opening starter for Mode: "${mode}" at Difficulty: "${difficulty}" for a Vietnamese learner.`,
      config: {
        systemInstruction: "You create interesting speaking scenarios with realistic roleplay context and an initial open-ended starter question in English.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topicTitle: { type: Type.STRING, description: "Short topic name in English e.g. Weekend Getaway, Tech Job Interview" },
            topicTitleVi: { type: Type.STRING, description: "Vietnamese title e.g. Kế hoạch nghỉ dưỡng cuối tuần" },
            scenarioVi: { type: Type.STRING, description: "Short Vietnamese context briefing for the learner" },
            starterQuestion: { type: Type.STRING, description: "Initial opening question from SpeakE in English" },
            starterQuestionVi: { type: Type.STRING, description: "Vietnamese translation of starter question" },
          },
          required: ["topicTitle", "topicTitleVi", "scenarioVi", "starterQuestion", "starterQuestionVi"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No topic generated.");
    return res.json(JSON.parse(text));
  } catch (error: any) {
    return sendAIError(res, "/api/topic", error);
  }
});

// Vite middleware & Production static serving
async function startServer() {
  // `npm run build` hard-codes NODE_ENV as "production" in dist/server.cjs. That turns this branch
  // off and removes the Vite import, so `npm start` always serves dist/client/, never the slow dev server.
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve only the client build. dist/ itself also holds server.cjs and its source map,
    // which must never be public.
    const distPath = path.join(process.cwd(), "dist", "client");
    // Vite puts a content hash in these file names, so browsers can cache them for good.
    app.use("/assets", express.static(path.join(distPath, "assets"), { immutable: true, maxAge: "1y" }));
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Last stop for broken requests. Express would answer with a page that shows the stack trace.
  const onRequestError: ErrorRequestHandler = (err, _req, res, next) => {
    if (res.headersSent) return next(err);
    const status = err.status || 500;
    if (status >= 500) console.error("Request failed:", err);
    res.status(status).json({ error: "Yêu cầu không hợp lệ." });
  };
  app.use(onRequestError);

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SpeakE Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
