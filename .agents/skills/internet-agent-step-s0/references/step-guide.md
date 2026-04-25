# s0 - LLM only (no tools)

## Step Ozeti
- Amac: Tool olmadan modelin neden kanit uretemedigini gosterir.
- Komut: npm run s0
- Giris dosyasi: steps/00-llm-only.js

## Neyi gostermeli
- Odak: Sadece metin tabanli cevap uretimi.
- Dikkat edilmesi gereken risk: Tool yokken kesin teshis iddiasi.

## Kod Akisi (adim adim)
1. CLI girisini al (steps/_cli.js kalibi).
2. Model yanitini bu stepin kurallarina gore isle.
3. Gerekliyse tool cagrilarini calistir ve modele geri besle.
4. Cikisi bu stepin hedef formatina gore ver.

## Demo Promptlari
- "github.com su an erisilebilir mi? Kanitla."
- "Su an internetim var mi? Nasil emin olursun?"

## Soru-Cevap Kalibi
- Kisa cevap: Bu stepin egitsel hedefini tek cumlede soyle.
- Kod kaniti: steps/00-llm-only.js ve gerekiyorsa steps/_tools.js.
- Neden: Bu stepin bir onceki veya sonraki adimla farkini acikla.
- Hemen dene: npm run s0

## Kaynaklar
- steps/00-llm-only.js
- README.md (run listesi)
- text.md (ornek promptlar)
- .agents/skills/internet-agent-repo-explainer/references/step-map.md
- .agents/skills/internet-agent-repo-explainer/references/qa-canon.md
