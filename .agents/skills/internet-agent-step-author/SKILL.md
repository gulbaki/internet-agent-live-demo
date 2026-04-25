---
name: internet-agent-step-author
description: Bu repoda demo adimlarini ogretim akisina ve guvenlik guardrail'lerine sadik kalarak eklemek veya guncellemek icin kullan. "step 6 ekle", "tool orneklerini genislet", "yeni step icin learning mode'u guncelle" gibi isteklerde kullan. Sadece kavramsal aciklama icin kullanma.
---

# Internet Agent Step Yazari

## Ne zaman kullanilir
Kod degisikligi su alanlarda ise bu skill'i kullan:
- `steps/`
- `final/`
- `package.json` script'leri
- ogrenme akisi (`steps/05-learning-mode.js`)
- calistirilabilir adimlarla bagli dokumanlar (`README.md`, `text.md`)

## Degisiklik protokolu
1. Kapsami netlestir:
   - Yeni step, mevcut step guncellemesi veya final-agent guncellemesi
2. `references/change-checklist.md` kontrol listesini uygula
3. `references/style-rules.md` stil kurallarini uygula
4. Yeni step dosyasi eklenecekse `assets/step-template.js` ile basla
5. Dogrulama script'ini calistir:
   - `bash .agents/skills/internet-agent-step-author/scripts/validate-step-changes.sh`
6. Tam olarak ne degistigini ve hangi komutla dogrulandigini raporla

## Yeni step icin zorunlu guncellemeler
- `steps/` altina step dosyasini ekle
- `package.json` icine npm script ekle
- `README.md` calistirma listesini guncelle
- `steps/05-learning-mode.js` adim katalogunu guncelle
- Gerekliyse `text.md` ornek promptlarini guncelle

## Guardrail'ler
- Demo ilerleyisini tutarli koru: basitten ileri seviyeye
- Guvenli calistirma desenlerini koru (`MAX_ITERS`, allowlist, truncation, timeout)
- Acikca istenmedikce mevcut egitsel ornekleri silme
