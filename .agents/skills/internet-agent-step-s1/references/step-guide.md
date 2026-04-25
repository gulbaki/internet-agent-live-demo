# s1 - Tool definition (execution yok)

## Step Ozeti
- Amac: Tool semasi tanimlamak ile tool calistirmanin farkini ogretir.
- Komut: npm run s1
- Giris dosyasi: steps/01-tool-definition.js

## Neyi gostermeli
- Odak: Modelin function_call uretmesi.
- Dikkat edilmesi gereken risk: Host tarafinda tool calistirma kodu yoksa yarim akis.

## Kod Akisi (adim adim)
1. CLI girisini al (steps/_cli.js kalibi).
2. Model yanitini bu stepin kurallarina gore isle.
3. Gerekliyse tool cagrilarini calistir ve modele geri besle.
4. Cikisi bu stepin hedef formatina gore ver.

## Demo Promptlari
- "github.com'a ping at ve sonucu soyle."
- "1.1.1.1 erisiyor mu?"

## Soru-Cevap Kalibi
- Kisa cevap: Bu stepin egitsel hedefini tek cumlede soyle.
- Kod kaniti: steps/01-tool-definition.js ve gerekiyorsa steps/_tools.js.
- Neden: Bu stepin bir onceki veya sonraki adimla farkini acikla.
- Hemen dene: npm run s1

## Kaynaklar
- steps/01-tool-definition.js
- README.md (run listesi)
- text.md (ornek promptlar)
- .agents/skills/internet-agent-repo-explainer/references/step-map.md
- .agents/skills/internet-agent-repo-explainer/references/qa-canon.md
