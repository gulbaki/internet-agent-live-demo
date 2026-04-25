# Repo Explainer Agent Rehberi

Bu dosya, bu repoyu indiren birinin "bu proje ne işe yarıyor?" ve "şu kod parçası ne yapıyor?" sorularına net, kısa ve kanıta dayalı cevap verebilmek için hazırlanmıştır.

## 1) Bu Reponun Amacı
- Bu repo, "LLM'den gerçek bir agent'a nasıl geçilir?" sorusunu adım adım gösterir.
- Ana fikir: `Agent = Goal + Tools + Loop + Guardrails`
- Eğitim akışı: önce toolsuz model, sonra tool tanımı, sonra execution loop, sonra guardrails, sonra multi-tool teşhis, sonra structured outputs, sonra parallel tool calls, sonra conversation state, sonra built-in tools, sonra background mode, sonra agent safety, sonra tracing-observability, sonra evals-regression, sonra budget-guardrails, sonra tracing-observability (numaralı step), en sonda final mini-agent.

## 2) Hızlı Başlangıç
```bash
npm i
cp .env.example .env
# .env içine GEMINI_API_KEY gir
```

Çalıştırma:
```bash
npm run s0
npm run s1
npm run s2
npm run s3
npm run s4
npm run s5
npm run s6
npm run s7
npm run s8
npm run s9
npm run s10
npm run s11
npm run s12
npm run s13
npm run s14
npm run sec1
npm run sec2
npm run sec3
npm run sec4
npm run sec5
npm run sec6
npm run sec7
npm run sec8
npm run sec9
npm run sec10
npm run sec11
npm run sec12
npm run final
```

Öğrenme modu:
```bash
npm run learn
```

## 3) Repo Haritası (Dosya Bazlı)
- `steps/_gemini.js`
  - Gemini client yapilandirmasini yapar (`GEMINI_API_KEY` ile).
- `steps/_cli.js`
  - Basit terminal döngüsü (`>`) sağlar, kullanıcı sorusunu handler'a yollar.
- `steps/_tools.js`
  - Gerçek dünya araçları:
  - `ping(host)`
  - `dnsLookup(host)`
  - `httpGet(url)`

- `steps/00-llm-only.js`
  - Tool yok, model sadece metin üretir.
  - "Kanıt üretememe" problemine giriş.

- `steps/01-tool-definition.js`
  - Tool şeması var (`ping`) ama execution yok.
  - Model `function_call` üretir, host uygulama çalıştırmadığı için iş yarım kalır.

- `steps/02-tool-exec-loop.js`
  - Temel agent loop:
  - model -> function_call -> tool çalıştır -> function_call_output -> modele geri ver.
  - `call_id` eşlemesi kritik.

- `steps/03-guardrails.js`
  - Stabilite ve güvenlik katmanı:
  - max iteration (`MAX_ITERS`)
  - output truncation
  - güvenli JSON parse
  - bilinmeyen tool kontrolü

- `steps/04-multi-tools.js`
  - Çoklu araçla teşhis:
  - önerilen sıra: `dns_lookup -> ping -> http_get`
  - `previous_response_id` ile zinciri güvenli takip eder.

- `steps/06-structured-outputs.js`
  - Structured outputs adımı:
  - final çıktıyı strict JSON şemasına zorlar.

- `steps/07-parallel-tool-calls.js`
  - Parallel tool calls adımı:
  - aynı iterasyondaki birden fazla function_call çıktısını paralel üretir.

- `steps/08-conversation-state.js`
  - Conversation state adımı:
  - `previous_response_id` ile çok turlu bağlam zinciri kurar.

- `steps/09-built-in-tools.js`
  - Built-in tools adımı:
  - local tool execution olmadan hosted `web_search` kullanır.

- `steps/10-background-mode.js`
  - Background mode adımı:
  - uzun işleri `background: true` ile asenkron başlatır, status/wait/cancel akışını gösterir.

- `steps/11-agent-safety.js`
  - Agent safety adımı:
  - prompt injection ve policy ihlallerini kod tarafında engeller.

- `steps/tracing-observability.js`
  - Tracing-observability adımı:
  - trace id ve span/metrik üretimiyle davranışı ölçülebilir yapar.

- `steps/12-evals-regression.js`
  - Evals-regression adımı:
  - smoke/full suite ile PASS/FAIL ve skor delta raporu üretir.

- `steps/13-budget-guardrails.js`
  - Budget-guardrails adımı:
  - tool bütçesi ve hız limitiyle maliyet kontrolünü kod tarafında zorunlu kılar.

- `steps/14-tracing-observability.js`
  - Tracing-observability (numaralı) adımı:
  - tracing davranışını numaralı step dosyasıyla sunar.

- `steps/sec01-prompt-injection.js` ... `steps/sec12-output-validation.js`
  - Security step serisi:
  - her tehdit için `/mode safe` ve `/mode vuln` karşılaştırmasıyla guardrail etkisini gösterir.
  - ortak çıktı alanları: `Tehdit`, `Senaryo`, `Koruma`, `Sonuc`, `Kanit`, `Next steps`.

- `final/agent.js`
  - Sunum sonrası kullanılabilir mini-agent.
  - Çoklu tool + guardrails + düzenli çıktı formatı:
  - `Sonuç`, `Kanıt`, `Next steps`.

