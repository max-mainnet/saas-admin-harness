import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const errors = [];

function assertFileExists(relPath) {
  const abs = path.join(root, relPath);
  if (!fs.existsSync(abs)) {
    errors.push(`Missing required harness file: ${relPath}`);
    return false;
  }
  return true;
}

function walkTsFiles(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkTsFiles(abs, results);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      results.push(abs);
    }
  }
  return results;
}

// 1. Core dual-agent harness files (Codex + Claude Code)
const requiredFiles = [
  'AGENTS.md',
  'CLAUDE.md',
  '.codex/config.toml',
  '.claude/settings.json',
  '.claude/commands/verify.md',
  '.claude/commands/add-module.md',
  '.claude/commands/contract-sync.md',
  '.claude/commands/review-change.md',
  '.agents/skills/add-crud-module/SKILL.md',
  '.agents/skills/verify-and-fix/SKILL.md',
  '.agents/skills/sync-api-contract/SKILL.md',
  '.agents/skills/review-change/SKILL.md',
  'docs/architecture.md',
  'docs/api-contract.md',
  'docs/adding-a-module.md',
  'docs/harness-engineering.md',
  'docs/openapi.json',
  'scripts/generate-openapi.mjs',
  'scripts/scaffold-module.mjs',
  'scripts/verify-harness.mjs',
  '.githooks/pre-commit',
  'public/mockServiceWorker.js',
  '.github/workflows/ci.yml',
];

for (const file of requiredFiles) {
  assertFileExists(file);
}

// 2. Single Source of Truth: CLAUDE.md must reference AGENTS.md
const claudeMdPath = path.join(root, 'CLAUDE.md');
if (fs.existsSync(claudeMdPath)) {
  const claudeMd = fs.readFileSync(claudeMdPath, 'utf8');
  if (!claudeMd.includes('AGENTS.md')) {
    errors.push('CLAUDE.md must reference AGENTS.md as the single source of truth.');
  }
}

// 3. Context Budget: AGENTS.md must stay concise (<= 120 lines) and all doc links must resolve
const agentsMdPath = path.join(root, 'AGENTS.md');
if (fs.existsSync(agentsMdPath)) {
  const content = fs.readFileSync(agentsMdPath, 'utf8');
  const lines = content.split('\n').length;
  if (lines > 120) {
    errors.push(
      `AGENTS.md is ${lines} lines (limit: 120). Move detailed guides into docs/ for progressive disclosure.`,
    );
  }
  const docRefs = [...content.matchAll(/`(docs\/[a-zA-Z0-9._/-]+)`/g)].map(
    (m) => m[1],
  );
  for (const ref of docRefs) {
    if (!fs.existsSync(path.join(root, ref))) {
      errors.push(`Broken doc pointer in AGENTS.md: ${ref}`);
    }
  }
}

// 4. Feature slice completeness + ESLint cross-feature isolation parity
const featuresDir = path.join(root, 'src/features');
const eslintConfig = fs.existsSync(path.join(root, 'eslint.config.js'))
  ? fs.readFileSync(path.join(root, 'eslint.config.js'), 'utf8')
  : '';

