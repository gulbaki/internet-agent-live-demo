# s11 - Tracing & observability

## Step Ozeti
- Amac: trace_id, llm/tool call ve latency metrikleriyle gozlemlenebilirlik saglar.
- Komut: npm run s11
- Giris dosyasi: steps/tracing-observability.js

## Neyi gostermeli
- Odak: Span/event tabanli loglama.
- Dikkat edilmesi gereken risk: Metrik olmadan performans ve hata kaynagini gorememe.

## Kod Akisi (adim adim)
1. CLI girisini al (steps/_cli.js kalibi).
2. Model yanitini bu stepin kurallarina gore isle.
3. Gerekliyse tool cagrilarini calistir ve modele geri besle.
4. Cikisi bu stepin hedef formatina gore ver.

## Demo Promptlari
- "example.com teshis et ve trace ozeti ver."
- "/trace ile son metrikleri getir."

## Soru-Cevap Kalibi
- Kisa cevap: Bu stepin egitsel hedefini tek cumlede soyle.
- Kod kaniti: steps/tracing-observability.js ve gerekiyorsa steps/_tools.js.
- Neden: Bu stepin bir onceki veya sonraki adimla farkini acikla.
- Hemen dene: npm run s11

## Kaynaklar
- steps/tracing-observability.js
- README.md (run listesi)
- text.md (ornek promptlar)
- .agents/skills/internet-agent-repo-explainer/references/step-map.md
- .agents/skills/internet-agent-repo-explainer/references/qa-canon.md
