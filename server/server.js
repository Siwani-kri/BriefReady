
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "100kb" }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateWithRetry(config) {
  const delays = [2000, 4000, 8000];

  for (let attempt = 0; ; attempt++) {
    try {
      return await ai.models.generateContent(config);
    } catch (error) {
      const status = error.status || error.code;

      const retryable = [500, 502, 503, 504].includes(Number(status));

      if (!retryable || attempt >= delays.length) {
        throw error;
      }

      console.log(`Gemini temporarily unavailable. Retrying in ${delays[attempt] / 1000}s...`);
      await sleep(delays[attempt]);
    }
  }
}


const analysisSchema = {
  type: "OBJECT",
  properties: {
    confirmed: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          text: { type: "STRING" },
          explanation: { type: "STRING" }
        },
        required: ["text", "explanation"]
      }
    },
    unclear: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          text: { type: "STRING" },
          explanation: { type: "STRING" },
          relatedRequirement: { type: "STRING" }
        },
        required: ["text", "explanation", "relatedRequirement"]
      }
    },
    missing: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          text: { type: "STRING" },
          explanation: { type: "STRING" },
          relatedRequirement: { type: "STRING" }
        },
        required: ["text", "explanation", "relatedRequirement"]
      }
    },
    deliverables: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          title: { type: "STRING" },
          description: { type: "STRING" },
          sourceRequirement: { type: "STRING" }
        },
        required: ["title", "description", "sourceRequirement"]
      }
    },
    questions: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          question: { type: "STRING" },
          priority: { type: "STRING", enum: ["High", "Medium", "Low"] },
          reason: { type: "STRING" }
        },
        required: ["question", "priority", "reason"]
      }
    }
  },
  required: [
    "confirmed",
    "unclear",
    "missing",
    "deliverables",
    "questions"
  ]
};


app.get("/", (req, res) => {
  res.json({ message: "BriefReady API is running successfully." });
});

app.post("/api/analyze", async (req, res) => {
  try {
    const { request } = req.body;

    if (!request || typeof request !== "string" || !request.trim()) {
      return res.status(400).json({
        error: "Please provide a valid project request."
      });
    }

    if (request.length > 12000) {
      return res.status(400).json({
        error: "Request is too long. Maximum 12,000 characters."
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "Gemini API key is not configured."
      });
    }



const prompt = `
You are BriefReady, an AI assistant that analyses client project requests.

CLIENT MESSAGE:
"""
${request}
"""

Analyse the message and return five sections.

1. CONFIRMED:
- Include only requirements explicitly stated by the client.
- Copy the exact phrase from the original message.
- Explain briefly why it is confirmed.
- Do not remove or weaken an explicitly requested requirement.


2. UNCLEAR:
- Identify statements that are vague or underspecified.
- Quote the exact original phrase in text.
- Explain what specific detail needs clarification.
- If the unclear detail relates to a confirmed requirement, put that requirement's exact original phrase in relatedRequirement.
- Never mark an explicitly requested requirement itself as unclear merely because its implementation details are unknown.
- If no related confirmed requirement exists, use an empty string for relatedRequirement.

3. MISSING:
- Identify important project decisions that the client has not mentioned.
- Use a short descriptive label in text.
- Explain why confirmation is needed.
- If the missing detail relates to a confirmed requirement, put that requirement's exact original phrase in relatedRequirement.
- Never repeat a confirmed requirement as missing.
- If no related confirmed requirement exists, use an empty string for relatedRequirement.

4. DELIVERABLES:
- Suggest practical deliverables based ONLY on confirmed requirements.
- Every deliverable must have a sourceRequirement copied exactly from the original client message.
- Do not add features that the client did not request.
- Do not treat suggested implementation choices as client-approved decisions.
- If implementation details are undecided, keep the deliverable general.
- If no meaningful deliverables can be identified, return an empty array.

5. CLARIFICATION QUESTIONS:
- Generate useful questions based on unclear statements and missing information.
- Prioritise questions as High, Medium or Low.
- High: answers that could significantly change scope or block development.
- Medium: important implementation or planning decisions.
- Low: useful details that can be decided later.
- Questions may clarify HOW a confirmed requirement should work, but must never imply that the requirement itself is unconfirmed.
- Avoid duplicate questions.

STRICT CONSISTENCY RULES:
- A requirement explicitly stated by the client must remain CONFIRMED.
- Never place the same requirement in both CONFIRMED and MISSING.
- Never place the same requirement in both CONFIRMED and UNCLEAR.
- A confirmed requirement may have unresolved implementation details. Classify only those details as UNCLEAR or MISSING.
- Example: If the client requests "order tracking", keep "order tracking" CONFIRMED. Its tracking method may be MISSING or UNCLEAR.
- Do not invent features such as admin dashboards, customer accounts or authentication unless explicitly requested. If relevant, ask whether they are needed as optional scope decisions.
- Every unclear or missing item must distinguish the unresolved detail from the confirmed requirement.
- relatedRequirement must contain the exact original phrase of the associated confirmed requirement, or an empty string.

IMPORTANT:
- Never invent client requirements.
- Do not assume standard website features.
- Keep the analysis relevant to the actual message.
- Return empty arrays when no findings are appropriate.
- Be concise and specific.
`;



    const response = await generateWithRetry({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: analysisSchema,
        temperature: 0.2
      }
    });

    const analysis = JSON.parse(response.text);

    // Verify that confirmed and unclear evidence exists in the original message.
   
const original = request.toLowerCase();

// Normalise text for reliable comparison.
const normalize = (value) =>
  value
    .toLowerCase()
    .replace(/:\s*to be confirmed/gi, "")
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// Validate confirmed requirements against the original message.
analysis.confirmed = (analysis.confirmed || []).filter(item =>
  typeof item.text === "string" &&
  original.includes(item.text.toLowerCase())
);

// Remove pending items that repeat an already confirmed requirement.
const confirmedTexts = analysis.confirmed.map(item =>
  normalize(item.text)
);


const validatePendingItems = (items) =>
  (items || []).filter(item => {
    if (typeof item.text !== "string") {
      return false;
    }

    const pendingText = normalize(item.text);

    // Remove an exact repetition of a confirmed requirement.
    if (confirmedTexts.includes(pendingText)) {
      return false;
    }

    const related = normalize(item.relatedRequirement || "");

    // No related confirmed requirement is acceptable.
    if (!related) {
      item.relatedRequirement = "";
      return true;
    }

    // Keep the relationship only if it matches a confirmed requirement.
    const matchedRequirement = analysis.confirmed.find(
      requirement => normalize(requirement.text) === related
    );

    if (matchedRequirement) {
      item.relatedRequirement = matchedRequirement.text;
    } else {
      item.relatedRequirement = "";
    }

    return true;
  });

analysis.unclear = validatePendingItems(analysis.unclear);
analysis.missing = validatePendingItems(analysis.missing);


// Validate deliverables against the original client message
// and the confirmed requirements.
analysis.deliverables = (analysis.deliverables || []).filter(item => {
  if (typeof item.sourceRequirement !== "string") {
    return false;
  }

  const source = normalize(item.sourceRequirement);

  if (!source || !original.includes(item.sourceRequirement.toLowerCase())) {
    return false;
  }

  return confirmedTexts.some(confirmedText =>
    confirmedText.includes(source) ||
    source.includes(confirmedText)
  );
});


    res.json(analysis);

  } catch (error) {
    console.error("Analysis error:", error);

    res.status(500).json({
      error: error.message || "Unknown server error"
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`BriefReady server running on port ${PORT}`);
});