if (fs.existsSync(featuresDir)) {
  const featureNames = fs
    .readdirSync(featuresDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  if (featureNames.length < 2) {
    errors.push(
      `Expected at least 2 feature modules in src/features/, found ${featureNames.length}.`,
    );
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
    if (!eslintConfig.includes(`src/features/${feature}/`)) {
      errors.push(
        `Feature "${feature}" is missing a cross-feature isolation rule in eslint.config.js`,
      );
    }
  }
}

// 5. No escape hatches in src/ (prevents agents from bypassing typecheck/lint)
const srcFiles = walkTsFiles(path.join(root, 'src'));
for (const abs of srcFiles) {
  const rel = path.relative(root, abs);
  const content = fs.readFileSync(abs, 'utf8');
  if (/@ts-ignore|@ts-nocheck/.test(content)) {
    errors.push(`Forbidden TypeScript suppression (@ts-ignore/@ts-nocheck) in ${rel}`);
  }
  const codeWithoutStrings = content
    .replace(/'(?:\\.|[^'\\])*'/g, "''")
    .replace(/"(?:\\.|[^"\\])*"/g, '""');
  if (/:\s*any\b|\bas\s+any\b/.test(codeWithoutStrings)) {
    errors.push(`Forbidden "any" type escape hatch in ${rel}`);
  }
  const eslintDisables = [...content.matchAll(/eslint-disable[^\n]*/g)].map(
    (m) => m[0],
  );
  for (const directive of eslintDisables) {
    if (!directive.includes('react-refresh/only-export-components')) {
      errors.push(`Forbidden eslint-disable escape hatch in ${rel}: ${directive}`);
    }
  }
}

// 6. Validate .claude/settings.json and portable Agent Skills frontmatter
const claudeSettingsPath = path.join(root, '.claude/settings.json');
if (fs.existsSync(claudeSettingsPath)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(claudeSettingsPath, 'utf8'));
    if (!parsed.hooks?.PreToolUse || !parsed.hooks?.PostToolUse) {
      errors.push('.claude/settings.json must define both PreToolUse and PostToolUse hooks.');
    }
  } catch (err) {
    errors.push(`.claude/settings.json is invalid JSON: ${err.message}`);
  }
}

const skillsRoot = path.join(root, '.agents/skills');
if (fs.existsSync(skillsRoot)) {
  for (const entry of fs.readdirSync(skillsRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const skillFile = path.join(skillsRoot, entry.name, 'SKILL.md');
    if (!fs.existsSync(skillFile)) {
      errors.push(`Skill directory ".agents/skills/${entry.name}" is missing SKILL.md`);
      continue;
    }
    const text = fs.readFileSync(skillFile, 'utf8');
    if (!/^---\n[\s\S]*?name:\s*\S+[\s\S]*?description:\s*.+[\s\S]*?---/m.test(text)) {
      errors.push(`Skill ".agents/skills/${entry.name}/SKILL.md" must have valid YAML frontmatter with name and description.`);
    }
  }
}

// 7. Verify i18n locale dictionaries exist, share identical keys, and have no empty strings
const enLocalePath = path.join(root, 'src/i18n/locales/en.ts');
const zhLocalePath = path.join(root, 'src/i18n/locales/zh.ts');
if (!fs.existsSync(enLocalePath) || !fs.existsSync(zhLocalePath)) {
  errors.push('Missing i18n locale files: src/i18n/locales/en.ts and zh.ts are required.');
} else {
  const extractKeys = (content) =>
    [...content.matchAll(/^\s*'([^']+)':/gm)].map((m) => m[1]).sort();
  const enSrc = fs.readFileSync(enLocalePath, 'utf8');
  const zhSrc = fs.readFileSync(zhLocalePath, 'utf8');
  const enKeys = extractKeys(enSrc);
  const zhKeys = extractKeys(zhSrc);
  const missingInZh = enKeys.filter((k) => !zhKeys.includes(k));
  const extraInZh = zhKeys.filter((k) => !enKeys.includes(k));
  if (missingInZh.length > 0) {
    errors.push(`i18n keys missing in zh.ts: ${missingInZh.join(', ')}`);
  }
  if (extraInZh.length > 0) {
    errors.push(`Extra i18n keys in zh.ts not in en.ts: ${extraInZh.join(', ')}`);
  }
  if (/:\s*''\s*,/.test(enSrc) || /:\s*''\s*,/.test(zhSrc)) {
    errors.push('Empty i18n translation values are not allowed.');
  }
}

if (errors.length > 0) {
  console.error('❌ Harness check failed:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `✅ Harness check passed: 7 invariant suites verified across ${srcFiles.length} TS/TSX files.`,
);
