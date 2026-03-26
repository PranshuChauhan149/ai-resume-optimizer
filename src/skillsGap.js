const https = require("https");

// ─── Groq Configuration ─────────────────────────────────────
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";

// ─── Skills Gap Analysis ───────────────────────────────────

const SKILLS_GAP_PROMPT = `You are an expert skills gap analyst and career development coach. Analyze the gap between a candidate's skills and the job requirements.

IMPORTANT: Respond ONLY with valid JSON. No markdown, no code fences.

Return this exact JSON structure:
{
  "requiredSkills": [
    {
      "skill": "<Skill name>",
      "importance": "<Critical|Important|Nice-to-have>",
      "candidateLevel": "<None|Beginner|Intermediate|Advanced>",
      "requiredLevel": "<Beginner|Intermediate|Advanced|Expert>"
    }
  ],
  "skillsGaps": [
    {
      "skill": "<Missing or underdeveloped skill>",
      "gap": "<Brief description of the gap>",
      "learningPath": "<Recommended way to gain this skill>",
      "resources": ["<Resource type: Online course like Coursera/Udemy/LinkedIn Learning>", "<Book title>", "<Practice project idea>"],
      "estimatedTime": "<e.g., 2-4 weeks, 1-3 months>"
    }
  ],
  "strengths": ["<Strong skill match 1>", "<Strong skill match 2>"],
  "careerAdvice": "<Overall career advice for bridging these gaps>"
}`;

/**
 * Analyze skills gap between candidate and job requirements
 * @param {string} resume - Candidate's resume text
 * @param {string} jobDescription - Job description
 * @returns {Promise<Object>} Skills gap analysis
 */
function analyzeSkillsGap(resume, jobDescription) {
  return new Promise((resolve, reject) => {
    const userPrompt = `Candidate Resume:\n\n${resume}\n\n---\n\nJob Description:\n\n${jobDescription}\n\nAnalyze the skills gap and provide a detailed learning path for the candidate to become competitive for this role.`;

    const payload = JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: SKILLS_GAP_PROMPT },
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

/**
 * Format skills gap analysis for readable message
 * @param {Object} analysis - Skills gap analysis result
 * @returns {string} Formatted message
 */
function formatSkillsGapMessage(analysis) {
  let message = `📊 *Skills Gap Analysis*\n\n`;

  if (analysis.strengths && analysis.strengths.length > 0) {
    message += `✅ *Your Strengths:*\n${analysis.strengths.map((s) => `  • ${s}`).join("\n")}\n\n`;
  }

  if (analysis.skillsGaps && analysis.skillsGaps.length > 0) {
    message += `⚠️ *Skills Gaps to Address:*\n`;
    analysis.skillsGaps.forEach((gap, idx) => {
      message += `\n${idx + 1}. *${gap.skill}*\n`;
      message += `   Gap: ${gap.gap}\n`;
      if (gap.estimatedTime) {
        message += `   ⏱️ Time: ${gap.estimatedTime}\n`;
      }
      if (gap.resources && gap.resources.length > 0) {
        message += `   Resources:\n${gap.resources.map((r) => `     • ${r}`).join("\n")}\n`;
      }
    });
  }

  if (analysis.careerAdvice) {
    message += `\n\n💡 *Career Advice:*\n${analysis.careerAdvice}`;
  }

  return message;
}

module.exports = {
  analyzeSkillsGap,
  formatSkillsGapMessage,
};
