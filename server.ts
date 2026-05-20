import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";

// 30 Core Enterprise Quick-Win AI Use Cases
const SEED_USE_CASES = [
  // IT (5)
  { department: 'IT', title: 'AI-Powered Service Desk Triage', description: 'Automate triage, classification, and priority routing of internal IT tickets, reducing ticket resolution loops.', targetTools: 'Jira Service Desk + Custom API' },
  { department: 'IT', title: 'Automated Code Generation & Refactoring', description: 'Introduce secure developer companions to accelerate syntax completion, boilerplate writing, and standard refactoring.', targetTools: 'GitHub Copilot' },
  { department: 'IT', title: 'Telemetry Log Parser & Security Scanner', description: 'Real-time anomaly ingestion of server syslog sequences to flag cybersecurity high-risk spikes before downtime.', targetTools: 'Splunk AI' },
  { department: 'IT', title: 'AI Database Catalog & Query Assistant', description: 'Let non-technical staff write search queries to inspect core database schemas safely via generative SQL.', targetTools: 'pgAI / Custom Interface' },
  { department: 'IT', title: 'Automated Developer API Documentation Generator', description: 'Scan code repository controllers and generate formatted documentation schemas with visual code blocks.', targetTools: 'Mintlify / Custom LLM' },
  // HR (5)
  { department: 'HR', title: 'Resume Quality Scanning & Skill Matcher', description: 'AI-driven semantic CV analyzer matching resumes against open role target specifications without screening bias.', targetTools: 'Workday AI / Greenhouse' },
  { department: 'HR', title: 'Employee Corporate Benefits Responder', description: 'Custom search agent over insurance coverage documents to answer personal benefits questions instantly.', targetTools: 'Microsoft Copilot' },
  { department: 'HR', title: 'Structured Job Description Planner', description: 'Create draft recruiter briefs highlighting salary brackets, duties, and key performance targets from brief notes.', targetTools: 'Enterprise ChatGPT' },
  { department: 'HR', title: 'Interactive Employee Onboarding Certifier', description: 'Generate dynamic handbook comprehension assessments to verify onboarding safety compliance.', targetTools: 'Custom LLM Portal' },
  { department: 'HR', title: 'Performance Review Self-Appraisal Summarizer', description: 'Summarize extensive peer feedback text files into strategic strength/weakness matrices ready for manager review.', targetTools: 'Lattice AI' },
  // Finance (5)
  { department: 'Finance', title: 'Invoice Readout & Verification Auditor', description: 'Semantic PDF vendor bill parsing to audit inventory receipts and match transaction records.', targetTools: 'Rossum / UiPath Doc AI' },
  { department: 'Finance', title: 'Travel Receipt Compliance Categorizer', description: 'Contextually process expense claims, match categorized spending limits, and flag anomalous transactions.', targetTools: 'Expensify / Custom API' },
  { department: 'Finance', title: 'Budget Variance Narrative Draft Generator', description: 'Contextual finance engine analyzing visual ledger variances to generate narrative briefing documents.', targetTools: 'Microsoft Copilot' },
  { department: 'Finance', title: 'Public Form 10-K Financial Brief Digest', description: 'Scan quarterly competitor public filings to draft robust SWOT comparison tables and reports.', targetTools: 'Custom LLM Finance Bot' },
  { department: 'Finance', title: 'Vendor Contract Risk Clause Analyzer', description: 'Check master service agreements (MSAs) to highlight indemnity, liability, and atypical payment schedules.', targetTools: 'Custom Legal LLM' },
  // Marketing (5)
  { department: 'Marketing', title: 'Ad Copy Variant Creative Generator', description: 'Produce multi-demographic targeting campaign copy copy drafts optimizing click potential.', targetTools: 'Jasper / ChatGPT' },
  { department: 'Marketing', title: 'Localized SEO Blog Content Draft Builder', description: 'Review target keyword difficulty tables and draft compliant outline templates matching search intent.', targetTools: 'SurferSEO / Writer.com' },
  { department: 'Marketing', title: 'Social Platform Media Caption Planner', description: 'Synthesize newly approved product releases and generate matching platform caption briefs.', targetTools: 'Copy.ai / Midjourney' },
  { department: 'Marketing', title: 'Customer Feedback Sentiment Categorizer', description: 'Digest post-purchase email feedback loops to flag low-score reviews and categorizer product issues.', targetTools: 'Claude AI' },
  { department: 'Marketing', title: 'Bi-weekly Marketing Newsletter Builder', description: 'Draft tailored transactional update summaries directly compiled from published change logs.', targetTools: 'HubSpot AI' },
  // Sales (5)
  { department: 'Sales', title: 'Prospect Video Meeting Highlights Tracker', description: 'Analyze customer sync audio calls to extract key purchasing pain points and schedule next-steps.', targetTools: 'Gong.io / Chorus' },
  { department: 'Sales', title: 'Outbound Client Link Research Engine', description: 'Review client LinkedIn websites to draft personalized transactional sales copy with high relevance.', targetTools: 'Apollo.ai / Lavender' },
  { department: 'Sales', title: 'Custom client Pitch-Deck Slide Builder', description: 'Tailor and organize presentation slide outlines targeting prospect operational pain points.', targetTools: 'Beautiful.ai' },
  { department: 'Sales', title: 'Sales RFP Proposal Response Draft Builder', description: 'Index winning proposal records to instantly match technical answers to client RFPs.', targetTools: 'Loopio AI' },
  { department: 'Sales', title: 'Checkout Sentiment Analysis & Abandon Trigger', description: 'Flag negative sentiment interactions in sales channels to trigger immediate localized support discount coupons.', targetTools: 'MonkeyLearn / CRM Bot' },
  // Admin & Operations (5)
  { department: 'Admin', title: 'Meeting Audio Transcript Action Tracker', description: 'Convert recorded conversations to executive action summaries with designated task owners and dates.', targetTools: 'Otter.ai / Zoom Companion' },
  { department: 'Admin', title: 'Operational Employee Travel Auto-Scheduler', description: 'Identify optimal flight routes and hotel choices complying with corporate travel budgets.', targetTools: 'Custom Booking Agent' },
  { department: 'Admin', title: 'Internal Operations Compliance Lookup chatbot', description: 'Search-ready document checker helping personnel verify compliance code guidelines instantly.', targetTools: 'Custom LLM Search bot' },
  { department: 'Admin', title: 'Inbound Multi-language message translator', description: 'Translate multi-lingual client inquires contextually, adapting terminology for support agents.', targetTools: 'DeepL / Custom' },
  { department: 'Admin', title: 'Interactive Corporate Strategic OKR Outline Draft Generator', description: 'Map high-level company objectives and draft corresponding business division targets.', targetTools: 'Custom AI Task Planner' },
];

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

