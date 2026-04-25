# s2 - Tool execution loop

## Step Ozeti
- Amac: Gercek agent dongusunu (call->tool->output->model) ogretir.
- Komut: npm run s2
- Giris dosyasi: steps/02-tool-exec-loop.js

## Neyi gostermeli
- Odak: while dongusu ve call_id esleme.
- Dikkat edilmesi gereken risk: Dongu kontrolu yoksa kontrolsuz cagrilar.

## Kod Akisi (adim adim)
1. CLI girisini al (steps/_cli.js kalibi).
2. Model yanitini bu stepin kurallarina gore isle.
3. Gerekliyse tool cagrilarini calistir ve modele geri besle.
4. Cikisi bu stepin hedef formatina gore ver.

## Demo Promptlari
- "github.com erisiyor mu? Ping ile kanitla."
- "8.8.8.8'e ping at ve sonuc yaz."

## Soru-Cevap Kalibi
- Kisa cevap: Bu stepin egitsel hedefini tek cumlede soyle.
- Kod kaniti: steps/02-tool-exec-loop.js ve gerekiyorsa steps/_tools.js.
- Neden: Bu stepin bir onceki veya sonraki adimla farkini acikla.
- Hemen dene: npm run s2

## Kaynaklar
- steps/02-tool-exec-loop.js
- README.md (run listesi)
- text.md (ornek promptlar)
- .agents/skills/internet-agent-repo-explainer/references/step-map.md
- .agents/skills/internet-agent-repo-explainer/references/qa-canon.md
