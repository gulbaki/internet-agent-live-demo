# s8 - Built-in tools

## Step Ozeti
- Amac: Hosted web_search ile lokal tool yazmadan arastirma yapar.
- Komut: npm run s8
- Giris dosyasi: steps/09-built-in-tools.js

## Neyi gostermeli
- Odak: Responses API built-in tool kullanimi.
- Dikkat edilmesi gereken risk: Kaynak gostermeden iddia uretme.

## Kod Akisi (adim adim)
1. CLI girisini al (steps/_cli.js kalibi).
2. Model yanitini bu stepin kurallarina gore isle.
3. Gerekliyse tool cagrilarini calistir ve modele geri besle.
4. Cikisi bu stepin hedef formatina gore ver.

## Demo Promptlari
- "Gemini docs'ta web_search nasil kullaniliyor ozetle."
- "Guncel bir teknoloji haberi bul ve link ver."

## Soru-Cevap Kalibi
- Kisa cevap: Bu stepin egitsel hedefini tek cumlede soyle.
- Kod kaniti: steps/09-built-in-tools.js ve gerekiyorsa steps/_tools.js.
- Neden: Bu stepin bir onceki veya sonraki adimla farkini acikla.
- Hemen dene: npm run s8

## Kaynaklar
- steps/09-built-in-tools.js
- README.md (run listesi)
- text.md (ornek promptlar)
- .agents/skills/internet-agent-repo-explainer/references/step-map.md
- .agents/skills/internet-agent-repo-explainer/references/qa-canon.md