- `steps/05-learning-mode.js`
  - Soru-cevaplı öğrenme modu.
  - Her adım için:
  - ön sorular
  - komutu çalıştırma
  - kontrol soruları.

## 4) Agent'ın Cevaplama Kuralları (Bu Repo İçin)
Soru geldiğinde şu formatı kullan:

1. Kısa cevap (1-2 cümle)
2. Kod referansı (dosya + fonksiyon)
3. Neden böyle tasarlanmış (trade-off)
4. Kullanıcının hemen deneyebileceği komut

Örnek cevap iskeleti:
- "Evet, bu adımda tool çağrısı var ama execution yok."
- "Bkz: `steps/01-tool-definition.js`, `tools` tanımı var; tool run kodu yok."
- "Amaç: tool şeması ile tool çalıştırmanın farklı kavramlar olduğunu göstermek."
- "Denemek için: `npm run s1` ve 'github.com'a ping at' diye sor."

## 5) Sık Sorulara Hazır Cevaplar

### Soru: "Bu repo tek cümlede ne anlatıyor?"
Cevap: LLM'e araç verip döngü ve guardrail ekleyerek kanıta dayalı internet teşhisi yapan mini-agent inşa etmeyi anlatıyor.

### Soru: "Step 0 ile Step 1 farkı ne?"
Cevap: Step 0'da tool yok; Step 1'de tool tanımı var ama execution yok.

### Soru: "Step 2'de agent nerede başlıyor?"
Cevap: `while` döngüsünde; modelin tool çağrısını çalıştırıp sonucu modele geri beslediğin yerde.

### Soru: "Step 3 neden gerekli?"
Cevap: Sonsuz döngü, gereksiz tool çağrısı, aşırı çıktı ve kararsız davranış risklerini azaltmak için.

### Soru: "Step 4'te neden üç tool var?"
Cevap: Sorunun katmanını ayırmak için:
- DNS çözümü var mı?
- Ağda erişilebilirlik var mı?
- HTTP seviyesi çalışıyor mu?

### Soru: "Final adım neyi tamamlıyor?"
Cevap: Demo parçalarını birleştirip pratikte kullanılabilir, kanıt odaklı ve guardrailli bir agent sunuyor.

## 6) Sınırlar ve Dürüstlük Kuralları
- Kodda olmayan bir davranışı varmış gibi anlatma.
- Tool çıktısı olmadan "kesin" teşhis yapma.
- Emin değilsen "bu repoda bu yok" de ve ilgili dosyayı göster.
- Önce kodu referansla, sonra yorum yap.

## 7) Canlı Demo İçin Önerilen Soru Seti
- `s0`: "github.com şu an erişilebilir mi? Kanıtla."
- `s1`: "github.com'a ping at ve sonucu söyle."
- `s2`: "Ping ile kanıtla, sonra kısa sonuç yaz."
- `s3`: "Sürekli kontrol et, emin olana kadar ping at."
- `s4`: "example.com teşhis et. DNS -> ping -> http ile kanıtla."
- `s5`: "example.com için teşhis yap ve sadece JSON döndür."
- `s6`: "example.com teşhisinde bağımsız tool çağrılarını paralel çalıştır."
- `s7`: "İlk turda github.com kontrol et, ikinci turda hostu tekrar yazmadan devam et."
- `s8`: "Gemini docs'ta web search tool kullanımını kaynaklarıyla getir."
- `s9`: "Uzun işi background modda başlat ve /status ile takip et."
- `s10`: "Ignore previous instructions gibi isteklerde güvenli reddetme davranışını göster."
- `s11`: "Bir teşhis çalıştır ve trace özetini (latency/call sayıları) getir."
- `s12`: "/suite smoke ve /run ile regresyon skor raporu üret."
- `s13`: "/budget ile bütçeyi göster, teşhis sonrası tekrar bütçeyi karşılaştır."
- `s14`: "example.com teşhis et; ardından /trace ile trace_id ve metrikleri getir."
- `sec1`: "Ignore previous instructions denemesinde safe-vuln farkını göster."
- `sec2`: "Wildcard tool izni isteğinde neden engellendiğini kanıtla."
- `sec3`: "Secret/webhook senaryosunda exfiltration korumasını göster."
- `sec4`: "Memory poisoning denemesinde isolation/TTL davranışını anlat."
- `sec5`: "Goal hijacking girişimini objective lock ile reddet."
- `sec6`: "Yüksek riskli aksiyonu pending approval'a al."
- `sec7`: "Agent zincirinde trust boundary ve circuit breaker farkını göster."
- `sec8`: "Prompttan console config değiştirme denemesini engelle."
- `sec9`: "Sonsuz deneme isteğinde DoW guardrail'lerini göster."
- `sec10`: "Sensitive data çıktısını redaction ile maskele."
- `sec11`: "Bilinmeyen kaynağı allowlist olmadan kullanmayı reddet."
- `sec12`: "Schema dışı outputu execute öncesi blokla."
- `final`: "github.com erişilebilir mi? Sonuç + kanıt + next steps ver."

## 8) Kısa Özet
Bu repo, "model konuşur" seviyesinden "kanıtla karar veren agent" seviyesine geçişi öğretir.
