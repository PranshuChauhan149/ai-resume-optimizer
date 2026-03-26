const { Bot, InputFile, session, InlineKeyboard } = require("grammy");
const fs = require("fs");
const path = require("path");
const https = require("https");
const http = require("http");
const { parseResume } = require("./parser");
const { analyzeResume } = require("./analyzer");
const {
  generatePDF,
  generateDOCX,
  generateTXT,
  cleanupTempFiles,
} = require("./generator");
const { TEMPLATES, TEMPLATE_IDS } = require("./templates");
const { generateInterviewQuestions } = require("./interview");
const { generateCoverLetter } = require("./coverLetter");
const { analyzeSkillsGap, formatSkillsGapMessage } = require("./skillsGap");
const { getCareerInsights, formatInsightsMessage } = require("./insights");

// ─── Bot Setup ──────────────────────────────────────────────

function createBot() {
  const bot = new Bot(process.env.TELEGRAM_BOT_TOKEN);

  // Session middleware to track user state
  bot.use(
    session({
      initial: () => ({
        step: "idle", // idle | waiting_jd | waiting_resume | choosing_template
        jobDescription: null,
        optimizedResume: null,
        sessionId: null,
        resumeText: null, // Store parsed resume for feature commands
      }),
    })
  );

  // ── /start command
  bot.command("start", async (ctx) => {
    ctx.session.step = "idle";
    ctx.session.jobDescription = null;
    ctx.session.optimizedResume = null;
    ctx.session.resumeText = null;

    await ctx.reply(
      `👋 *Welcome to Smart Hire Bot!*

Your AI-powered recruitment assistant for resume optimization and career success.

*Here's what I can do:*
1️⃣ *Analyze Resumes* — Score against job descriptions
2️⃣ *Interview Prep* — Generate mock interview questions
3️⃣ *Cover Letters* — Create tailored letters
4️⃣ *Skills Gap Analysis* — Find what to learn
5️⃣ *Career Insights* — Salary data, market trends, negotiation tips
6️⃣ *Multiple Formats* — PDF, DOCX, TXT templates

*Quick Start:*
Use /analyze to begin the analysis flow.

Use /help for detailed information about all commands.`,
      { parse_mode: "Markdown" }
    );
  });

  // ── /help command
  bot.command("help", async (ctx) => {
    const templateList = TEMPLATE_IDS.map(
      (id) => `   ${TEMPLATES[id].name} — ${TEMPLATES[id].description}`
    ).join("\n");

    await ctx.reply(
      `📖 *Resume Scorer Bot — Help*

*🎯 Core Commands:*
/analyze — Score resume against job description
/start — Restart the bot
/cancel — Cancel current operation
/help — Show this message

*🚀 Advanced Features (use after /analyze):*
/interview — Get 10 mock interview questions
/coverletter — Generate a tailored cover letter
/skillsgap — Detailed skills gap analysis with learning paths
/insights — Career insights, salary ranges & negotiation tips

*Supported Resume Formats:*
📄 PDF (.pdf)
📝 DOCX (.docx)
📃 TXT (.txt)

*What you'll get from /analyze:*
📊 Score out of 10 with detailed breakdown
💡 Actionable optimization suggestions
📥 Downloadable optimized resume in 3 formats (PDF, DOCX, TXT)

*Available Templates:*
${templateList}

*Tips:*
• Run /analyze first to get a job description on file
• Then use advanced features (/interview, /coverletter, etc.)
• Paste the complete JD for best results
• Use a text-based PDF (not scanned images)`,
      { parse_mode: "Markdown" }
    );
  });

  // ── /analyze command — start the flow
  bot.command("analyze", async (ctx) => {
    ctx.session.step = "waiting_jd";
    ctx.session.jobDescription = null;
    ctx.session.optimizedResume = null;

    await ctx.reply(
      `📋 *Step 1/2 — Job Description*

Paste the full Job Description below.

_Include requirements, responsibilities, and preferred qualifications for the best analysis._`,
      { parse_mode: "Markdown" }
    );
  });

  // ── /cancel command
  bot.command("cancel", async (ctx) => {
    if (ctx.session.sessionId) {
      cleanupTempFiles(ctx.session.sessionId);
    }
    ctx.session.step = "idle";
    ctx.session.jobDescription = null;
    ctx.session.optimizedResume = null;
    ctx.session.sessionId = null;
    await ctx.reply("❌ Operation cancelled. Use /analyze to start again.");
  });

  // ── NEW FEATURES ────────────────────────────────────────

  // ── /interview command — Generate mock interview questions
  bot.command("interview", async (ctx) => {
    if (!ctx.session.jobDescription) {
      await ctx.reply(
        "💼 To generate interview questions, please run /analyze first and provide a job description.",
        { parse_mode: "Markdown" }
      );
      return;
    }

    const loadingMsg = await ctx.reply(
      "🎤 *Generating interview questions...* This takes about 10-15 seconds.",
      { parse_mode: "Markdown" }
    );

    try {
      const interviewData = await generateInterviewQuestions(ctx.session.jobDescription);

      // Delete loading message
      try {
        await ctx.api.deleteMessage(ctx.chat.id, loadingMsg.message_id);
      } catch {}

      // Format and send interview questions
      let message = `🎤 *Mock Interview Questions for This Role*\n${"━".repeat(35)}\n\n`;

      if (interviewData.interviewQuestions && interviewData.interviewQuestions.length > 0) {
        interviewData.interviewQuestions.forEach((q, idx) => {
          message += `*Q${idx + 1}. ${q.question}*\n`;
          message += `📂 Category: ${q.category} | Difficulty: ${q.difficulty}\n`;
          message += `💡 Tip: ${q.tips}\n\n`;
        });
      }

      // Send main questions (in chunks to avoid message size limits)
      const maxLength = 4000;
      if (message.length > maxLength) {
        const chunks = message.match(/.{1,4000}/gs) || [];
        for (const chunk of chunks) {
          await ctx.reply(chunk, { parse_mode: "Markdown" });
        }
      } else {
        await ctx.reply(message, { parse_mode: "Markdown" });
      }

      // Send interview tips if available
      if (interviewData.interviewTips && interviewData.interviewTips.length > 0) {
        let tipsMsg = `\n🎯 *Interview Tips for This Role:*\n`;
        interviewData.interviewTips.forEach((tip, idx) => {
          tipsMsg += `${idx + 1}. ${tip}\n`;
        });
        await ctx.reply(tipsMsg, { parse_mode: "Markdown" });
      }

      await ctx.reply(
        "✅ Interview prep ready! Use /coverletter, /skillsgap, or /insights for more features.",
        { parse_mode: "Markdown" }
      );
    } catch (err) {
      console.error("Interview generation error:", err);
      try {
        await ctx.api.deleteMessage(ctx.chat.id, loadingMsg.message_id);
      } catch {}
      await ctx.reply(
        `❌ *Error generating interview questions:* ${err.message}`,
        { parse_mode: "Markdown" }
      );
    }
  });

  // ── /coverletter command — Generate cover letter
  bot.command("coverletter", async (ctx) => {
    if (!ctx.session.jobDescription || !ctx.session.resumeText) {
      await ctx.reply(
        "📝 To generate a cover letter, please run /analyze first and upload your resume.",
        { parse_mode: "Markdown" }
      );
      return;
    }

    const loadingMsg = await ctx.reply(
      "📝 *Writing your cover letter...* This takes about 15-20 seconds.",
      { parse_mode: "Markdown" }
    );

    try {
      const coverLetter = await generateCoverLetter(ctx.session.resumeText, ctx.session.jobDescription);

      // Delete loading message
      try {
        await ctx.api.deleteMessage(ctx.chat.id, loadingMsg.message_id);
      } catch {}

      // Format and send cover letter
      let message = `📝 *Your Custom Cover Letter*\n${"━".repeat(35)}\n\n${coverLetter}`;

      // Send in chunks if needed
      const maxLength = 4000;
      if (message.length > maxLength) {
        const chunks = message.match(/.{1,4000}/gs) || [];
        for (const chunk of chunks) {
          await ctx.reply(chunk, { parse_mode: "Markdown" });
        }
      } else {
        await ctx.reply(message, { parse_mode: "Markdown" });
      }

      await ctx.reply(
        "✅ Cover letter ready to use! Edit as needed and customize with specific details. Use /skillsgap or /insights for more help.",
        { parse_mode: "Markdown" }
      );
    } catch (err) {
      console.error("Cover letter generation error:", err);
      try {
        await ctx.api.deleteMessage(ctx.chat.id, loadingMsg.message_id);
      } catch {}
      await ctx.reply(
        `❌ *Error generating cover letter:* ${err.message}`,
        { parse_mode: "Markdown" }
      );
    }
  });

  // ── /skillsgap command — Analyze skills gaps
  bot.command("skillsgap", async (ctx) => {
    if (!ctx.session.jobDescription || !ctx.session.resumeText) {
      await ctx.reply(
        "🎯 To analyze skills gaps, please run /analyze first and upload your resume.",
        { parse_mode: "Markdown" }
      );
      return;
    }

    const loadingMsg = await ctx.reply(
      "📊 *Analyzing skills gaps...* This takes about 15-20 seconds.",
      { parse_mode: "Markdown" }
    );

    try {
      const analysis = await analyzeSkillsGap(ctx.session.resumeText, ctx.session.jobDescription);

      // Delete loading message
      try {
        await ctx.api.deleteMessage(ctx.chat.id, loadingMsg.message_id);
      } catch {}

      // Format and send analysis
      const message = formatSkillsGapMessage(analysis);

      const maxLength = 4000;
      if (message.length > maxLength) {
        const chunks = message.match(/.{1,4000}/gs) || [];
        for (const chunk of chunks) {
          await ctx.reply(chunk, { parse_mode: "Markdown" });
        }
      } else {
        await ctx.reply(message, { parse_mode: "Markdown" });
      }

      await ctx.reply(
        "✅ Start learning these skills to become highly competitive for this role! Use /interview or /insights for more guidance.",
        { parse_mode: "Markdown" }
      );
    } catch (err) {
      console.error("Skills gap analysis error:", err);
      try {
        await ctx.api.deleteMessage(ctx.chat.id, loadingMsg.message_id);
      } catch {}
      await ctx.reply(
        `❌ *Error analyzing skills gaps:* ${err.message}`,
        { parse_mode: "Markdown" }
      );
    }
  });

  // ── /insights command — Career insights and market analysis
  bot.command("insights", async (ctx) => {
    if (!ctx.session.jobDescription) {
      await ctx.reply(
        "💼 To get career insights, please run /analyze first and provide a job description.",
        { parse_mode: "Markdown" }
      );
      return;
    }

    const loadingMsg = await ctx.reply(
      "💡 *Analyzing market & career insights...* This takes about 15-20 seconds.",
      { parse_mode: "Markdown" }
    );

    try {
      const resumeSummary = ctx.session.resumeText ? `Background: ${ctx.session.resumeText.substring(0, 200)}...` : "";
      const insights = await getCareerInsights(ctx.session.jobDescription, resumeSummary);

      // Delete loading message
      try {
        await ctx.api.deleteMessage(ctx.chat.id, loadingMsg.message_id);
      } catch {}

      // Format and send insights
      const message = formatInsightsMessage(insights);

      const maxLength = 4000;
      if (message.length > maxLength) {
        const chunks = message.match(/.{1,4000}/gs) || [];
        for (const chunk of chunks) {
          await ctx.reply(chunk, { parse_mode: "Markdown" });
        }
      } else {
        await ctx.reply(message, { parse_mode: "Markdown" });
      }

      await ctx.reply(
        "✅ Use this insight for negotiation and career planning! Check /interview and /skillsgap for more resources.",
        { parse_mode: "Markdown" }
      );
    } catch (err) {
      console.error("Insights generation error:", err);
      try {
        await ctx.api.deleteMessage(ctx.chat.id, loadingMsg.message_id);
      } catch {}
      await ctx.reply(
        `❌ *Error generating insights:* ${err.message}`,
        { parse_mode: "Markdown" }
      );
    }
  });

  // ── END NEW FEATURES ────────────────────────────────────

  // ── Handle template selection (callback queries from inline keyboard)
  bot.on("callback_query:data", async (ctx) => {
    const data = ctx.callbackQuery.data;

    if (!data.startsWith("template_")) {
      await ctx.answerCallbackQuery();
      return;
    }

    const templateId = data.replace("template_", "");

    if (!TEMPLATES[templateId]) {
      await ctx.answerCallbackQuery({ text: "❌ Unknown template" });
      return;
    }

    if (!ctx.session.optimizedResume || ctx.session.step !== "choosing_template") {
      await ctx.answerCallbackQuery({ text: "⚠️ No resume data. Use /analyze first." });
      return;
    }

    await ctx.answerCallbackQuery({ text: `📝 Generating with ${TEMPLATES[templateId].name}...` });

    const statusMsg = await ctx.reply(
      `⏳ Generating your resume with the *${TEMPLATES[templateId].name}* template...`,
      { parse_mode: "Markdown" }
    );

    try {
      const sessionId = ctx.session.sessionId || `${ctx.from.id}_${Date.now()}`;

      // Generate all formats (PDF uses selected template)
      const [pdfPath, docxPath, txtPath] = await Promise.all([
        generatePDF(ctx.session.optimizedResume, sessionId, templateId),
        generateDOCX(ctx.session.optimizedResume, sessionId),
        generateTXT(ctx.session.optimizedResume, sessionId),
      ]);

      // Delete status message
      try {
        await ctx.api.deleteMessage(ctx.chat.id, statusMsg.message_id);
      } catch {}

      await ctx.reply(
        `📥 *Your optimized resumes are ready!*\n_Template: ${TEMPLATES[templateId].name}_\n\n_Choose your preferred format:_`,
        { parse_mode: "Markdown" }
      );

      // Send files
      await ctx.replyWithDocument(new InputFile(pdfPath, "Optimized_Resume.pdf"), {
        caption: "📄 PDF Format — Best for job applications",
      });

      await ctx.replyWithDocument(new InputFile(docxPath, "Optimized_Resume.docx"), {
        caption: "📝 DOCX Format — Easy to edit in Word/Google Docs",
      });

      await ctx.replyWithDocument(new InputFile(txtPath, "Optimized_Resume.txt"), {
        caption: "📃 TXT Format — Plain text version",
      });

      // Show option to try another template
      const retryKeyboard = new InlineKeyboard();
      TEMPLATE_IDS.forEach((id) => {
        if (id !== templateId) {
          retryKeyboard.text(TEMPLATES[id].name, `template_${id}`);
        }
      });
      retryKeyboard.row().text("✅ Done", "template_done");

      await ctx.reply(
        "🎨 *Want to try a different template?*\n_Pick another or press Done._",
        { parse_mode: "Markdown", reply_markup: retryKeyboard }
      );

      // Schedule cleanup
      setTimeout(() => cleanupTempFiles(sessionId), 120000);
    } catch (err) {
      console.error("Template generation error:", err);
      try {
        await ctx.api.deleteMessage(ctx.chat.id, statusMsg.message_id);
      } catch {}
      await ctx.reply(
        `❌ *Error generating resume:* ${err.message}\n\nTry another template or use /analyze again.`,
        { parse_mode: "Markdown" }
      );
    }
  });

  // ── Handle "Done" button
  bot.callbackQuery("template_done", async (ctx) => {
    await ctx.answerCallbackQuery({ text: "✅ All done!" });
    if (ctx.session.sessionId) {
      cleanupTempFiles(ctx.session.sessionId);
    }
    ctx.session.step = "idle";
    ctx.session.optimizedResume = null;
    ctx.session.jobDescription = null;
    ctx.session.sessionId = null;
    ctx.session.resumeText = null;

    await ctx.reply(
      "✅ *All done!* Use /analyze to analyze another resume, or try /interview, /coverletter, /skillsgap, /insights for more features.",
      { parse_mode: "Markdown" }
    );
  });

  // ── Handle text messages (JD input)
  bot.on("message:text", async (ctx) => {
    // Ignore commands (already handled above)
    if (ctx.message.text.startsWith("/")) return;

    if (ctx.session.step === "waiting_jd") {
      const jd = ctx.message.text.trim();

      if (jd.length < 30) {
        await ctx.reply(
          "⚠️ That seems too short for a Job Description. Please paste the full JD text (at least a few sentences)."
        );
        return;
      }

      ctx.session.jobDescription = jd;
      ctx.session.step = "waiting_resume";

      await ctx.reply(
        `✅ *Got the Job Description!*

📄 *Step 2/2 — Upload Your Resume*

Send your resume as a file attachment.
_Supported formats: PDF, DOCX, TXT_`,
        { parse_mode: "Markdown" }
      );
    } else if (ctx.session.step === "waiting_resume") {
      await ctx.reply(
        "📎 Please upload your resume as a *file attachment* (PDF, DOCX, or TXT).\n\n_Don't paste it as text — upload the actual file._",
        { parse_mode: "Markdown" }
      );
    } else if (ctx.session.step === "choosing_template") {
      await ctx.reply(
        "🎨 Please choose a template from the buttons above, or use /cancel to start over."
      );
    } else {
      await ctx.reply(
        "👋 Use /analyze to start scoring your resume against a job description!"
      );
    }
  });

  // ── Handle document uploads (Resume input)
  bot.on("message:document", async (ctx) => {
    if (ctx.session.step !== "waiting_resume") {
      await ctx.reply(
        "💡 Use /analyze first, then paste a Job Description before uploading your resume."
      );
      return;
    }

    const doc = ctx.message.document;
    const fileName = doc.file_name || "resume.pdf";
    const ext = fileName.toLowerCase().split(".").pop();

    // Validate file type
    if (!["pdf", "docx", "txt"].includes(ext)) {
      await ctx.reply(
        `❌ Unsupported file format: *.${ext}*\n\nPlease upload a *PDF*, *DOCX*, or *TXT* file.`,
        { parse_mode: "Markdown" }
      );
      return;
    }

    // Validate file size (max 10MB)
    if (doc.file_size > 10 * 1024 * 1024) {
      await ctx.reply("❌ File too large. Please upload a file under 10MB.");
      return;
    }

    // Send "analyzing" message
    const statusMsg = await ctx.reply(
      "⏳ *Analyzing your resume...* This usually takes 10-20 seconds.\n\n🔍 Parsing document...",
      { parse_mode: "Markdown" }
    );

    const sessionId = `${ctx.from.id}_${Date.now()}`;
    ctx.session.sessionId = sessionId;

    try {
      // Download the file
      const file = await ctx.getFile();
      const fileUrl = `https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${file.file_path}`;
      const buffer = await downloadFile(fileUrl);

      // Update status
      await ctx.api.editMessageText(
        ctx.chat.id,
        statusMsg.message_id,
        "⏳ *Analyzing your resume...* This usually takes 10-20 seconds.\n\n📄 Document parsed! Running AI analysis...",
        { parse_mode: "Markdown" }
      );

      // Parse the resume
      const resumeText = await parseResume(buffer, fileName);

      // Store resume for feature commands
      ctx.session.resumeText = resumeText;

      // Analyze with Groq AI
      const analysis = await analyzeResume(
        ctx.session.jobDescription,
        resumeText
      );

      // Update status
      await ctx.api.editMessageText(
        ctx.chat.id,
        statusMsg.message_id,
        "⏳ *Almost done!*\n\n📝 Preparing results...",
        { parse_mode: "Markdown" }
      );

      // ── Format and send the results ──

      // Score visualization
      const stars = "⭐".repeat(analysis.score);
      const emptyStars = "☆".repeat(10 - analysis.score);
      const scoreEmoji =
        analysis.score >= 8
          ? "🟢"
          : analysis.score >= 5
          ? "🟡"
          : "🔴";

      // Breakdown
      const bd = analysis.breakdown || {};
      const breakdownText = [
        `   Skills Match:         ${formatScore(bd.skillsMatch?.score)}`,
        `   Experience:            ${formatScore(bd.experienceRelevance?.score)}`,
        `   Keywords:              ${formatScore(bd.keywordCoverage?.score)}`,
        `   Formatting:            ${formatScore(bd.formatting?.score)}`,
        `   Impact Metrics:      ${formatScore(bd.impactMetrics?.score)}`,
      ].join("\n");

      // Missing keywords
      const missingKw =
        analysis.missingKeywords && analysis.missingKeywords.length > 0
          ? `\n🔑 *Missing Keywords:*\n${analysis.missingKeywords.map((k) => `\`${k}\``).join(", ")}\n`
          : "";

      // Suggestions
      const suggestionsText =
        analysis.suggestions && analysis.suggestions.length > 0
          ? analysis.suggestions
              .map((s, i) => `${i + 1}. ${s}`)
              .join("\n\n")
          : "No specific suggestions — your resume looks great!";

      // Delete the status message
      await ctx.api.deleteMessage(ctx.chat.id, statusMsg.message_id);

      // Send score card
      await ctx.reply(
        `${scoreEmoji} *Resume Analysis Complete!*\n${"━".repeat(28)}

📊 *Overall Score: ${analysis.score}/10*
${stars}${emptyStars}

📈 *Detailed Breakdown:*
${breakdownText}
${missingKw}
💡 *Optimization Suggestions:*

${suggestionsText}`,
        { parse_mode: "Markdown" }
      );

      // ── Store optimized resume and show template selection ──
      ctx.session.optimizedResume = analysis.optimizedResume;
      ctx.session.step = "choosing_template";

      // Build template selection keyboard
      const keyboard = new InlineKeyboard();
      TEMPLATE_IDS.forEach((id, index) => {
        keyboard.text(
          `${TEMPLATES[id].name}`,
          `template_${id}`
        );
        if (index % 2 === 1) keyboard.row(); // 2 buttons per row
      });

      await ctx.reply(
        `🎨 *Choose a Template for your Optimized Resume*\n${"━".repeat(28)}

${TEMPLATE_IDS.map((id) => `${TEMPLATES[id].name} — _${TEMPLATES[id].description}_`).join("\n")}

_Pick a template to generate your resume in PDF, DOCX & TXT:_`,
        { parse_mode: "Markdown", reply_markup: keyboard }
      );
    } catch (err) {
      console.error("Analysis error:", err);

      try {
        await ctx.api.deleteMessage(ctx.chat.id, statusMsg.message_id);
      } catch {}

      await ctx.reply(
        `❌ *Error:* ${err.message}\n\nPlease try again with /analyze`,
        { parse_mode: "Markdown" }
      );

      ctx.session.step = "idle";
      ctx.session.jobDescription = null;
      ctx.session.optimizedResume = null;
      ctx.session.resumeText = null;
      cleanupTempFiles(sessionId);
    }
  });

  // ── Handle other message types
  bot.on("message", async (ctx) => {
    if (ctx.session.step === "waiting_resume") {
      await ctx.reply(
        "📎 Please upload your resume as a *file attachment* (not as a photo or compressed).",
        { parse_mode: "Markdown" }
      );
    }
  });

  // ── Error handler
  bot.catch((err) => {
    console.error("Bot error:", err);
  });

  return bot;
}

// ─── Helpers ────────────────────────────────────────────────

function formatScore(score) {
  if (!score) return "N/A";
  const filled = "█".repeat(score);
  const empty = "░".repeat(10 - score);
  return `${filled}${empty} ${score}/10`;
}

function downloadFile(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith("https") ? https : http;
    client.get(url, (res) => {
      // Handle redirects
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadFile(res.headers.location).then(resolve).catch(reject);
      }

      if (res.statusCode !== 200) {
        reject(new Error(`Failed to download file: HTTP ${res.statusCode}`));
        return;
      }

      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => resolve(Buffer.concat(chunks)));
      res.on("error", reject);
    }).on("error", reject);
  });
}

module.exports = { createBot };