interface User {
  id: string;
  email: string;
  passwordHash: string;
}

interface Scorecard {
  reach: 'High' | 'Medium' | 'Low';
  impact: 'High' | 'Medium' | 'Low';
  feasibility: 'High' | 'Medium' | 'Low';
}

interface UseCase {
  id: string;
  userId: string;
  department: string;
  title: string;
  description: string;
  targetTools?: string;
  status: 'Unevaluated' | 'Evaluated';
  scores?: Scorecard;
  recommendation?: string;
  createdAt: string;
}

interface DB {
  users: User[];
  useCases: UseCase[];
  sessions: { [token: string]: string }; // token -> userId
}

// Ensure database folders exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Generate salted password hash
function hashPassword(password: string): string {
  const hash = crypto.createHash("sha256");
  hash.update(password + "enterprise-salt-12497");
  return hash.digest("hex");
}

// Initialize Database Function
function readDB(): DB {
  if (!fs.existsSync(DB_PATH)) {
    const freshDb: DB = {
      users: [
        {
          id: "admin-user-uuid",
          email: "admin@enterprise.com",
          passwordHash: hashPassword("admin123"),
        }
      ],
      useCases: [],
      sessions: {}
    };

    // Pre-populate standard quick-wins for the admin user
    SEED_USE_CASES.forEach((useCase, idx) => {
      freshDb.useCases.push({
        id: `seed-task-${idx}`,
        userId: "admin-user-uuid",
        department: useCase.department,
        title: useCase.title,
        description: useCase.description,
        targetTools: useCase.targetTools,
        status: 'Unevaluated',
        scores: {
          reach: 'Low',
          impact: 'Low',
          feasibility: 'Low'
        },
        recommendation: 'PARK',
        createdAt: new Date().toISOString()
      });
    });

    writeDB(freshDb);
    return freshDb;
  }

  try {
    const data = fs.readFileSync(DB_PATH, "utf8");
    const parsed = JSON.parse(data);
    if (!parsed.users) parsed.users = [];
    if (!parsed.useCases) parsed.useCases = [];
    if (!parsed.sessions) parsed.sessions = {};
    return parsed;
  } catch (err) {
    console.error("Error reading database file, returning default schema", err);
    return { users: [], useCases: [], sessions: {} };
  }
}

