import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "AIzaSyYourActualKeyHere") {
      return NextResponse.json(
        { error: "API key is missing or still set to placeholder in .env.local" },
        { status: 400 }
      );
    }

    const { resume, jobDescription } = await req.json();

    if (!resume || !jobDescription) {
      return NextResponse.json(
        { error: "Please provide both resume and job description." },
        { status: 400 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
  model: "gemini-3.5-flash-lite",
  generationConfig: { responseMimeType: "application/json" },
});


    const prompt = `
    You are an expert ATS (Applicant Tracking System) resume optimizer.
    Analyze the RESUME against the JOB DESCRIPTION.
    Return ONLY valid JSON with this exact structure:
    {
      "originalScore": number,
      "newScore": number,
      "missingKeywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
      "freePreviewSummary": "A strong 3-line tailored professional summary.",
      "lockedFullResume": "The complete rewritten resume with high-impact bullet points matching the job description.",
      "lockedCoverLetter": "A tailored, ready-to-send cover letter."
    }

    RESUME:
    ${resume}

    JOB DESCRIPTION:
    ${jobDescription}
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const data = JSON.parse(text);

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return NextResponse.json(
      { error: error?.message || "Unknown server error" },
      { status: 500 }
    );
  }
}
