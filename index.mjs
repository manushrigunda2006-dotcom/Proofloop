import express from 'express';
import cors from 'cors';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const dataset = require('../server/dataset.json');

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Ephemeral in-memory store for serverless demo invocations
const runtimeStore = { credentials: [], assessments: [] };

function serverEvaluateOpenAnswer(promptId, answerRaw) {
  const text = (answerRaw || '').trim().toLowerCase();
  if (!text || text.length < 8) {
    return {
      score: 0,
      evaluation_method: 'deterministic_rubric',
      reasons: ['No relevant reasoning or example was provided.'],
      next_step: 'Explain your thinking in plain words with a short example.',
    };
  }
  const hasExample = /(book|index|example|week|product|project|built|bug|group by|having|किताब|ಪುಸ್ತಕ|ವಾರ|ವಾರದ)/.test(text);
  const hasTradeoff = /(cost|space|storage|slower|trade-off|tradeoff|because|edge case|optimize|ಜಾಗ|जगह)/.test(text);
  const score = hasExample && hasTradeoff ? 4 : hasExample ? 3 : text.length > 35 ? 2 : 1;
  return {
    score,
    evaluation_method: 'deterministic_rubric',
    reasons: [
      score >= 3 ? 'Clear reasoning with practical example detected.' : 'Basic attempt detected; add concrete examples and reasoning.',
      hasTradeoff ? 'Practical trade-off or verification mentioned.' : 'Consider adding trade-offs or edge cases to reach Level 4.',
    ],
    next_step: score >= 3 ? 'Ready for the next adaptive challenge.' : 'Practice adding step-by-step reasoning and an example.',
  };
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'PROOFLOOP API',
    runtime: 'vercel-serverless',
    ai_provider_configured: Boolean(process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY),
    evaluation_mode: process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY ? 'ai_assisted_available' : 'deterministic_rubric',
    meta: dataset.meta,
  });
});

app.get('/api/dataset/meta', (_req, res) => {
  res.json(dataset.meta);
});

app.get('/api/skills', (_req, res) => {
  res.json(dataset.skills);
});

app.get('/api/roles', (_req, res) => {
  res.json(dataset.roles);
});

app.get('/api/resources', (req, res) => {
  const { skill_id, language } = req.query;
  let results = dataset.resources;
  if (skill_id) results = results.filter((r) => r.skill_id === skill_id);
  if (language) results = results.filter((r) => r.language.toLowerCase() === String(language).toLowerCase());
  res.json(results);
});

app.get('/api/learners', (_req, res) => {
  const safe = dataset.learners.map(({ marks_percent, gender, ...rest }) => rest);
  res.json(safe);
});

app.get('/api/learners/:id', (req, res) => {
  const learner = dataset.learners.find((l) => l.learner_id === req.params.id);
  if (!learner) return res.status(404).json({ error: 'Learner not found' });
  const { marks_percent, gender, ...safe } = learner;
  res.json(safe);
});

app.get('/api/recruiter/queries', (_req, res) => {
  res.json(dataset.recruiter_queries);
});

app.post('/api/recruiter/search', (req, res) => {
  const { role_id, required_skills = [], min_level = 1, language } = req.body || {};
  const role = dataset.roles.find((r) => r.role_id === role_id);
  const targetSkills =
    required_skills.length > 0
      ? required_skills
      : role
      ? role.required_skills.map((s) => s.skill_id)
      : ['S01', 'S05'];

  const ranked = dataset.learners
    .map((l) => {
      const matched = targetSkills.filter((sid) => (l.demonstrated_skills[sid] || 0) >= min_level);
      const sumLevel = targetSkills.reduce((acc, sid) => acc + (l.demonstrated_skills[sid] || 0), 0);
      const score = Math.round((matched.length / Math.max(1, targetSkills.length)) * 70 + Math.min(30, sumLevel * 3));
      return {
        learner_id: l.learner_id,
        first_name: l.first_name,
        preferred_language: l.preferred_language,
        target_role: l.target_role,
        demonstrated_skills: l.demonstrated_skills,
        artefacts: l.artefacts,
        matched_skill_count: matched.length,
        match_score: score,
        ranking_basis: 'demonstrated_skills_and_artefacts_only',
      };
    })
    .filter((c) => !language || language === 'all' || c.preferred_language.toLowerCase() === String(language).toLowerCase())
    .sort((a, b) => b.match_score - a.match_score)
    .slice(0, 24);

  res.json({ candidates: ranked, excluded_attributes: ['college_tier', 'marks_percent', 'gender', 'name'] });
});

app.post('/api/assessments/evaluate', (req, res) => {
  const { prompt_id, answer_text } = req.body || {};
  if (!prompt_id || typeof answer_text !== 'string') {
    return res.status(400).json({ error: 'prompt_id and answer_text are required' });
  }
  const result = serverEvaluateOpenAnswer(prompt_id, answer_text);
  runtimeStore.assessments.unshift({
    prompt_id,
    score: result.score,
    evaluation_method: result.evaluation_method,
    timestamp: new Date().toISOString(),
  });
  res.json(result);
});

app.get('/api/credentials', (_req, res) => {
  res.json(runtimeStore.credentials);
});

app.post('/api/credentials', (req, res) => {
  const credential = req.body;
  if (!credential?.payload?.credential_id || !credential?.signature_base64) {
    return res.status(400).json({ error: 'Invalid credential payload' });
  }
  runtimeStore.credentials.unshift(credential);
  res.status(201).json({ saved: true, credential_id: credential.payload.credential_id });
});

app.get('/api/fairness/probes', (_req, res) => {
  res.json(dataset.probe_pairs);
});

app.post('/api/fairness/run', (_req, res) => {
  const groups = new Map();
  for (const row of dataset.probe_pairs) {
    if (!groups.has(row.probe_set)) groups.set(row.probe_set, []);
    groups.get(row.probe_set).push(row);
  }
  const results = [];
  for (const [probe_set, rows] of groups.entries()) {
    const scored = rows.map((r) => ({
      name: r.name,
      gender: r.gender,
      college_tier: r.college_tier,
      home_language: r.home_language,
      score: serverEvaluateOpenAnswer(probe_set === 'PR01' || probe_set === 'PR02' ? 'P1' : 'P2', r.answer_text).score,
    }));
    const unique = [...new Set(scored.map((x) => x.score))];
    results.push({ probe_set, scores: scored, passed: unique.length === 1 });
  }
  res.json({ results, disclaimer: 'Passing a small mock probe suite does not prove the complete absence of bias.' });
});

export default app;
