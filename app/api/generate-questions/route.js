// app/api/generate-questions/route.js
import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req) {
  try {
    const { role, description, experience } = await req.json();

    if (!role || !description || !experience) {
      return NextResponse.json(
        { error: "role, description, and experience are required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI API KEY is missing" },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
    });

    const prompt = `
You are an expert technical interviewer.

Generate EXACTLY 5 interview questions with answers for this candidate:

Role: ${role}
Job Description / Tech Stack: ${description}
Years of Experience: ${experience}

Return ONLY valid JSON (no Markdown, no backticks, no commentary).
The JSON must be an array of 5 objects. Each object must have:
- "Question": the question text
- "Answer": a strong example answer

Example format:
[
  { "Question": "Q1 here", "Answer": "Answer 1 here" },
  { "Question": "Q2 here", "Answer": "Answer 2 here" }
]
`;

    const result = await model.generateContent(prompt);
    let text = result.response.text();

    // Remove possible ```json ``` wrappers just in case
    text = text.replace(/```json/gi, "").replace(/```/g, "").trim();

    let questions;
    try {
      questions = JSON.parse(text);
    } catch (e) {
      console.error("JSON parse error from Gemini:", e, "raw:", text);
      return NextResponse.json(
        { error: "Gemini returned invalid JSON", raw: text },
        { status: 500 }
      );
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json(
        { error: "Gemini returned empty or invalid questions", raw: questions },
        { status: 500 }
      );
    }

    // Ensure each item has Question and Answer
    const normalized = questions.map((q) => ({
      Question: q.Question ?? q.question ?? "",
      Answer: q.Answer ?? q.answer ?? "",
    }));

    return NextResponse.json({ questions: normalized });
  } catch (err) {
    console.error("Server error /api/generate-questions:", err);
    return NextResponse.json(
      { error: "Server error", detail: String(err) },
      { status: 500 }
    );
  }
}
