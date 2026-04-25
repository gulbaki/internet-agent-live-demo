# s9 - Background mode

## Step Ozeti
- Amac: Uzun sureli isleri asenkron baslatip status/wait/cancel ile yonetir.
- Komut: npm run s9
- Giris dosyasi: steps/10-background-mode.js

## Neyi gostermeli
- Odak: Job lifecycle yonetimi.
- Dikkat edilmesi gereken risk: Bekleme ve iptal akisini yonetememe.

## Kod Akisi (adim adim)
1. CLI girisini al (steps/_cli.js kalibi).
2. Model yanitini bu stepin kurallarina gore isle.
3. Gerekliyse tool cagrilarini calistir ve modele geri besle.
4. Cikisi bu stepin hedef formatina gore ver.

## Demo Promptlari
- "Uzun bir arastirmayi background modda baslat."
- "/status ve /wait ile sonucu takip et."

## Soru-Cevap Kalibi
- Kisa cevap: Bu stepin egitsel hedefini tek cumlede soyle.
- Kod kaniti: steps/10-background-mode.js ve gerekiyorsa steps/_tools.js.
- Neden: Bu stepin bir onceki veya sonraki adimla farkini acikla.
- Hemen dene: npm run s9

## Kaynaklar
- steps/10-background-mode.js
- README.md (run listesi)
- text.md (ornek promptlar)
- .agents/skills/internet-agent-repo-explainer/references/step-map.md
- .agents/skills/internet-agent-repo-explainer/references/qa-canon.md
