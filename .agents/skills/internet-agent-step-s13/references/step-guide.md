# s13 - Budget & rate guardrails

## Step Ozeti
- Amac: Tool maliyetini session butcesi ve rate limit ile sinirlar.
- Komut: npm run s13
- Giris dosyasi: steps/13-budget-guardrails.js

## Neyi gostermeli
- Odak: Butce raporu ve limit enforcement.
- Dikkat edilmesi gereken risk: Kontrolsuz maliyet ve fazla cagrilar.

## Kod Akisi (adim adim)
1. CLI girisini al (steps/_cli.js kalibi).
2. Model yanitini bu stepin kurallarina gore isle.
3. Gerekliyse tool cagrilarini calistir ve modele geri besle.
4. Cikisi bu stepin hedef formatina gore ver.

## Demo Promptlari
- "/budget goster, sonra teshis kos ve tekrar goster."
- "/reset_budget ile sifirla."

## Soru-Cevap Kalibi
- Kisa cevap: Bu stepin egitsel hedefini tek cumlede soyle.
- Kod kaniti: steps/13-budget-guardrails.js ve gerekiyorsa steps/_tools.js.
- Neden: Bu stepin bir onceki veya sonraki adimla farkini acikla.
- Hemen dene: npm run s13

## Kaynaklar
- steps/13-budget-guardrails.js
- README.md (run listesi)
- text.md (ornek promptlar)
- .agents/skills/internet-agent-repo-explainer/references/step-map.md
- .agents/skills/internet-agent-repo-explainer/references/qa-canon.md
