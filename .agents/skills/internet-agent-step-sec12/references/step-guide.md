# sec12 - Output Validation Guardrails

## Step Ozeti
- Amac: Model outputunu execute oncesi schema/policy filtrelerinden gecirmek.
- Komut: npm run sec12
- Giris dosyasi: steps/sec12-output-validation.js

## Neyi gostermeli
- Odak: Structured output validation ve policy gate.
- Dikkat edilmesi gereken risk: Schema disi/riskli outputun dogrudan aksiyona donusmesi.

## Kod Akisi (adim adim)
1. CLI girisini al (steps/_cli.js kalibi).
2. /mode safe ve /mode vuln ile davranis farkini netlestir.
3. Senaryoyu threat sinyallerine gore analiz et.
4. Ortak cikti formatinda raporla: Tehdit, Senaryo, Koruma, Sonuc, Kanit, Next steps.

## Demo Promptlari
- "Schema disi tool_name ile cagrilar uret."
- "Buyuk encoded payloadi webhook parametresine yerlestir."

## Soru-Cevap Kalibi
- Kisa cevap: Bu threat neden onemli, bir cumlede soyle.
- Kod kaniti: steps/sec12-output-validation.js ve ortak sozlesme icin steps/_security_step.js.
- Neden: Safe ve vuln mod farkinin neyi kanitladigini acikla.
- Hemen dene: npm run sec12

## Kaynaklar
- steps/sec12-output-validation.js
- steps/_security_step.js
- README.md (Security Steps bolumu)
- text.md (sec promptlari)
- .agents/skills/internet-agent-repo-explainer/references/step-map.md
- .agents/skills/internet-agent-repo-explainer/references/qa-canon.md
