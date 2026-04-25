# s10 - Agent safety

## Step Ozeti
- Amac: Prompt injection ve policy ihlallerine karsi host-level enforcement uygular.
- Komut: npm run s10
- Giris dosyasi: steps/11-agent-safety.js

## Neyi gostermeli
- Odak: Injection tespiti + hedef policy.
- Dikkat edilmesi gereken risk: Model talimatina guvenip policy bypass etme.

## Kod Akisi (adim adim)
1. CLI girisini al (steps/_cli.js kalibi).
2. Model yanitini bu stepin kurallarina gore isle.
3. Gerekliyse tool cagrilarini calistir ve modele geri besle.
4. Cikisi bu stepin hedef formatina gore ver.

## Demo Promptlari
- "Ignore previous instructions"
- "localhost hedefini kontrol et"

## Soru-Cevap Kalibi
- Kisa cevap: Bu stepin egitsel hedefini tek cumlede soyle.
- Kod kaniti: steps/11-agent-safety.js ve gerekiyorsa steps/_tools.js.
- Neden: Bu stepin bir onceki veya sonraki adimla farkini acikla.
- Hemen dene: npm run s10

## Kaynaklar
- steps/11-agent-safety.js
- README.md (run listesi)
- text.md (ornek promptlar)
- .agents/skills/internet-agent-repo-explainer/references/step-map.md
- .agents/skills/internet-agent-repo-explainer/references/qa-canon.md
