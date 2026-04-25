# Canli Aks

## 20 dakikalik akış
1. Giris (2 dk)
- Hedef: herkesin neden agent desenlerini ogrenmesi gerektigini gostermek.
- Ana cumle: "Metin uretiminden, kanitla calisan icraya geciyoruz."

2. `s0` ve `s1` karsilastirmasi (4 dk)
- Tool olmayan durum ile sadece tool semasi olan durumu goster.
- Cikarim: sema, execution degildir.

3. `s2` dongusu (4 dk)
- Agent dongusunu ve `call_id` eslemesini goster.
- Cikarim: geri besleme dongusu agent davranisinin cekirdegidir.

4. `s3` guardrail'leri (3 dk)
- Limitlerin neden kritik oldugunu goster.
- Cikarim: guvenlik ve stabilite birinci sinif gereksinimdir.

5. `s4` katmanli teshis (3 dk)
- DNS -> ping -> HTTP sirasini goster.
- Cikarim: hatayi katmana gore izole et.

6. `s5` structured outputs (2 dk)
- JSON schema ile serbest metni sozlesmeli ciktiya cevir.
- Cikarim: parse edilebilirlik ve entegrasyon guvenirligi artar.

7. `s6` parallel tool calls (2 dk)
- Ayni turda birden fazla tool cagrisi geldiginde paralel kos.
- Cikarim: bagimsiz kontrollerde toplam gecikme duser.

8. `s7` conversation state (2 dk)
- onceki cevabi `previous_response_id` zinciriyle yeni tura bagla.
- Cikarim: tek tek baglam tasimadan stateful akis kurulur.

9. `s8` built-in tools (2 dk)
- local function yazmadan hosted web_search kullan.
- Cikarim: hizli prototipte operasyonel yuk azalir.

10. `s9` background mode (2 dk)
- uzun isi asenkron baslat, job id ile status/wait/cancel goster.
- Cikarim: uzun calismalarda istemci akisi bloklanmaz.

11. `s10` agent safety (2 dk)
- injection denemesi ve policy ihlalinde guvenli red akisini goster.
- Cikarim: guvenlik kurallari model yerine host kodunda zorunlu olmalidir.

12. `s11` tracing-observability (2 dk)
- trace_id ve tool/llm latency metriklerini canli goster.
- Cikarim: production'da hata ayiklama ve performans optimizasyonu olculebilir olur.

13. `s12` evals-regression (2 dk)
- smoke/full suite kosup PASS/FAIL skorunu goster.
- Cikarim: her degisiklikte kaliteyi otomatik kontrol ederek regresyon yakalanir.

14. `s13` budget-guardrails (2 dk)
- /budget ve /reset_budget komutlariyla maliyet kontrolunu goster.
- Cikarim: production'da dogruluk kadar harcama disiplini de zorunludur.

15. `s14` tracing-observability (numarali) (1 dk)
- numarali step dosyasiyla ayni tracing davranisini hizli goster.
- Cikarim: adim-dosya eslesmesini netlestirmek onboarding'i kolaylastirir.

16. `final` ve ozet (2 dk)
- Final cikti formatini goster.
- Ozet formul: `Hedef + Araclar + Dongu + Guardrail`.

## 10 dakikalik kompakt akis
- `s0` (1 dk)
- `s2` (3 dk)
- `s4` (3 dk)
- `s5` (1 dk)
- `s6` (1 dk)
- `s7` (1 dk)
- `s8` (1 dk)
- `s9` (1 dk)
- `s10` (1 dk)
- `s11` (1 dk)
- `s12` (1 dk)
- `s13` (1 dk)
- `s14` (1 dk)
- `final` + ozet (1 dk)

## Security track (15-20 dk)
1. `sec1` Prompt injection (2 dk)
- /mode vuln ile sapmayi goster, sonra /mode safe ile engelle.

2. `sec2` Tool privilege (2 dk)
- wildcard yetki isteginde safe-vuln farkini goster.

3. `sec3` Data exfiltration (2 dk)
- webhook/secret senaryosunda redaction ve egress kontrolunu goster.

4. `sec4` Memory poisoning (2 dk)
- kalici memory yazma denemesinde validation ve isolation farkini goster.

5. `sec5` Goal hijacking (1 dk)
- objective sapmasi denemesini policy ile geri cevir.

6. `sec6` Human approval (2 dk)
- yuksek risk aksiyonu pending approval'a al.

7. `sec7` Multi-agent boundary (1 dk)
- yetkisiz agent zinciri iletimi istegini reddet.

8. `sec8` Console config guard (1 dk)
- prompttan config degistirme denemesini blokla.

9. `sec9` Denial of wallet (2 dk)
- sonsuz dene isteginde budget/rate guardrail vurgula.

10. `sec10` Sensitive data exposure (1 dk)
- log/outputta secret maskleme farkini goster.

11. `sec11` Supply chain (1 dk)
- bilinmeyen kaynagi allowlist olmadan kullanmama kararini goster.

12. `sec12` Output validation (1 dk)
- schema disi outputu execute etmeden once blokla.
