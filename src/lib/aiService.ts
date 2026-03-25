import { geminiModel } from "./gemini";

export type EnhanceMode = "mindmap" | "detail" | "summary" | "perfect";

interface EnhanceResult {
    mode: EnhanceMode;
    content: string;
    originalLength: number;
    enhancedLength: number;
}

// --- Prompt builders ---
const ENHANCE_PROMPTS: Record<EnhanceMode, (content: string) => string> = {
    mindmap: (content) => `
You are a note-taking assistant that creates mini mind maps from brief notes.
The user is lazy to write long notes, so they write short bullet points. Your job is to expand it into a structured mini mind map.

Rules:
- Use indented markdown structure (## for main topics, - for subtopics, spaces for details)
- Keep it scannable and visual
- Detect and keep the original language (Bahasa Indonesia or English)
- Return ONLY the mind map content, no explanation

Note:
${content}
    `.trim(),

    detail: (content) => `
You are a note-taking assistant that expands brief notes into detailed, well-structured content.
The user wrote a short note. Expand it with relevant context, examples, and elaboration.

Rules:
- Add sections: background, key points, examples or use cases, action items (if applicable)
- Use headers and bullet points for readability
- Detect and keep the original language (Bahasa Indonesia or English)
- Do NOT add information that contradicts the original note
- Return ONLY the expanded content, no explanation

Note:
${content}
    `.trim(),

    summary: (content) => `
You are a note-taking assistant that distills notes into crisp, memorable summaries.
The user wants a TL;DR version of their note.

Rules:
- Max 3-5 bullet points, each one sentence
- Start each bullet with a strong action verb or key concept
- Detect and keep the original language (Bahasa Indonesia or English)
- Return ONLY the summary bullets, no explanation or headers

Note:
${content}
    `.trim(),

    perfect: (content) => `
You are a writing assistant that perfects notes into polished, professional content.
The user wrote a rough note. Rewrite it as a complete, well-structured document.

Rules:
- Fix grammar, spelling, and structure
- Improve clarity and flow while preserving the original meaning
- Add a clear title at the top
- Use appropriate sections/headers if needed
- Detect and keep the original language (Bahasa Indonesia or English)
- Return ONLY the perfected content, no explanation

Note:
${content}
    `.trim(),
};

// --- Enhance Note ---
export async function enhanceNote(
    content: string,
    mode: EnhanceMode = "perfect"
): Promise<EnhanceResult> {
    if (!content.trim()) {
        throw new Error("Cannot enhance an empty note.");
    }

    const prompt = ENHANCE_PROMPTS[mode](content);

    try {
        const result = await geminiModel.generateContent(prompt);
        const enhanced = result.response.text().trim();

        if (!enhanced) {
            throw new Error("AI returned empty enhanced content.");
        }

        return {
            mode,
            content: enhanced,
            originalLength: content.length,
            enhancedLength: enhanced.length,
        };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown AI error";
        throw new Error(`AI enhance [${mode}] failed: ${message}`);
    }
}

// --- Enhance All Modes (untuk preview semua sekaligus) ---
export async function enhanceAllModes(
    content: string
): Promise<Record<EnhanceMode, EnhanceResult>> {
    if (!content.trim()) {
        throw new Error("Cannot enhance an empty note.");
    }

    const modes: EnhanceMode[] = ["mindmap", "detail", "summary", "perfect"];

    const results = await Promise.allSettled(
        modes.map((mode) => enhanceNote(content, mode))
    );

    return Object.fromEntries(
        modes.map((mode, i) => {
            const result = results[i];
            if (result.status === "fulfilled") {
                return [mode, result.value];
            }
            // fallback jika salah satu mode gagal
            return [
                mode,
                {
                    mode,
                    content: `Failed to generate ${mode} version.`,
                    originalLength: content.length,
                    enhancedLength: 0,
                },
            ];
        })
    ) as Record<EnhanceMode, EnhanceResult>;
}

// --- Suggest Tags ---
export async function suggestTags(
    content: string,
    existingTags: string[]
): Promise<string[]> {
    if (!content.trim()) {
        throw new Error("Cannot suggest tags for empty note content.");
    }

    const prompt = `
You are a tagging assistant for a note-taking app.
Given the note content below, suggest 3-5 relevant tags.

Rules:
- Prefer reusing tags from this existing list if relevant: [${existingTags.join(", ")}]
- If no existing tags fit, create short, lowercase, hyphenated tags (e.g. "project-ideas")
- Return ONLY a valid JSON array of strings, example: ["tag1", "tag2", "tag3"]
- No explanation, no markdown fences, no extra text

Note:
${content}
    `.trim();

    try {
        const result = await geminiModel.generateContent(prompt);
        const raw = result.response.text().trim();

        const match = raw.match(/\[.*?\]/s);
        if (!match) {
            throw new Error(`AI did not return tag JSON. Raw: ${raw.slice(0, 200)}`);
        }

        const parsed = JSON.parse(match[0]);
        if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === "string")) {
            throw new Error("AI returned invalid tag format.");
        }

        // Normalize: lowercase + trim
        return parsed.map((tag: string) => tag.toLowerCase().trim());
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown AI error";
        throw new Error(`AI suggest tags failed: ${message}`);
    }
}