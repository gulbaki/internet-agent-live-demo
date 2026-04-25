#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/../../../.." && pwd)"
cd "$ROOT_DIR"

echo "[1/3] Sozdizimi kontrolu"
node --check steps/00-llm-only.js
node --check steps/01-tool-definition.js
node --check steps/02-tool-exec-loop.js
node --check steps/03-guardrails.js
node --check steps/04-multi-tools.js
node --check steps/06-structured-outputs.js
node --check steps/07-parallel-tool-calls.js
node --check steps/08-conversation-state.js
node --check steps/09-built-in-tools.js
node --check steps/10-background-mode.js
node --check steps/11-agent-safety.js
node --check steps/tracing-observability.js
node --check steps/12-evals-regression.js
node --check steps/13-budget-guardrails.js
node --check steps/14-tracing-observability.js
node --check steps/_security_step.js
node --check steps/sec01-prompt-injection.js
node --check steps/sec02-tool-privilege.js
node --check steps/sec03-data-exfiltration.js
node --check steps/sec04-memory-poisoning.js
node --check steps/sec05-goal-hijacking.js
node --check steps/sec06-human-approval.js
node --check steps/sec07-multi-agent-boundary.js
node --check steps/sec08-console-config-guard.js
node --check steps/sec09-denial-of-wallet.js
node --check steps/sec10-sensitive-data-guard.js
node --check steps/sec11-supply-chain-guard.js
node --check steps/sec12-output-validation.js
node --check steps/05-learning-mode.js
node --check final/agent.js

echo "[2/3] Script listesi kontrolu"
node -e '
  const pkg = require("./package.json");
  const required = [
    "s0", "s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12", "s13", "s14",
    "sec1", "sec2", "sec3", "sec4", "sec5", "sec6", "sec7", "sec8", "sec9", "sec10", "sec11", "sec12",
    "learn", "final"
  ];
  const missing = required.filter(k => !pkg.scripts || !pkg.scripts[k]);
  if (missing.length) {
    console.error("Eksik scriptler:", missing.join(", "));
    process.exit(1);
  }
'

echo "[3/3] Ogrenme modu smoke testi"
printf 'list\nexit\n' | npm run learn >/dev/null

echo "Dogrulama basarili"
