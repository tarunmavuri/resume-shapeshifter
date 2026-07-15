import Groq from "groq-sdk";

if (!process.env.GROQ_API_KEY) {
  throw new Error(
    "[Groq Client] GROQ_API_KEY is not set. Add it to .env.local: GROQ_API_KEY=gsk_..."
  );
}

export const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export const GROQ_MODEL = "llama-3.3-70b-versatile";
