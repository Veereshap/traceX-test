import { NextResponse } from "next/server";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import dbConnect from "@/utils/dbConnect";
import Case from "@/models/Case";

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "how",
  "in", "is", "it", "of", "on", "or", "that", "the", "this", "to", "what",
  "when", "where", "which", "who", "why", "with",
]);

function normalizeText(value: unknown): string {
  return (value ?? "").toString().toLowerCase();
}

function getQueryTokens(query: string): string[] {
  return normalizeText(query)
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token && token.length > 2 && !STOP_WORDS.has(token));
}

function getUniqueTokens(tokens: string[]): string[] {
  return Array.from(new Set(tokens));
}

function extractCaseIdHint(query: string): string | null {
  const normalized = normalizeText(query);
  const directMatch = normalized.match(/\bcase\s*id\s*[:#-]?\s*([a-z0-9-]+)\b/);
  if (directMatch?.[1]) return directMatch[1];

  const genericIdMatch = normalized.match(/\bid\s*[:#-]?\s*([a-z0-9-]+)\b/);
  return genericIdMatch?.[1] || null;
}

function countMatchedTokens(text: string, tokens: string[]): number {
  return tokens.reduce((count, token) => (text.includes(token) ? count + 1 : count), 0);
}

function scoreCaseForQuery(caseItem: any, query: string, tokens: string[]): number {
  const caseTypeText = normalizeText(caseItem.caseType);
  const descriptionText = normalizeText(caseItem.caseDescription);
  const statusText = normalizeText(caseItem.status);
  const combinedText = normalizeText(
    [
      caseItem.caseId,
      caseItem.courtId,
      caseItem.caseType,
      caseItem.caseDescription,
      caseItem.petitioner,
      caseItem.respondent,
      caseItem.status,
      caseItem.submittedBy,
    ].join(" ")
  );

  const uniqueTokens = getUniqueTokens(tokens);
  const tokenCoverage = countMatchedTokens(combinedText, uniqueTokens);
  const coverageRatio = uniqueTokens.length > 0 ? tokenCoverage / uniqueTokens.length : 0;

  let score = tokenCoverage * 3;
  for (const token of tokens) {
    if (descriptionText.includes(token)) score += 4;
    if (caseTypeText.includes(token)) score += 1;
    if (statusText.includes(token)) score += 1;
  }

  const queryText = normalizeText(query);
  const caseIdHint = extractCaseIdHint(queryText);
  if (caseIdHint && normalizeText(caseItem.caseId).includes(caseIdHint)) score += 20;
  if (
    queryText.includes("fir") &&
    normalizeText(caseItem.courtId) &&
    queryText.includes(normalizeText(caseItem.courtId))
  ) {
    score += 10;
  }
  if (uniqueTokens.length >= 3 && coverageRatio < 0.34) score -= 8;

  return score;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = body?.message || body?.prompt;

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt missing" },
        { status: 400 }
      );
    }

    await dbConnect();
    const allCases = await Case.find({})
      .select("caseId courtId caseType caseDescription petitioner respondent status startDateTime submittedBy totalEvidences")
      .lean();

    const tokens = getQueryTokens(prompt);
    const queryText = normalizeText(prompt);
    const caseIdHint = extractCaseIdHint(queryText);

    const candidateCases = caseIdHint
      ? allCases.filter((caseItem: any) =>
          normalizeText(caseItem.caseId).includes(caseIdHint)
        )
      : allCases;

    const rankedCases = candidateCases
      .map((caseItem: any) => ({
        caseItem,
        score: scoreCaseForQuery(caseItem, prompt, tokens),
      }))
      .sort((a: any, b: any) => b.score - a.score);

    const topMatches = rankedCases
      .filter((item: any) => item.score >= 4)
      .slice(0, 5)
      .map((item: any) => item.caseItem);
    const contextCases = topMatches;

    const llm = new ChatGoogleGenerativeAI({
      model: "gemini-2.5-flash",
      temperature: 0.2,
      apiKey: process.env.GOOGLE_API_KEY,
    });

    const response = await llm.invoke([
      {
        role: "system",
        content:
          "You are a case analysis assistant for TraceX. " +
          "Answer the user question directly and prioritize intent from the user query over generic category summaries. " +
          "Use only the provided case context when you mention case facts. " +
          "If there are no relevant cases in context, clearly say no matching case was found for the query. " +
          "If context is insufficient, say what is missing instead of guessing.",
      },
      {
        role: "user",
        content: `User Query:\n${prompt}\n\nCase Context:\n${JSON.stringify(contextCases, null, 2)}\n\nReturn a concise, query-focused answer.`,
      },
    ]);

    return NextResponse.json({
      reply: response.content,
    });

  } catch (error: any) {
    console.error("AI ERROR:", error);

    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}