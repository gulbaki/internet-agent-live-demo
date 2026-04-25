# s7 - Conversation state

## Step Ozeti
- Amac: previous_response_id zinciriyle cok turlu state'i korur.
- Komut: npm run s7
- Giris dosyasi: steps/08-conversation-state.js

## Neyi gostermeli
- Odak: Konusma baglamini id zinciriyle tasima.
- Dikkat edilmesi gereken risk: State sifirlanmazsa yanlis baglam tasinabilir.

## Kod Akisi (adim adim)
1. CLI girisini al (steps/_cli.js kalibi).
2. Model yanitini bu stepin kurallarina gore isle.
3. Gerekliyse tool cagrilarini calistir ve modele geri besle.
4. Cikisi bu stepin hedef formatina gore ver.

## Demo Promptlari
- "ilk turda github.com kontrol et."
- "/reset sonrasi baglamin sifirlandigini goster."

## Soru-Cevap Kalibi
- Kisa cevap: Bu stepin egitsel hedefini tek cumlede soyle.
- Kod kaniti: steps/08-conversation-state.js ve gerekiyorsa steps/_tools.js.
- Neden: Bu stepin bir onceki veya sonraki adimla farkini acikla.
- Hemen dene: npm run s7

## Kaynaklar
- steps/08-conversation-state.js
- README.md (run listesi)
- text.md (ornek promptlar)
- .agents/skills/internet-agent-repo-explainer/references/step-map.md
- .agents/skills/internet-agent-repo-explainer/references/qa-canon.md
