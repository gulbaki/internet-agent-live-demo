# final - Final mini-agent

## Step Ozeti
- Amac: Tum desenleri birlestiren pratik guardrailli mini-agent sunar.
- Komut: npm run final
- Giris dosyasi: final/agent.js

## Neyi gostermeli
- Odak: Sonuc+Kanit+Next steps cikti disiplini.
- Dikkat edilmesi gereken risk: Kanitsiz sonuc veya format bozulmasi.

## Kod Akisi (adim adim)
1. CLI girisini al (steps/_cli.js kalibi).
2. Model yanitini bu stepin kurallarina gore isle.
3. Gerekliyse tool cagrilarini calistir ve modele geri besle.
4. Cikisi bu stepin hedef formatina gore ver.

## Demo Promptlari
- "github.com erisilebilir mi? Sonuc+kanit+next steps ver."
- "Site down alarminda nasil aksiyon alirsin?"

## Soru-Cevap Kalibi
- Kisa cevap: Bu stepin egitsel hedefini tek cumlede soyle.
- Kod kaniti: final/agent.js ve gerekiyorsa steps/_tools.js.
- Neden: Bu stepin bir onceki veya sonraki adimla farkini acikla.
- Hemen dene: npm run final

## Kaynaklar
- final/agent.js
- README.md (run listesi)
- text.md (ornek promptlar)
- .agents/skills/internet-agent-repo-explainer/references/step-map.md
- .agents/skills/internet-agent-repo-explainer/references/qa-canon.md
