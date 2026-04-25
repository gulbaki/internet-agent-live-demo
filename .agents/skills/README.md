# Skill Yapisi

Bu klasor, bu repoyu anlatan, gelistiren ve canli demoda kullanan ajanlar icin yeniden kullanilabilir skill'leri icerir.

## Skill'ler
- `internet-agent-repo-explainer`
- `internet-agent-step-author`
- `internet-agent-demo-coach`
- `internet-agent-step-s0` ... `internet-agent-step-s14`
- `internet-agent-step-sec1` ... `internet-agent-step-sec12`
- `internet-agent-step-final`

Step bazli skill index:
- `step-skills-index.md`

## Neden bu yapi
- Her skill tek bir ise odaklanir.
- `SKILL.md` kisa tutulur, detaylar `references/` altina tasinir.
- Script sadece deterministik dogrulama gereken yerde eklenir.

## Nasil kullanilir
Skill'ler terminal komutu gibi dogrudan `npm run` ile calismaz. Agent tarafinda tetiklenir.

1. Codex/ajan sohbetinde skill adini acikca cagir:
- `$internet-agent-repo-explainer`
- `$internet-agent-step-author`
- `$internet-agent-demo-coach`

2. Ardindan gorevi ver:
- "`$internet-agent-repo-explainer` step 2'yi anlat"
- "`$internet-agent-step-author` step 6 ekle"
- "`$internet-agent-demo-coach` 15 dakikalik demo akisi hazirla"

Step bazli ornekler:
- "`$internet-agent-step-s2` s2'deki while dongusunu kod kanitiyla anlat"
- "`$internet-agent-step-s10` injection denemesinde policy enforcement nasil calisiyor"
- "`$internet-agent-step-s14` /trace metriklerini adim adim acikla"
- "`$internet-agent-step-sec1` prompt injection savunmasini anlat"
- "`$internet-agent-step-sec12` output validation bypass riskini acikla"

## Yeni step skill nasil eklenir
Otomatik scaffold komutu:

```bash
bash .agents/skills/scripts/create-step-skill.sh s15 "Tool retries" "npm run s15" "steps/15-tool-retries.js" "Retry/backoff mantigini ogretir."
```

Sonrasinda su dosyalari guncelle:
- `text.md` (demo promptlari)
- `README.md` (run listesi)
- `steps/05-learning-mode.js` (step ogrenme akisi)
- `step-skills-index.md` (skill haritasi)
