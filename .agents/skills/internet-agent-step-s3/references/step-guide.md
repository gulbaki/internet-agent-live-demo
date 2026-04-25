# s3 - Guardrails

## Step Ozeti
- Amac: Iterasyon limiti, allowlist, truncation gibi guvenlik katmanlarini ogretir.
- Komut: npm run s3
- Giris dosyasi: steps/03-guardrails.js

## Neyi gostermeli
- Odak: MAX_ITERS ve guvenli parse.
- Dikkat edilmesi gereken risk: Sinirsiz tool cagri ve buyuk output riski.

## Kod Akisi (adim adim)
1. CLI girisini al (steps/_cli.js kalibi).
2. Model yanitini bu stepin kurallarina gore isle.
3. Gerekliyse tool cagrilarini calistir ve modele geri besle.
4. Cikisi bu stepin hedef formatina gore ver.

## Demo Promptlari
- "Surekli ping at, emin olana kadar devam et."
- "Ping at sonra tekrar ping at."

## Soru-Cevap Kalibi
- Kisa cevap: Bu stepin egitsel hedefini tek cumlede soyle.
- Kod kaniti: steps/03-guardrails.js ve gerekiyorsa steps/_tools.js.
- Neden: Bu stepin bir onceki veya sonraki adimla farkini acikla.
- Hemen dene: npm run s3

## Kaynaklar
- steps/03-guardrails.js
- README.md (run listesi)
- text.md (ornek promptlar)
- .agents/skills/internet-agent-repo-explainer/references/step-map.md
- .agents/skills/internet-agent-repo-explainer/references/qa-canon.md
