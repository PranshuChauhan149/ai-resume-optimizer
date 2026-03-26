const https = require("https");

// ─── Groq Configuration ─────────────────────────────────────
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";

// ─── Career & Market Insights ──────────────────────────────

const INSIGHTS_PROMPT = `You are an expert career strategist and job market analyst. Based on a job description, provide comprehensive career insights and market intelligence.

IMPORTANT: Respond ONLY with valid JSON. No markdown, no code fences.

Return this exact JSON structure:
{
  "jobMarketInsights": {
    "demandLevel": "<High|Medium|Low>",
    "marketTrend": "<Growing|Stable|Declining>",
    "competitionLevel": "<Low|Medium|High>",
    "insight": "<Analysis of job market demand and trends>"
  },
  "salaryInsights": {
    "entrylevel": "$XXK - $XXK",
    "midlevel": "$XXK - $XXK",
    "senior": "$XXK - $XXK",
    "factors": ["<Factor affecting salary 1>", "<Factor 2>"]
  },
  "careerGrowth": {
    "nextSteps": ["<Career progression step 1>", "<Step 2>", "<Step 3>"],
    "relatedRoles": ["<Related role 1>", "<Related role 2>"],
    "advancementPath": "<Detailed path for career advancement>"
  },
  "negotiationTips": [
    "<Tip 1 for salary negotiation>",
    "<Tip 2>",
    "<Tip 3>",
    "<Tip 4>"
  ],
  "industryRecommendations": [
    "<Recommendation 1 for success in this field>",
    "<Recommendation 2>"
  ]
}`;

/**
 * Get career and market insights based on job description
 * @param {string} jobDescription - Job description
 * @param {string} resumeSummary - Brief resume summary (optional)
 * @returns {Promise<Object>} Career insights
 */
function getCareerInsights(jobDescription, resumeSummary = "") {
  return new Promise((resolve, reject) => {
    const userPrompt = `Job Description:\n\n${jobDescription}\n${
      resumeSummary ? `\n\nCandidate Background:\n${resumeSummary}` : ""
    }\n\nProvide comprehensive career insights, market analysis, salary ranges, and negotiation tips for this role.`;

    const payload = JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: INSIGHTS_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.4,
      max_tokens: 3500,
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
 * Format career insights for readable message
 * @param {Object} insights - Career insights result
 * @returns {string} Formatted message
 */
function formatInsightsMessage(insights) {
  let message = `💼 *Career Insights & Market Analysis*\n\n`;

  if (insights.jobMarketInsights) {
    const mi = insights.jobMarketInsights;
    message += `📈 *Job Market*\n`;
    message += `  • Demand: ${mi.demandLevel}\n`;
    message += `  • Trend: ${mi.marketTrend} 📊\n`;
    message += `  • Competition: ${mi.competitionLevel}\n`;
    message += `  • Analysis: ${mi.insight}\n\n`;
  }

  if (insights.salaryInsights) {
    const si = insights.salaryInsights;
    message += `💰 *Salary Ranges (Annual)*\n`;
    message += `  • Entry Level: ${si.entrylevel}\n`;
    message += `  • Mid Level: ${si.midlevel}\n`;
    message += `  • Senior: ${si.senior}\n`;
    if (si.factors) {
      message += `  • Factors: ${si.factors.join(", ")}\n\n`;
    }
  }

  if (insights.negotiationTips && insights.negotiationTips.length > 0) {
    message += `🤝 *Salary Negotiation Tips*\n`;
    insights.negotiationTips.forEach((tip, idx) => {
      message += `  ${idx + 1}. ${tip}\n`;
    });
    message += `\n`;
  }

  if (insights.careerGrowth) {
    const cg = insights.careerGrowth;
    message += `🚀 *Career Growth Path*\n`;
    if (cg.nextSteps && cg.nextSteps.length > 0) {
      message += `  Next Steps:\n${cg.nextSteps.map((s) => `    • ${s}`).join("\n")}\n\n`;
    }
    if (cg.relatedRoles && cg.relatedRoles.length > 0) {
      message += `  Related Roles: ${cg.relatedRoles.join(", ")}\n\n`;
    }
    if (cg.advancementPath) {
      message += `  Path: ${cg.advancementPath}\n`;
    }
  }

  return message;
}

module.exports = {
  getCareerInsights,
  formatInsightsMessage,
};
