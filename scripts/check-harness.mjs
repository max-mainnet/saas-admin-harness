import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const errors = [];

function assertFileExists(relPath) {
  const abs = path.join(root, relPath);
  if (!fs.existsSync(abs)) {
    errors.push(`Missing required harness file: ${relPath}`);
  }
}

// 1. Core dual-agent harness files (Codex + Claude Code)
const requiredFiles = [
  'AGENTS.md',
  'CLAUDE.md',
  '.codex/config.toml',
  '.claude/settings.json',
  '.claude/commands/verify.md',
  '.claude/commands/add-module.md',
  '.agents/skills/add-crud-module/SKILL.md',
  '.agents/skills/verify-and-fix/SKILL.md',
  'docs/architecture.md',
  'docs/api-contract.md',
  'docs/adding-a-module.md',
  'public/mockServiceWorker.js',
  '.github/workflows/ci.yml',
];

for (const file of requiredFiles) {
  assertFileExists(file);
}

// 2. Ensure CLAUDE.md stays a thin adapter referencing AGENTS.md (Single Source of Truth)
const claudeMdPath = path.join(root, 'CLAUDE.md');
if (fs.existsSync(claudeMdPath)) {
  const claudeMd = fs.readFileSync(claudeMdPath, 'utf8');
  if (!claudeMd.includes('AGENTS.md')) {
    errors.push('CLAUDE.md must reference AGENTS.md as the single source of truth.');
  }
}

// 3. Ensure AGENTS.md stays concise (progressive disclosure, <= 120 lines)
const agentsMdPath = path.join(root, 'AGENTS.md');
if (fs.existsSync(agentsMdPath)) {
  const lines = fs.readFileSync(agentsMdPath, 'utf8').split('\n').length;
  if (lines > 120) {
    errors.push(
      `AGENTS.md is ${lines} lines (limit: 120). Move detailed guides into docs/ for progressive disclosure.`,
    );
  }
}

// 4. Verify every feature slice under src/features/* follows the Golden Path
const featuresDir = path.join(root, 'src/features');
if (fs.existsSync(featuresDir)) {
  const featureNames = fs
    .readdirSync(featuresDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  if (featureNames.length < 2) {
    errors.push(`Expected at least 2 feature modules in src/features/, found ${featureNames.length}.`);
  }

  for (const feature of featureNames) {
    const dir = path.join(featuresDir, feature);
    const files = fs.readdirSync(dir);
    if (!files.includes('api.ts')) {
      errors.push(`Feature "${feature}" is missing api.ts`);
    }
    if (!files.includes('hooks.ts')) {
      errors.push(`Feature "${feature}" is missing hooks.ts`);
    }
    if (!files.some((f) => f.endsWith('FormModal.tsx'))) {
      errors.push(`Feature "${feature}" is missing a *FormModal.tsx component`);
    }
    if (!files.some((f) => f.endsWith('Page.tsx'))) {
      errors.push(`Feature "${feature}" is missing a *Page.tsx component`);
    }
    if (!files.some((f) => f.endsWith('Page.test.tsx'))) {
      errors.push(`Feature "${feature}" is missing a *Page.test.tsx integration test`);
    }
  }
}

// 5. Verify .claude/settings.json is valid JSON
const claudeSettingsPath = path.join(root, '.claude/settings.json');
if (fs.existsSync(claudeSettingsPath)) {
  try {
    JSON.parse(fs.readFileSync(claudeSettingsPath, 'utf8'));
  } catch (err) {
    errors.push(`.claude/settings.json is invalid JSON: ${err.message}`);
  }
}

// 6. Verify i18n locale dictionaries exist and share identical keys
const enLocalePath = path.join(root, 'src/i18n/locales/en.ts');
const zhLocalePath = path.join(root, 'src/i18n/locales/zh.ts');
if (!fs.existsSync(enLocalePath) || !fs.existsSync(zhLocalePath)) {
  errors.push('Missing i18n locale files: src/i18n/locales/en.ts and zh.ts are required.');
} else {
  const extractKeys = (content) =>
    [...content.matchAll(/^\s*'([^']+)':/gm)].map((m) => m[1]).sort();
  const enKeys = extractKeys(fs.readFileSync(enLocalePath, 'utf8'));
  const zhKeys = extractKeys(fs.readFileSync(zhLocalePath, 'utf8'));
  const missingInZh = enKeys.filter((k) => !zhKeys.includes(k));
  const extraInZh = zhKeys.filter((k) => !enKeys.includes(k));
  if (missingInZh.length > 0) {
    errors.push(`i18n keys missing in zh.ts: ${missingInZh.join(', ')}`);
  }
  if (extraInZh.length > 0) {
    errors.push(`Extra i18n keys in zh.ts not in en.ts: ${extraInZh.join(', ')}`);
  }
}

if (errors.length > 0) {
  console.error('❌ Harness check failed:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log('✅ Harness check passed: dual-agent configs, docs, MSW worker, and feature slices are intact.');
