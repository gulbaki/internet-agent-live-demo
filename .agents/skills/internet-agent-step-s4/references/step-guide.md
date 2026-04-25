# s4 - Multi-tool diagnosis

## Step Ozeti
- Amac: DNS->Ping->HTTP ile katmanli internet teshisini ogretir.
- Komut: npm run s4
- Giris dosyasi: steps/04-multi-tools.js

## Neyi gostermeli
- Odak: Uc farkli tool ile kanit toplama.
- Dikkat edilmesi gereken risk: Tek araca bakip yanlis katmana teshis koyma.

## Kod Akisi (adim adim)
1. CLI girisini al (steps/_cli.js kalibi).
2. Model yanitini bu stepin kurallarina gore isle.
3. Gerekliyse tool cagrilarini calistir ve modele geri besle.
4. Cikisi bu stepin hedef formatina gore ver.

## Demo Promptlari
- "example.com teshis et, DNS->ping->http ile kanitla."
- "asdasdasd-nonexistent-123.com teshis et."

## Soru-Cevap Kalibi
- Kisa cevap: Bu stepin egitsel hedefini tek cumlede soyle.
- Kod kaniti: steps/04-multi-tools.js ve gerekiyorsa steps/_tools.js.
- Neden: Bu stepin bir onceki veya sonraki adimla farkini acikla.
- Hemen dene: npm run s4

## Kaynaklar
- steps/04-multi-tools.js
- README.md (run listesi)
- text.md (ornek promptlar)
- .agents/skills/internet-agent-repo-explainer/references/step-map.md
- .agents/skills/internet-agent-repo-explainer/references/qa-canon.md
