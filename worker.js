const cors = {
  "Access-Control-Allow-Origin": "https://mo7amed-abdelnaser.github.io",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
});
const system = `You are PharmaMind, an educational study assistant for pharmacy students.
Use ONLY the supplied lecture text for lecture-grounded study generation. Never invent facts or claim a statement is in the lecture if it is not.
Return valid JSON only. Keep the requested language. Be accurate, clear and appropriate for undergraduate pharmacy students.
For medical/drug information, clearly label uncertainty and state that output is educational, not clinical advice.`;

async function askAI(env, messages, max_tokens = 5000) {
  if (!env.OPENAI_API_KEY) throw new Error("AI service is not configured. Add OPENAI_API_KEY as a Worker secret.");
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Authorization": `Bearer ${env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.25,
      max_tokens,
      response_format: { type: "json_object" },
      messages: [{ role: "system", content: system }, ...messages]
    })
  });
  const payload = await res.json();
  if (!res.ok) throw new Error(payload.error?.message || `AI provider returned ${res.status}`);
  const content = payload.choices?.[0]?.message?.content;
  if (!content) throw new Error("The AI returned an empty response.");
  return JSON.parse(content);
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
    const url = new URL(request.url);
    try {
      const body = await request.json();
      const lang = body.lang === "ar" ? "Arabic" : "English";
      if (url.pathname === "/api/study") {
        const lecture = String(body.text || "").slice(0, 100000).trim();
        if (lecture.length < 200) return json({ error: "Please provide at least 200 characters of lecture text." }, 400);
        const mcqCount = Math.min(20, Math.max(1, Number(body.mcqCount) || 8));
        const flashCount = Math.min(20, Math.max(0, Number(body.flashCount) || 8));
        const result = await askAI(env, [{
          role: "user",
          content: `Generate ${mcqCount} multiple-choice questions and ${flashCount} flashcards in ${lang}.
LECTURE TEXT:
${lecture}

Return this exact JSON shape:
{
 "mcqs":[{"question":"...","options":["A","B","C","D"],"answerIndex":0,"explanation":"...","sourceQuote":"Exact short quote from lecture","grounded":true}],
 "flashcards":[{"front":"...","back":"..."}],
 "stats":{"generated":${mcqCount},"ungrounded":0}
}
Rules: each MCQ has exactly 4 options and one unambiguous correct answer. Avoid duplicate questions. sourceQuote must be copied verbatim from lecture and short enough to locate. Only mark grounded true when the answer and explanation are directly supported by the quote. If no adequate support exists, mark grounded false and say so in explanation. Do not make up page numbers.`
        }], 6500);
        if (!Array.isArray(result.mcqs) || !Array.isArray(result.flashcards)) throw new Error("AI response format was incomplete.");
        result.mcqs = result.mcqs.slice(0, mcqCount).map(q => ({
          question: String(q.question || ""),
          options: Array.isArray(q.options) ? q.options.slice(0,4).map(String) : [],
          answerIndex: Math.max(0, Math.min(3, Number(q.answerIndex) || 0)),
          explanation: String(q.explanation || ""),
          sourceQuote: String(q.sourceQuote || ""),
          grounded: q.grounded === true
        })).filter(q => q.question && q.options.length === 4);
        result.flashcards = result.flashcards.slice(0, flashCount);
        result.stats = { generated: result.mcqs.length, ungrounded: result.mcqs.filter(q => !q.grounded).length };
        return json(result);
      }
      if (url.pathname === "/api/interactions") {
        const drugs = [...new Set((body.drugs || []).map(x => String(x).trim()).filter(Boolean))].slice(0,8);
        if (drugs.length < 2) return json({ error: "Add at least two medicines." }, 400);
        const result = await askAI(env, [{
          role: "user",
          content: `Assess possible known interactions for these medicine names: ${drugs.join(", ")}.
Respond in ${lang}. Return JSON {"pairs":[{"drugs":["drug1","drug2"],"severity":"major|moderate|minor|none-known|unknown","mechanism":"...","clinicalEffect":"...","management":"...","confidence":"high|medium|low","sources":["source name or URL"]}],"summary":"..."}.
Do not imply absence of interaction from lack of knowledge. If uncertain or unable to verify, use severity "unknown" and low confidence. Do not invent citations, source URLs, doses, or patient-specific recommendations. Explain that a pharmacist/clinician must verify against a current authoritative database. This is educational information only.`
        }], 4500);
        if (!Array.isArray(result.pairs)) throw new Error("AI interaction response was incomplete.");
        return json({ ...result, summary: `${result.summary || ""} Educational information only — verify every result using an up-to-date professional drug reference.` });
      }
      return json({ error: "Unknown API endpoint" }, 404);
    } catch (error) {
      return json({ error: error.message || "Unexpected server error" }, 500);
    }
  }
};
