const https = require("https");

// ─── Groq Configuration ─────────────────────────────────────
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";

// ─── Generate Cover Letter ─────────────────────────────────

const COVER_LETTER_PROMPT = `You are an expert cover letter writer and career strategist. Based on a candidate's resume and a job description, write a professional, compelling cover letter that highlights the candidate's strengths and demonstrates genuine interest in the role.

The cover letter should:
- Be 3-4 paragraphs
- Have a clear structure: Opening (interest in role), Body (relevant skills & achievements), Closing (call to action)
- Use professional but personable tone
- Include specific references to the job requirements
- Quantify achievements where possible
- Show personality while remaining professional

IMPORTANT: Respond ONLY with valid JSON. No markdown, no code fences.

Return this exact JSON structure:
{
  "coverLetter": "<Complete cover letter text formatted for printing. Use \\n for paragraphs. Start with [Your Name], [Your Address], [Date] at top. Use proper business letter format.>"
}`;

/**
 * Generate a tailored cover letter
 * @param {string} resume - Candidate's resume text
 * @param {string} jobDescription - Job description
 * @returns {Promise<string>} Generated cover letter
 */
function generateCoverLetter(resume, jobDescription) {
  return new Promise((resolve, reject) => {
    const userPrompt = `Candidate Resume:\n\n${resume}\n\n---\n\nJob Description:\n\n${jobDescription}\n\nWrite a professional cover letter for this candidate applying to this job.`;

    const payload = JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: COVER_LETTER_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.5,
      max_tokens: 2000,
      response_format: { type: "json_object" },
    });

    const url = new URL(GROQ_API_URL);
    const options = {
      hostname: url.hostname,
      port: 443,
      path: url.pathname,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Length": Buffer.byteLength(payload),
      },
    };

    const req = https.request(options, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => {
        const body = Buffer.concat(chunks).toString();

        if (res.statusCode !== 200) {
          try {
            const errData = JSON.parse(body);
            reject(new Error(`Groq API Error: ${errData.error?.message || "Unknown"}`));
          } catch {
            reject(new Error(`Groq API Error: ${body}`));
          }
          return;
        }

        try {
          const data = JSON.parse(body);
          const content = data.choices?.[0]?.message?.content;

          if (!content) {
            reject(new Error("No content from Groq API"));
            return;
          }

          const result = JSON.parse(content);
          resolve(result.coverLetter);
        } catch (err) {
          reject(new Error(`Failed to parse response: ${err.message}`));
        }
      });
    });

    req.on("error", reject);
    req.write(payload);
    req.end();
  });
}

module.exports = {
  generateCoverLetter,
};