function writeDB(db: DB) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

// Matrix scoring evaluator algorithm
function evaluateScores(reach: string, impact: string, feasibility: string): string {
  // Feasibility = High AND Impact = High -> PURSUE
  // Feasibility = High AND Impact = Medium -> PURSUE
  if (feasibility === 'High') {
    if (impact === 'High' || impact === 'Medium') {
      return 'PURSUE';
    }
  }
  
  // Feasibility = Medium AND Impact = High/Medium -> PILOT
  if (feasibility === 'Medium') {
    if (impact === 'High' || impact === 'Medium') {
      return 'PILOT';
    }
  }
  
  // Feasibility = Low AND Impact = High -> REFINE
  if (feasibility === 'Low' && impact === 'High') {
    return 'REFINE';
  }
  
  // Feasibility = Low/Medium AND Impact = Low -> PARK
  if (impact === 'Low') {
    return 'PARK';
  }
  
  // Fallbacks:
  // If feasibility is Low
  if (feasibility === 'Low') {
    return 'REFINE';
  }
  
  return 'PARK';
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Helper middleware for auth
  function getAuthenticatedUserId(req: express.Request): string | null {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return null;
    }
    const token = authHeader.substring(7);
    const db = readDB();
    const userId = db.sessions[token];
    if (userId) {
      // Confirm user actually exists
      const userExists = db.users.some(u => u.id === userId);
      if (userExists) return userId;
    }
    return null;
  }

  function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
    const userId = getAuthenticatedUserId(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized access, registration or login required." });
    }
    (req as any).userId = userId;
    next();
  }

  // --- AUTH ENDPOINTS ---

  // Register endpoint
  app.post("/api/auth/register", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password || email.trim() === "" || password.trim() === "") {
      return res.status(400).json({ error: "Email and password are required fields." });
    }

    const db = readDB();
    const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(400).json({ error: "An account with this email address already exists." });
    }

    const userId = `user-${crypto.randomUUID()}`;
    const newUser: User = {
      id: userId,
      email: email.trim(),
      passwordHash: hashPassword(password)
    };

    db.users.push(newUser);

    // Pre-seed the 30 enterprise quick wins for the user immediately!
    SEED_USE_CASES.forEach((useCase, idx) => {
      db.useCases.push({
        id: `user-${userId}-seed-task-${idx}`,
        userId: userId,
        department: useCase.department,
        title: useCase.title,
        description: useCase.description,
        targetTools: useCase.targetTools,
        status: 'Unevaluated',
        scores: {
          reach: 'Low',
          impact: 'Low',
          feasibility: 'Low'
        },
        recommendation: 'PARK',
        createdAt: new Date().toISOString()
      });
    });

    // Auto log in immediately
    const token = crypto.randomBytes(32).toString("hex");
    db.sessions[token] = userId;

    writeDB(db);

    res.status(201).json({
      token,
      user: { id: userId, email: newUser.email }
    });
  });

  // Login endpoint
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required fields." });
    }

    const db = readDB();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user || user.passwordHash !== hashPassword(password)) {
      return res.status(400).json({ error: "Invalid email address or incorrect password." });
    }

    const token = crypto.randomBytes(32).toString("hex");
    db.sessions[token] = user.id;
    writeDB(db);

    res.json({
      token,
      user: { id: user.id, email: user.email }
    });
  });

  // Logout endpoint
  app.post("/api/auth/logout", (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      const db = readDB();
      if (db.sessions[token]) {
        delete db.sessions[token];
        writeDB(db);
      }
    }
    res.json({ success: true });
  });

  // Authenticated user query
  app.get("/api/auth/me", (req, res) => {
    const userId = getAuthenticatedUserId(req);
    if (!userId) {
      return res.status(401).json({ error: "Not logged in" });
    }
    const db = readDB();
    const user = db.users.find(u => u.id === userId);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }
    res.json({ user: { id: user.id, email: user.email } });
  });

  // --- TASK / USE CASE ENDPOINTS ---

  // Get all tasks for authorized user
  app.get("/api/tasks", requireAuth, (req, res) => {
    const userId = (req as any).userId;
    const db = readDB();

    // Filters use cases for this user only
    const userUseCases = db.useCases.filter(u => u.userId === userId);

    // Sort by department or newest
    userUseCases.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json(userUseCases);
  });

  // Create custom new task / opportunity
  app.post("/api/tasks", requireAuth, (req, res) => {
    const userId = (req as any).userId;
    const { title, department, description, targetTools } = req.body;

    if (!title || !department || !description) {
      return res.status(400).json({ error: "Title, Department, and Description are required parameters." });
    }

    const db = readDB();
    const newUseCase: UseCase = {
      id: `task-${crypto.randomUUID()}`,
      userId: userId,
      title: title.trim(),
      department: department.trim(),
      description: description.trim(),
      targetTools: targetTools ? targetTools.trim() : "",
      status: 'Unevaluated',
      scores: {
        reach: 'Low',
        impact: 'Low',
        feasibility: 'Low'
      },
      recommendation: 'PARK',
      createdAt: new Date().toISOString()
    };

    db.useCases.unshift(newUseCase); // Insert at the front
    writeDB(db);

    res.status(201).json(newUseCase);
  });

  // Update scorecard or metadata of a task
  app.put("/api/tasks/:id", requireAuth, (req, res) => {
    const userId = (req as any).userId;
    const taskId = req.params.id;
    const { title, department, description, targetTools, status, scores } = req.body;

    const db = readDB();
    const itemIdx = db.useCases.findIndex(u => u.id === taskId && u.userId === userId);

    if (itemIdx === -1) {
      return res.status(404).json({ error: "The requested opportunity does not exist or you do not have permission to edit it." });
    }

    const currentItem = db.useCases[itemIdx];

    // Merge changes
    if (title !== undefined) currentItem.title = title.trim();
    if (department !== undefined) currentItem.department = department.trim();
    if (description !== undefined) currentItem.description = description.trim();
    if (targetTools !== undefined) currentItem.targetTools = targetTools.trim();
    if (status !== undefined) currentItem.status = status;

    if (scores !== undefined) {
      currentItem.scores = {
        reach: scores.reach || currentItem.scores?.reach || 'Low',
        impact: scores.impact || currentItem.scores?.impact || 'Low',
        feasibility: scores.feasibility || currentItem.scores?.feasibility || 'Low',
      };
      currentItem.status = 'Evaluated';
      // Calculate automated recommendation in real-time matching prioritization logic matrix!
      currentItem.recommendation = evaluateScores(
        currentItem.scores.reach,
        currentItem.scores.impact,
        currentItem.scores.feasibility
      );
    }

    db.useCases[itemIdx] = currentItem;
    writeDB(db);

    res.json(currentItem);
  });

  // Delete an opportunity (Custom tasks or Seeded tasks per-user)
  app.delete("/api/tasks/:id", requireAuth, (req, res) => {
    const userId = (req as any).userId;
    const taskId = req.params.id;

    const db = readDB();
    const itemIdx = db.useCases.findIndex(u => u.id === taskId && u.userId === userId);

    if (itemIdx === -1) {
      return res.status(404).json({ error: "Opportunity not found or unauthorized deletion." });
    }

    db.useCases.splice(itemIdx, 1);
    writeDB(db);

    res.json({ success: true, message: "Prioritization task deleted." });
  });

  // Reset standard quick-wins for this user (re-populates the 30 standard entries)
  app.post("/api/tasks/reset", requireAuth, (req, res) => {
    const userId = (req as any).userId;
    const db = readDB();

    // Remove existing tasks for this user
    db.useCases = db.useCases.filter(u => u.userId !== userId);

    // Repopulate standard 30 ones
    SEED_USE_CASES.forEach((useCase, idx) => {
      db.useCases.push({
        id: `user-${userId}-seed-task-reset-${idx}-${Date.now()}`,
        userId: userId,
        department: useCase.department,
        title: useCase.title,
        description: useCase.description,
        targetTools: useCase.targetTools,
        status: 'Unevaluated',
        scores: {
          reach: 'Low',
          impact: 'Low',
          feasibility: 'Low'
        },
        recommendation: 'PARK',
        createdAt: new Date().toISOString()
      });
    });

    writeDB(db);
    res.json({ success: true, useCases: db.useCases.filter(u => u.userId === userId) });
  });

  // --- MOUNT VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running successfully on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Critical server failure:", err);
});
