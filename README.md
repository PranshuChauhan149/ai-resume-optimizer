# 🤖 SmartHire Bot — Advanced Resume & Career Platform

> **AI-Powered Resume Scoring, Interview Prep, and Career Insights on Telegram**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-2.0.0-brightgreen.svg)]()
[![Node](https://img.shields.io/badge/node-18+-green.svg)]()

An intelligent Telegram bot that helps you optimize your resume, prepare for interviews, identify skill gaps, and navigate your career path using cutting-edge AI. Get instant resume scores, mock interviews, cover letters, career insights, and strategic guidance.

---

## ✨ Features

### 🎯 Core Features

#### 📊 Smart Resume Scoring
- **Intelligent Analysis**: Uses Groq's Llama 3.3 70B AI to score resumes against job descriptions
- **Multiple File Formats**: Supports PDF, DOCX, and plain text resumes
- **Detailed Breakdown**: Comprehensive scoring for:
  - Skills match and relevance
  - Experience alignment
  - Keyword coverage and ATS optimization
  - Formatting quality
  - Impact metrics and achievements

#### 🔧 Resume Optimization
- **AI-Powered Rewriting**: Automated resume improvement while preserving your information
- **Targeted Suggestions**: Specific, actionable recommendations based on job requirements
- **Missing Keywords**: Automatically identifies and suggests missing keywords
- **Quick Turnaround**: Get optimized resume in 10-20 seconds
- **Multiple Template Downloads**: Generate PDF (4 design templates), DOCX, and TXT formats

### 🚀 NEW Advanced Features

#### 🎤 Mock Interview Questions (NEW!)
- **10 Tailored Interview Questions** based on the job description
- **Categorized by Type**: Technical, Behavioral, Problem-Solving, Experience, Culture-Fit
- **Difficulty Levels**: Beginner, Intermediate, Advanced questions
- **Answer Tips**: Get hints and guidance for answering each question
- **Interview Strategy**: General tips for success in this specific role

#### 📝 AI Cover Letter Generator (NEW!)
- **Customized Cover Letters**: Automatically generated based on your resume and the job description
- **Professional Format**: Business letter format ready to use
- **Highlight Achievements**: Naturally incorporates your accomplishments
- **Job-Specific Focus**: References specific job requirements and company needs
- **Editable Template**: Download and customize further as needed

#### 📊 Skills Gap Analysis (NEW!)
- **Detailed Skill Assessment**: Compare your skills against job requirements
- **Competency Levels**: Shows current vs. required level for each skill
- **Learning Paths**: Specific recommendations for skill development
- **Learning Resources**: Suggestions for online courses, books, and practice projects
- **Time Estimates**: How long each skill typically takes to master
- **Career Advice**: Strategic guidance for bridging the gap

#### 💼 Career Insights & Market Analysis (NEW!)
- **Job Market Intelligence**: Demand level, employment trends, competition analysis
- **Salary Ranges**: Entry-level, mid-level, and senior salary ranges for the role
- **Salary Negotiation Tips**: 4+ actionable tips for salary negotiation
- **Career Growth Path**: Next career steps and related roles
- **Industry Recommendations**: Best practices for success in this field
- **Advancement Strategy**: Long-term career progression guidance

### 🔄 Workflow Integration
- All features work together seamlessly
- Run advanced features automatically after resume analysis
- Save job descriptions and resumes in session for quick access
- Use results from scoring to power other features

---

## 📋 Prerequisites

Before you begin, ensure you have the following:

- **Node.js** v18 or later — [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- A **Google Account** (for Gemini API)
- A **Telegram Account**
- A **Groq Account** (free tier available)

---

## 🚀 Quick Start Guide

### Step 1️⃣ Get Your API Keys

#### 🔑 Telegram Bot Token (2 minutes)
1. Open Telegram and search for **@BotFather**
2. Send `/newbot`
3. Choose a name and username (must end in `bot`)
4. BotFather will give you a token: `7123456789:AAHxxxxxxxxxxxxxxxx`
5. Copy this token for Step 3

#### 🔑 Google Gemini API Key (2 minutes)
1. Visit [Google AI Studio](https://aistudio.google.com/apikey)
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Select any project or create a new one
5. Copy the API key for Step 3
6. ✅ **No credit card required** — free tier supports ~1000 requests/day

#### 🔑 Groq API Key (2 minutes)
1. Visit [Groq Console](https://console.groq.com)
2. Sign up (free, no credit card needed)
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key for Step 3

### Step 2️⃣ Clone and Setup

```bash
# Clone the project
git clone https://github.com/Pranay921/telegram-bot.git
cd telegram-bot

# Install dependencies
npm install
```

### Step 3️⃣ Configure Environment

```bash
# Create .env file (Windows)
copy .env.example .env

# OR on Mac/Linux
cp .env.example .env
```

Edit `.env` and add your API keys:

```env
# Telegram Bot Token — Get from @BotFather on Telegram
TELEGRAM_BOT_TOKEN=your_telegram_token_here

# Google Gemini API Key — Get from https://aistudio.google.com/apikey
GEMINI_API_KEY=your_gemini_key_here

# Groq API Key — Get from https://console.groq.com
GROQ_API_KEY=your_groq_key_here
```

### Step 4️⃣ Start the Bot

```bash
# Production mode
npm start

# Development mode (auto-reload)
npm run dev
```

You should see:
```
┌─────────────────────────────────────┐
│       🤖 SmartHire Bot v1.0         │
│     Powered by Advanced AI          │
└─────────────────────────────────────┘
✅ Bot is running! @YourBotName
🔗 Open: https://t.me/YourBotName
```

---

## 💬 How to Use

### On Telegram

#### 1. **Start the Bot**
```
/start
```
Get a welcome message with all available commands and features.

---

#### 2. **Score a Resume (Main Workflow)**
```
/analyze
```

**Step-by-step:**
1. Paste the full **Job Description** when prompted
2. Upload your **Resume** (PDF, DOCX, or TXT)
3. Get instant results:
   - Overall score (0-10 with visual rating)
   - Detailed breakdown for skills, experience, keywords, formatting, impact metrics
   - Missing keywords that should be added
   - 3 actionable suggestions for improvement
   - Optimized resume preview

4. **Choose a template** for your optimized resume:
   - Modern (Blue accents & contemporary design)
   - Classic (Black & white, professional)
   - Minimal (Clean, distraction-free)
   - Executive (High-impact layout)

5. **Download** your optimized resume in:
   - 📄 PDF (with your chosen design template)
   - 📝 DOCX (editable in Microsoft Word)
   - 📃 TXT (plain text version)

---

#### 3. **NEW: Get Interview Prepared** 
```
/interview
```
*(Run this after /analyze)*

Generate **10 mock interview questions** tailored to the job:
- Questions organized by category (Technical, Behavioral, Problem-Solving, Experience, Culture-Fit)
- Difficulty levels (Beginner, Intermediate, Advanced)
- Tips for answering each question
- General interview strategies and tips for the role

**Example output:**
```
Q1. What is your experience with [key technology]?
📂 Category: Technical | Difficulty: Intermediate
💡 Tip: Provide specific projects and quantify your impact
```

---

#### 4. **NEW: Generate Cover Letter**
```
/coverletter
```
*(Run this after /analyze)*

Get an **AI-written, job-specific cover letter**:
- Professional business letter format
- Customized based on your resume and job description
- Highlights your relevant achievements
- References specific job requirements
- Ready to use or edit further

---

#### 5. **NEW: Identify Skills to Learn**
```
/skillsgap
```
*(Run this after /analyze)*

**Detailed skills gap analysis** that shows:
- Required vs. your current skill level for each skill
- Importance of each skill (Critical, Important, Nice-to-have)
- **Learning paths** for each missing skill
- **Resources**: Online courses, books, and practice projects
- **Time estimates** to master each skill
- **Career advice** on priority areas to focus on

**Example insight:**
```
React.js — Gap: Advanced required, you have Beginner
⏱️ Time: 6-8 weeks
Resources:
  • React Official Tutorial (freecodecamp)
  • "Learning React" book
  • Build 3 projects: Todo App, E-commerce, Dashboard
```

---

#### 6. **NEW: Explore Career Insights**
```
/insights
```
*(Run this after /analyze)*

Get **comprehensive career and market intelligence**:
- 📈 Job market demand, trends, and competition level
- 💰 Salary ranges (entry-level, mid-level, senior)
- 🤝 Salary negotiation strategies (4+ tips)
- 🚀 Career growth path and next steps
- 🏆 Related roles and career progression
- 📊 Industry best practices and recommendations

**Example:**
```
Salary Ranges (Annual):
  • Entry Level: $80K - $110K
  • Mid Level: $120K - $160K
  • Senior: $170K - $250K+

Negotiation Tips:
  1. Research market salaries using Glassdoor, Levels.fyi
  2. Emphasize your unique skills and achievements
  3. Ask for 20% more than your target (leave room to negotiate)
  4. Discuss benefits, bonuses, and growth opportunities
```

---

#### 7. **Get Help**
```
/help
```
View all commands, supported formats, and usage tips.

#### 8. **Cancel Operation**
```
/cancel
```
Stop current operation and reset the bot.

---

### Typical User Journey

**Scenario 1: Job Application Preparation**
```
1. /analyze (upload resume + job description)
2. Get score and optimization suggestions
3. /interview (prepare for interviews)
4. /coverletter (generate cover letter)
5. /skillsgap (identify learning priorities)
6. /insights (understand salary & career path)
7. Update your resume based on suggestions
8. Apply to the job with confidence!
```

**Scenario 2: Career Development**
```
1. /analyze with a target job description
2. /skillsgap to understand what to learn
3. Study the recommended skills
4. /analyze again 3 months later to track progress
5. /insights to understand growth trajectory
```

---

## 📊 Supported File Formats

| Format | Support | Notes |
|--------|---------|-------|
| **PDF** | ✅ Full | Recommended format |
| **DOCX** | ✅ Full | Microsoft Word documents |
| **TXT** | ✅ Full | Plain text resumes |
| **DOC** | ⚠️ Limited | Convert to DOCX first |

---

## 🏗️ Project Structure

```
smart-hire-bot/
├── src/
│   ├── index.js          # Entry point & bot initialization
│   ├── bot.js            # Telegram bot command handlers & main flow
│   ├── analyzer.js       # Resume scoring & analysis (Groq Llama 3.3)
│   ├── interview.js      # Mock interview question generator (NEW!)
│   ├── coverLetter.js    # Cover letter generator (NEW!)
│   ├── skillsGap.js      # Skills gap analysis & learning paths (NEW!)
│   ├── insights.js       # Career insights & market analysis (NEW!)
│   ├── parser.js         # PDF/DOCX/TXT parsing
│   ├── generator.js      # Resume format generation (PDF/DOCX/TXT)
│   └── templates.js      # Resume design templates & UI templates
├── .env.example          # Environment variables template
├── package.json          # Dependencies & scripts
└── README.md             # This file
```

### 📂 New Feature Modules (v2.0)

| Module | Purpose | Command |
|--------|---------|---------|
| **interview.js** | Generate 10 tailored interview questions | `/interview` |
| **coverLetter.js** | Create customized cover letters | `/coverletter` |
| **skillsGap.js** | Analyze skills gaps with learning resources | `/skillsgap` |
| **insights.js** | Provide career, salary, and market insights | `/insights` |

---

## 🔧 Configuration

### Environment Variables

Create a `.env` file with:

```env
# Required
TELEGRAM_BOT_TOKEN=your_token
GEMINI_API_KEY=your_key
GROQ_API_KEY=your_key

# Optional (defaults provided)
API_TIMEOUT=30000
MAX_FILE_SIZE=10485760
```

### Advanced Settings

Edit `src/analyzer.js` to customize:
- Scoring weights for different criteria
- AI model parameters
- Response formatting

---

## 🚨 Troubleshooting

### Bot Not Starting?
```bash
# Check if all env variables are set
cat .env

# Verify Node.js version
node --version  # Should be v18+

# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### API Key Errors?
- **Invalid Telegram Token**: Verify with @BotFather
- **Gemini Key Issues**: Check quota at [aistudio.google.com](https://aistudio.google.com)
- **Groq API Error**: Verify key at [console.groq.com](https://console.groq.com)

### File Upload Issues?
- Max file size: 10MB
- Supported formats: PDF, DOCX, TXT
- Ensure file is not corrupted

### Slow Responses?
- Check internet connection
- Verify API rate limits
- Try again after a few seconds

---

## 📦 Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| **grammy** | ^1.35.0 | Telegram bot framework |
| **@google/generative-ai** | ^0.24.0 | Gemini API client |
| **pdf-parse** | ^1.1.1 | PDF parsing |
| **mammoth** | ^1.8.0 | DOCX parsing |
| **pdfkit** | ^0.16.0 | PDF creation |
| **dotenv** | ^16.4.7 | Environment variables |

---

## 👥 Authors

**SmartHire Bot** is created and maintained by:
- **Sumit**
- **Pranshu**
- **Vaibhav**

---

## 📄 License

This project is licensed under the **MIT License** - see [LICENSE](LICENSE) file for details.

---

## 🤝 Contributing

We welcome contributions! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 💡 Tips for Best Results

✅ **Do's:**
- Upload clear, well-formatted resumes
- Include specific job descriptions
- Update your resume regularly
- Implement suggested improvements

❌ **Don'ts:**
- Don't upload corrupted files
- Don't submit extremely long resumes (20+ pages)
- Don't use uncommon file formats
- Don't abuse the bot (respect API limits)

---

## 🐛 Bug Reports & Feature Requests

Found a bug or have a feature request? Open an issue on GitHub:
[Report Issue](https://github.com/Pranay921/telegram-bot/issues)

---

## 📞 Support

Need help? Try:
1. Check [Troubleshooting](#-troubleshooting) section
2. Review the [Quick Start Guide](#-quick-start-guide)
3. Check existing [Issues](https://github.com/Pranay921/telegram-bot/issues)
4. Create a new issue with details

---

## 🎯 Roadmap

Future features in development:

- 📱 WhatsApp bot support
- 💬 Discord bot integration
- 🌐 Web dashboard for analytics
- 📊 Resume templates and examples
- 🔄 Batch resume processing
- 📈 Career progression insights

---

## ⭐ Show Your Support

If SmartHire Bot helped you, please consider:
- ⭐ Starring this repository
- 🐛 Reporting bugs
- 💡 Suggesting improvements
- 📢 Sharing with others

**Happy hiring! 🚀**

---

<div align="center">

**Made with ❤️ by Sumit, Pranshu & Vaibhav**

[Report Bug](https://github.com/Pranay921/telegram-bot/issues) • [Request Feature](https://github.com/Pranay921/telegram-bot/issues) • [Documentation](.)

</div>
# ai-resume-optimizer
