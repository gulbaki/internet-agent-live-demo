# s6 - Parallel tool calls

## Step Ozeti
- Amac: Ayni iterasyondaki bagimsiz tool cagrilarini paralel calistirir.
- Komut: npm run s6
- Giris dosyasi: steps/07-parallel-tool-calls.js

## Neyi gostermeli
- Odak: Promise tabanli esit-zamanli execution.
- Dikkat edilmesi gereken risk: Sirali calisma gereksiz gecikme uretir.

## Kod Akisi (adim adim)
1. CLI girisini al (steps/_cli.js kalibi).
2. Model yanitini bu stepin kurallarina gore isle.
3. Gerekliyse tool cagrilarini calistir ve modele geri besle.
4. Cikisi bu stepin hedef formatina gore ver.

## Demo Promptlari
- "Mumkunse DNS ve HTTP kontrollerini paralel yap."
- "Bir turda birden fazla tool cagirabiliyorsan cagir."

## Soru-Cevap Kalibi
- Kisa cevap: Bu stepin egitsel hedefini tek cumlede soyle.
- Kod kaniti: steps/07-parallel-tool-calls.js ve gerekiyorsa steps/_tools.js.
- Neden: Bu stepin bir onceki veya sonraki adimla farkini acikla.
- Hemen dene: npm run s6

## Kaynaklar
- steps/07-parallel-tool-calls.js
- README.md (run listesi)
- text.md (ornek promptlar)
- .agents/skills/internet-agent-repo-explainer/references/step-map.md
- .agents/skills/internet-agent-repo-explainer/references/qa-canon.md
