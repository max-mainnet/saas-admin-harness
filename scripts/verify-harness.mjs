import { spawnSync } from 'node:child_process';
import process from 'node:process';

/**
 * Unified Verification Harness Runner
 * Supports human-readable output (default) and machine-readable JSON (`--json`)
 * for Claude Code, Codex, and CI pipelines.
 */

const jsonMode = process.argv.includes('--json');

const stages = [
  { name: 'typecheck', cmd: 'pnpm', args: ['run', 'typecheck'] },
  { name: 'lint', cmd: 'pnpm', args: ['run', 'lint'] },
  { name: 'test', cmd: 'pnpm', args: ['run', 'test'] },
  { name: 'openapi:check', cmd: 'pnpm', args: ['run', 'openapi:check'] },
  { name: 'harness:check', cmd: 'pnpm', args: ['run', 'harness:check'] },
  { name: 'build', cmd: 'pnpm', args: ['run', 'build'] },
];

const results = [];
let allPassed = true;
const totalStart = Date.now();

for (const stage of stages) {
  const start = Date.now();
  const proc = spawnSync(stage.cmd, stage.args, {
    encoding: 'utf8',
    stdio: jsonMode ? 'pipe' : 'inherit',
    env: { ...process.env, CI: 'true' },
  });
  const durationMs = Date.now() - start;
  const passed = proc.status === 0;

  results.push({
    stage: stage.name,
    status: passed ? 'passed' : 'failed',
    durationMs,
    ...(jsonMode && !passed
      ? {
          stderr: (proc.stderr || '').slice(-1500),
          stdout: (proc.stdout || '').slice(-1500),
        }
      : {}),
  });

  if (!passed) {
    allPassed = false;
    if (!jsonMode) {
      console.error(`\n❌ Verification failed at stage "${stage.name}" (${durationMs}ms).`);
    }
    break;
  }
}

const totalDurationMs = Date.now() - totalStart;

if (jsonMode) {
  console.log(
    JSON.stringify(
      {
        ok: allPassed,
        totalDurationMs,
        stages: results,
      },
      null,
      2,
    ),
  );
} else if (allPassed) {
  console.log('\n──────────────────────────────────────────────────');
  console.log(`✅ All ${results.length} harness gates passed in ${(totalDurationMs / 1000).toFixed(2)}s:`);
  for (const r of results) {
    console.log(`   • ${r.stage.padEnd(15)} PASS (${r.durationMs}ms)`);
  }
  console.log('──────────────────────────────────────────────────');
}

process.exit(allPassed ? 0 : 1);
