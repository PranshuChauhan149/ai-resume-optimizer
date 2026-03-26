const https = require("https");

// ─── Groq Configuration ─────────────────────────────────────
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";

// ─── Generate Mock Interview Questions ──────────────────────

const INTERVIEW_PROMPT = `You are an expert technical interviewer and career coach. Based on a Job Description, generate 10 challenging but fair interview questions that a hiring manager would typically ask for this role.

IMPORTANT: Respond ONLY with valid JSON. No markdown, no code fences, no explanation text outside the JSON.

Return this exact JSON structure:
{
  "interviewQuestions": [
    {
      "question": "<Full question text>",
      "category": "<Technical|Behavioral|Problem-Solving|Experience|Culture-Fit>",
      "difficulty": "<Beginner|Intermediate|Advanced>",
      "tips": "<Brief tip for preparing/answering this question>"
    }
  ],
  "interviewTips": [
    "<General tip 1 for this role>",
    "<General tip 2 for this role>",
    "<General tip 3 for this role>"
  ]
}`;

/**
 * Generate mock interview questions based on job description
 * @param {string} jobDescription - Job description text
 * @returns {Promise<Object>} Interview questions and tips
 */
function generateInterviewQuestions(jobDescription) {
  return new Promise((resolve, reject) => {
    const userPrompt = `Job Description:\n\n${jobDescription}\n\nGenerate 10 challenging interview questions for this role with tips on how to answer them.`;

    const payload = JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: INTERVIEW_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.4,
      max_tokens: 4000,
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
          resolve(result);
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
  generateInterviewQuestions,
};
