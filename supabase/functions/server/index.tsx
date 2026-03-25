import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

app.use('*', logger(console.log));

app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check
app.get("/make-server-4745f01b/health", (c) => {
  return c.json({ status: "ok", service: "moorfa-notes" });
});

// ─── AI: Enhance note content ──────────────────────────────────
app.post("/make-server-4745f01b/ai/enhance", async (c) => {
  try {
    const { content } = await c.req.json();
    if (!content || typeof content !== "string") {
      return c.json({ error: "Missing or invalid 'content' field" }, 400);
    }

    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return c.json({ error: "GEMINI_API_KEY is not configured on the server" }, 500);
    }

    const prompt = `You are an expert writing assistant for a knowledge management application called Moorfa-Notes.

Your task: Transform the following rough notes into a well-structured, professional, and comprehensive Markdown document.

Guidelines:
- Preserve ALL key information from the original — do not omit anything important
- Enhance clarity, structure, and completeness significantly
- Use proper Markdown formatting: headers, bold, italic, bullet points, numbered lists, code blocks, blockquotes where appropriate
- Expand on points where helpful, adding context and professional language
- If there are technical terms, code snippets, or formulas, format them correctly
- Use a clear heading hierarchy (# for main title, ## for sections, ### for subsections)
- Return ONLY the enhanced Markdown content — no preamble, no meta-commentary

Original rough notes:
---
${content}
---

Enhanced version:`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.65,
            maxOutputTokens: 3072,
            topP: 0.9,
          },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      console.log(`Gemini API error (enhance): ${res.status} — ${errText}`);
      return c.json({ error: `Gemini API error: ${res.status}`, detail: errText }, 502);
    }

    const data = await res.json();
    const enhanced = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!enhanced) {
      console.log("Gemini returned no content:", JSON.stringify(data));
      return c.json({ error: "Gemini returned no content", detail: data }, 502);
    }

    return c.json({ enhanced, model: "gemini-2.0-flash" });
  } catch (err: any) {
    console.log(`Error in /ai/enhance: ${err.message}`);
    return c.json({ error: `Server error during enhancement: ${err.message}` }, 500);
  }
});

// ─── AI: Suggest tags ──────────────────────────────────────────
app.post("/make-server-4745f01b/ai/suggest-tags", async (c) => {
  try {
    const { content, title, existingTags } = await c.req.json();

    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return c.json({ error: "GEMINI_API_KEY is not configured" }, 500);
    }

    const existingTagList = Array.isArray(existingTags) ? existingTags.join(", ") : "";

    const prompt = `You are a tag suggestion assistant for a note-taking app called Moorfa-Notes.

Given the following note, suggest 3–5 concise, relevant tags.

Note title: ${title || "(untitled)"}
Note content:
---
${(content || "").slice(0, 1500)}
---
${existingTagList ? `Existing tags to avoid: ${existingTagList}` : ""}

Rules:
- Tags must be lowercase, single words or hyphenated (e.g. "design", "product-strategy")
- Be specific but general enough to be reusable
- Avoid generic tags like "note", "text", "content"
- Return ONLY a JSON array of strings, like: ["design", "typography", "research"]
- No explanation, no markdown, just the raw JSON array`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 200,
          },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      console.log(`Gemini API error (tags): ${res.status} — ${errText}`);
      return c.json({ error: `Gemini API error: ${res.status}` }, 502);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "[]";

    // Parse JSON array from response
    let suggestedTags: string[] = [];
    try {
      const match = rawText.match(/\[[\s\S]*?\]/);
      if (match) {
        suggestedTags = JSON.parse(match[0]);
      }
    } catch (parseErr) {
      console.log("Failed to parse tag suggestions:", rawText);
    }

    return c.json({ suggestedTags: suggestedTags.slice(0, 5) });
  } catch (err: any) {
    console.log(`Error in /ai/suggest-tags: ${err.message}`);
    return c.json({ error: `Server error during tag suggestion: ${err.message}` }, 500);
  }
});

// ─── Notes persistence (via KV store) ─────────────────────────
app.get("/make-server-4745f01b/notes", async (c) => {
  try {
    const items = await kv.getByPrefix("mn_note_");
    return c.json({ notes: items });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.put("/make-server-4745f01b/notes/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const note = await c.req.json();
    await kv.set(`mn_note_${id}`, note);
    return c.json({ success: true });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

Deno.serve(app.fetch);