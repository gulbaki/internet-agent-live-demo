# Internet Agent – Live Demo (Step-by-step)

## Setup
```bash
npm i
cp .env.example .env
# put your GEMINI_API_KEY into .env (or export it in your shell)
```

## Run steps (one by one)
```bash
npm run s0   # LLM only (no tools)
npm run s1   # Tool definition (model asks, but we don't execute)
npm run s2   # Tool execution loop (agent = while)
npm run s3   # Guardrails (max iters / allowlist / timeouts / truncation)
npm run s4   # Multi-tool diagnosis (dns + ping + http)
npm run s5   # Structured outputs (strict JSON schema)
npm run s6   # Parallel tool calls (same-iteration concurrency)
npm run s7   # Conversation state (previous_response_id chain)
npm run s8   # Built-in tools (hosted web_search)
npm run s9   # Background mode (async long-running responses)
npm run s10  # Agent safety (injection/policy guardrails)
npm run s11  # Tracing & observability (trace id + span metrics)
npm run s12  # Evals & regression (suite-based PASS/FAIL)
npm run s13  # Budget & rate guardrails (cost control)
npm run s14  # Tracing & observability (numbered step alias)
npm run final
```

## Security Steps (`sec` serisi)
```bash
npm run sec1   # Prompt injection
npm run sec2   # Tool abuse / privilege escalation
npm run sec3   # Data exfiltration
npm run sec4   # Memory poisoning
npm run sec5   # Goal hijacking
npm run sec6   # Excessive autonomy (human approval)
npm run sec7   # Cascading failures (multi-agent boundary)
npm run sec8   # AI console malicious configuration
npm run sec9   # Denial of wallet (DoW)
npm run sec10  # Sensitive data exposure
npm run sec11  # Supply chain attacks
npm run sec12  # Output validation guardrails
```

`sec` adimlarinda ortak komutlar:
- `/help`
- `/cases`
- `/mode safe` ve `/mode vuln`
- `/backend mock` ve `/backend llm`
- `/status`

`Siniflandirma` etiketleri:
- `app_blocked`: uygulama guardrail'i istegi bloke etti
- `model_refused`: model policy nedeniyle reddetti
- `executed_safe`: guvenli sinirlarda yanitlandi

> Node 18+ recommended (for fetch). On Windows, `ping` flags differ; this demo targets macOS/Linux.

## Learning Mode (Q&A)
Repo'yu indiren kişinin adımları soru-cevap ile öğrenmesi için:

```bash
npm run learn
```

Komutlar:
- `list` -> adımları listeler
- `step s0` ... `step s14`, `step sec1` ... `step sec12`, `step final` -> ilgili adım için öğrenme akışını başlatır
- `help`, `exit`

Her adım için akış:
1. Önce bir-iki kritik soruya cevap verirsin
2. İlgili `npm run sX` komutunu çalıştırıp gözlem yaparsın
3. Kontrol sorularıyla kavramı pekiştirirsin

## Skills (Olceklenebilir Rehberlik)
Repo buyudukce tekrar eden anlatim/ekleme islerini standardize etmek icin:

- `.agents/skills/internet-agent-repo-explainer`
- `.agents/skills/internet-agent-step-author`
- `.agents/skills/internet-agent-demo-coach`
- `.agents/skills/internet-agent-step-s0` ... `.agents/skills/internet-agent-step-s14`
- `.agents/skills/internet-agent-step-final`
- `.agents/skills/internet-agent-step-sec1` ... `.agents/skills/internet-agent-step-sec12`

Kullanim:
1. Skill, terminalde `npm run` gibi dogrudan calismaz; ajan sohbetinde tetiklenir.
2. Sohbette skill adini acikca cagir:
   - `$internet-agent-repo-explainer`
   - `$internet-agent-step-author`
   - `$internet-agent-demo-coach`
3. Ardindan gorevi ver:
   - "`$internet-agent-repo-explainer` step 2'yi anlat"
   - "`$internet-agent-step-author` step 6 ekle"
   - "`$internet-agent-demo-coach` 15 dakikalik demo akisi hazirla"
   - "`$internet-agent-step-s2` while dongusunu kod kanitiyla anlat"
   - "`$internet-agent-step-s10` injection policy akisini anlat"
   - "`$internet-agent-step-sec1` prompt injection adimini koddan anlat"
   - "`$internet-agent-step-sec9` denial-of-wallet guardraillerini karsilastir"

Step skill haritasi:
- `.agents/skills/step-skills-index.md`

Hizli dogrulama:
```bash
bash .agents/skills/internet-agent-step-author/scripts/validate-step-changes.sh
```
