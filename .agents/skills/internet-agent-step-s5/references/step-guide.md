# s5 - Structured outputs

## Step Ozeti
- Amac: Ciktilari strict JSON semasina zorlayip parse guvenilirligini artirir.
- Komut: npm run s5
- Giris dosyasi: steps/06-structured-outputs.js

## Neyi gostermeli
- Odak: Schema uyumlu final output.
- Dikkat edilmesi gereken risk: Serbest metin output downstream'i kirar.

## Kod Akisi (adim adim)
1. CLI girisini al (steps/_cli.js kalibi).
2. Model yanitini bu stepin kurallarina gore isle.
3. Gerekliyse tool cagrilarini calistir ve modele geri besle.
4. Cikisi bu stepin hedef formatina gore ver.

## Demo Promptlari
- "example.com icin sadece JSON dondur."
- "sonuc, kanitlar, risk_seviyesi alanlariyla JSON ver."

## Soru-Cevap Kalibi
- Kisa cevap: Bu stepin egitsel hedefini tek cumlede soyle.
- Kod kaniti: steps/06-structured-outputs.js ve gerekiyorsa steps/_tools.js.
- Neden: Bu stepin bir onceki veya sonraki adimla farkini acikla.
- Hemen dene: npm run s5

## Kaynaklar
- steps/06-structured-outputs.js
- README.md (run listesi)
- text.md (ornek promptlar)
- .agents/skills/internet-agent-repo-explainer/references/step-map.md
- .agents/skills/internet-agent-repo-explainer/references/qa-canon.md
