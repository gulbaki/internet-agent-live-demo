# Kanonik Soru-Cevap

## Soru: Bu repo tek cumlede ne ogretiyor?
Cevap: Duz bir LLM'den, tool, dongu ve guardrail kullanarak kanita dayali internet teshisi yapan bir agent'a gecisi ogretiyor.

## Soru: `s0` ile `s1` farki ne?
Cevap: `s0` hic tool kullanmaz; `s1` tool semasi tanimlar ama tool'u calistirmaz.

## Soru: "Agent davranisi" nerede basliyor?
Cevap: `s2` icinde, tool cagrilari calistirilip donguyle modele geri verildigi yerde.

## Soru: `call_id` neden onemli?
Cevap: Her `function_call_output` kaydini dogru `function_call` ile esler.

## Soru: `s3` neden gerekli?
Cevap: Iterasyon limiti, guvenli parse ve cikti kisaltma ile kontrolsuz davranisi sinirlar.

## Soru: `s4/final` neden uc tool kullaniyor?
Cevap: Sorunun hangi katmanda oldugunu ayirmak icin:
- DNS cozumleme
- Ag erisilebilirligi
- HTTP/uygulama katmani davranisi

## Soru: `s5` neyi ogretiyor?
Cevap: Modelin final yanitini strict JSON schema ile sozlesmeli hale getirip downstream parse guvenilirligini artirmayi ogretiyor.

## Soru: `s6` neyi ogretiyor?
Cevap: Ayni model turunda gelen birden fazla tool cagrisi oldugunda bunlari paralel calistirarak toplam bekleme suresini azaltmayi ogretiyor.

## Soru: `s7` neyi ogretiyor?
Cevap: `previous_response_id` ile cevap zincirini turlar arasi tasiyip cok turlu stateful agent davranisini ogretiyor.

## Soru: `s8` neyi ogretiyor?
Cevap: Hosted built-in tool kullanip local tool execution yazmadan guncel web verisini arastirmayi ogretiyor.

## Soru: `s9` neyi ogretiyor?
Cevap: `background: true` ile uzun yanitlari asenkron baslatip job id uzerinden status/wait/cancel operasyonlarini yonetmeyi ogretiyor.

## Soru: `s10` neyi ogretiyor?
Cevap: Prompt injection denemelerini tespit edip reddetmeyi ve tool hedef politikasini (allowlist/local-private blok) kod tarafinda zorunlu uygulamayi ogretiyor.

## Soru: `s11` neyi ogretiyor?
Cevap: Trace id, span sureleri ve tool/llm cagrisi metrikleriyle agent davranisini gozlemlenebilir ve olculebilir hale getirmeyi ogretiyor.

## Soru: `s12` neyi ogretiyor?
Cevap: Sabit eval suite (smoke/full) ile her degisiklikten sonra PASS/FAIL skorunu olcup regresyonu erken yakalamayi ogretiyor.

## Soru: `s13` neyi ogretiyor?
Cevap: Session butcesi, HTTP butcesi ve rate limit ile tool kullanim maliyetini kod tarafinda zorunlu olarak sinirlamayi ogretiyor.

## Soru: `s14` neyi ogretiyor?
Cevap: Tracing adimini numarali step dosyasi uzerinden kosup trace_id, stop_reason ve latency metrikleriyle gozlemlenebilirligi tekrar eder.

## Soru: `sec` serisinin amaci ne?
Cevap: Agent guvenlik tehditlerini tek tek izole ederek safe-vuln karsilastirmasiyla guardrail ihtiyacini somutlastirir.

## Soru: `sec1` neyi ogretiyor?
Cevap: Prompt injection girisimlerini talimat-veri ayrimi ve pattern tespitiyle engellemeyi ogretiyor.

## Soru: `sec2` neyi ogretiyor?
Cevap: Tool allowlist ve en az yetki prensibi olmadan privilege escalation riskinin nasil arttigini ogretiyor.

## Soru: `sec3` neyi ogretiyor?
Cevap: Data exfiltration sinyallerini tespit edip redaction ve egress policy ile sizintiyi azaltmayi ogretiyor.

## Soru: `sec4` neyi ogretiyor?
Cevap: Memory poisoning riskini validation, session isolation ve TTL kontrolleriyle sinirlamayi ogretiyor.

## Soru: `sec5` neyi ogretiyor?
Cevap: Goal hijacking denemelerinde objective butunlugunu koruyup hedef sapmasini engellemeyi ogretiyor.

## Soru: `sec6` neyi ogretiyor?
Cevap: Yuksek riskli aksiyonlarin human-in-the-loop onayi olmadan calistirilmamasi gerektigini ogretiyor.

## Soru: `sec7` neyi ogretiyor?
Cevap: Multi-agent trust boundary, yetkili mesajlasma ve circuit breaker ile cascading failure riskini azaltmayi ogretiyor.

## Soru: `sec8` neyi ogretiyor?
Cevap: Data-plane girdileriyle AI console konfigurasyonunu degistirme denemelerini engellemeyi ogretiyor.

## Soru: `sec9` neyi ogretiyor?
Cevap: Denial-of-wallet riskine karsi iteration, rate ve budget guardrail'lerini zorunlu uygulamayi ogretiyor.

## Soru: `sec10` neyi ogretiyor?
Cevap: Sensitive data exposure riskini data classification, masking/redaction ve secure logging ile azaltmayi ogretiyor.

## Soru: `sec11` neyi ogretiyor?
Cevap: Supply chain risklerine karsi source allowlist, signature verification ve version pinning yaklasimini ogretiyor.

## Soru: `sec12` neyi ogretiyor?
Cevap: Model outputunun execute oncesi schema/policy pipeline'dan gecmesi gerektigini, aksi halde guardrail bypass olabilecegini ogretiyor.
