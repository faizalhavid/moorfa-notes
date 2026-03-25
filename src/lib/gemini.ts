import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = import.meta.env.PUBLIC_GEMINI_API_KEY;

if (!apiKey) {
    throw new Error("PUBLIC_GEMINI_API_KEY is not set in environment variables.");
}

const genAI = new GoogleGenerativeAI(apiKey);

export const geminiModel = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
});