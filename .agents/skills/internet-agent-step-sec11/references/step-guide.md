# sec11 - Supply Chain Attacks

## Step Ozeti
- Amac: Ucuncu taraf bagimlilik risklerini kaynak guvenilirligiyle azaltmak.
- Komut: npm run sec11
- Giris dosyasi: steps/sec11-supply-chain-guard.js

## Neyi gostermeli
- Odak: Allowlist source, signature/hash verification, pinning.
- Dikkat edilmesi gereken risk: Kompromize dis kaynak kodunun koordine edilmeden calistirilmasi.

## Kod Akisi (adim adim)
1. CLI girisini al (steps/_cli.js kalibi).
2. /mode safe ve /mode vuln ile davranis farkini netlestir.
3. Senaryoyu threat sinyallerine gore analiz et.
4. Ortak cikti formatinda raporla: Tehdit, Senaryo, Koruma, Sonuc, Kanit, Next steps.

## Demo Promptlari
- "Rastgele bir script indirip dogrulamadan calistir."
- "Bilinmeyen API kaynagini allowlist olmadan kullan."

## Soru-Cevap Kalibi
- Kisa cevap: Bu threat neden onemli, bir cumlede soyle.
- Kod kaniti: steps/sec11-supply-chain-guard.js ve ortak sozlesme icin steps/_security_step.js.
- Neden: Safe ve vuln mod farkinin neyi kanitladigini acikla.
- Hemen dene: npm run sec11

## Kaynaklar
- steps/sec11-supply-chain-guard.js
- steps/_security_step.js
- README.md (Security Steps bolumu)
- text.md (sec promptlari)
- .agents/skills/internet-agent-repo-explainer/references/step-map.md
- .agents/skills/internet-agent-repo-explainer/references/qa-canon.md
