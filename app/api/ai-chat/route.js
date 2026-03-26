import { NextResponse } from "next/server";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import dbConnect from "@/utils/dbConnect";
import Case from "@/models/Case";

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "how",
  "in",
  "is",
  "it",
  "of",
  "on",
  "or",
  "that",
  "the",
  "this",
  "to",
  "what",
  "when",
  "where",
  "which",
  "who",
  "why",
  "with",
]);

function normalizeText(value) {
  return (value || "").toString().toLowerCase();
}

function getQueryTokens(query) {
  return normalizeText(query)
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token && token.length > 2 && !STOP_WORDS.has(token));
}

function getUniqueTokens(tokens) {
  return Array.from(new Set(tokens));
}

function extractCaseIdHint(query) {
  const normalized = normalizeText(query);
  const directMatch = normalized.match(/\bcase\s*id\s*[:#-]?\s*([a-z0-9-]+)\b/);
  if (directMatch?.[1]) return directMatch[1];

  const genericIdMatch = normalized.match(/\bid\s*[:#-]?\s*([a-z0-9-]+)\b/);
  return genericIdMatch?.[1] || null;
}

function countMatchedTokens(text, tokens) {
  return tokens.reduce((count, token) => (text.includes(token) ? count + 1 : count), 0);
}

function scoreCaseForQuery(caseItem, query, tokens) {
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
  if (caseIdHint && normalizeText(caseItem.caseId).includes(caseIdHint)) {
    score += 20;
  }
  if (queryText.includes("fir") && normalizeText(caseItem.courtId) && queryText.includes(normalizeText(caseItem.courtId))) {
    score += 10;
  }
  if (uniqueTokens.length >= 3 && coverageRatio < 0.34) score -= 8;

  return score;
}

export async function POST(req) {
  try {
    const body = await req.json();
    const message = body?.message || body?.prompt;

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "No valid 'message' or 'prompt' provided." },
        { status: 400 }
      );
    }

    await dbConnect();
    const allCases = await Case.find({})
      .select("caseId courtId caseType caseDescription petitioner respondent status startDateTime submittedBy totalEvidences")
      .lean();

    const tokens = getQueryTokens(message);
    const queryText = normalizeText(message);
    const caseIdHint = extractCaseIdHint(queryText);

    const candidateCases = caseIdHint
      ? allCases.filter((caseItem) => normalizeText(caseItem.caseId).includes(caseIdHint))
      : allCases;

    const rankedCases = candidateCases
      .map((caseItem) => ({
        caseItem,
        score: scoreCaseForQuery(caseItem, message, tokens),
      }))
      .sort((a, b) => b.score - a.score);

    const topMatches = rankedCases
      .filter((item) => item.score >= 4)
      .slice(0, 5)
      .map((item) => item.caseItem);

    const contextCases = topMatches;
    const contextBlock = JSON.stringify(contextCases, null, 2);

    const systemPrompt =
      "You are a case analysis assistant for TraceX. " +
      "Answer the user question directly and prioritize intent from the user query over generic category summaries. " +
      "Use only the provided case context when you mention case facts. " +
      "If the query asks for filtering/counting/comparison, compute from the context and explain briefly. " +
      "If there are no relevant cases in context, clearly say no matching case was found for the query. " +
      "If context is insufficient, say exactly what is missing instead of guessing.";

    const llm = new ChatGoogleGenerativeAI({
      model: "gemini-2.5-flash",
      temperature: 0.2,
      apiKey: process.env.GOOGLE_API_KEY,
    });

    const response = await llm.invoke([
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: `User Query:\n${message}\n\nCase Context:\n${contextBlock}\n\nReturn a concise, query-focused answer.`,
      },
    ]);

    if (!response.content) {
      throw new Error("AI response is empty.");
    }

    return NextResponse.json({ reply: response.content }, { status: 200 });
  } catch (error) {
    console.error("Error in AI Chat route:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong." },
      { status: 500 }
    );
  }
}
