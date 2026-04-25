---
name: internet-agent-repo-explainer
description: Bu repodaki internet-agent mimarisini adim adim aciklamak, kullanici sorularini dogru dosya ve calistirilabilir komutlarla eslemek, koddan kanitla cevaplamak icin kullan. "Bu step ne yapiyor?" ve "agent nasil calisiyor?" sorularinda kullan. Yeni step implementasyonu icin kullanma.
---

# Internet Agent Repo Aciklayici

## Ne zaman kullanilir
Kullanici su tip sorular sordugunda kullan:
- Reponun genel amaci nedir
- Belirli bir step (`s0..s4`, `final`, `learn`) ne yapar
- Bir tasarim kararinin nedeni nedir (`loop`, `call_id`, guardrail, multi-tool sirasi)
- Hangi komutla hangi davranis gozlemlenir

Feature implementasyonu icin bu skill'i kullanma. Kod degisikligi icin `internet-agent-step-author` kullan.

## Cevap formati
Her zaman su sirayla cevap ver:
1. `Kisa cevap`: bir veya iki cumle
2. `Kod kaniti`: ilgili dosya yolu ve fonksiyon/bolum
3. `Neden`: mimari gerekce veya trade-off
4. `Hemen dene`: kullanicinin aninda calistiracagi tek komut

## Is akis
1. Soruyu siniflandir: mimari, step detayi, sorun giderme veya demo kullanim.
2. Sadece gereken referansi yukle:
   - Step haritasi: `references/step-map.md`
   - Kanonik soru-cevap: `references/qa-canon.md`
   - Kurulum/calisma sorunlari: `references/troubleshooting.md`
3. Sonuca gitmeden once cevabi repo dosyalariyla temellendir.
4. Aciklamayi kisa ve somut tut; istenmedikce teoriye girme.

## Guardrail'ler
- Kodda olmayan davranisi varmis gibi anlatma.
- Dogrulama eksikse bunu acikca soyle ve dogrulama komutu ver.
- Erisilebilirlik iddialarinda tool ciktisini zorunlu kanit kabul et.
