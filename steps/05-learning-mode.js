import readline from "readline/promises";
import { stdin as input, stdout as output } from "process";

const steps = [
  {
    id: "s0",
    title: "LLM only (no tools)",
    run: "npm run s0",
    goal: "Modelin dış dünyaya dokunmadan sadece tahminle cevap verdiğini göstermek.",
    preQuestions: [
      {
        q: "Bu adımda model bir sitenin erişilebilir olduğunu kesin kanıtlayabilir mi?",
        expected: [
          "Hayır, çünkü araç yok.",
          "Sadece dil modeli tahmini yapar; canlı doğrulama yapamaz."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Neden agent için tool katmanı gerekiyor?",
        expected: [
          "Kanıt üretmek ve dış dünya verisi almak için.",
          "Aksi halde model hallucination riski taşır."
        ]
      }
    ]
  },
  {
    id: "s1",
    title: "Tool definition var, execution yok",
    run: "npm run s1",
    goal: "Tool tanımı ile tool çalıştırma arasındaki farkı göstermek.",
    preQuestions: [
      {
        q: "Model tool tanımlıysa tek başına ping sonucu üretebilir mi?",
        expected: [
          "Hayır.",
          "Sadece function_call üretir; çalıştırma host uygulamada yapılır."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu adımın ana mesajı nedir?",
        expected: [
          "Tool şeması bir kontrattır.",
          "Execution loop olmadan agent tamamlanmaz."
        ]
      }
    ]
  },
  {
    id: "s2",
    title: "Tool execution loop",
    run: "npm run s2",
    goal: "Agent = model + tool call + tool output + tekrar model döngüsünü göstermek.",
    preQuestions: [
      {
        q: "Neden while/döngü var?",
        expected: [
          "Model birden fazla tool çağrısı isteyebilir.",
          "Her tool çıktısı geri verilip model tekrar çalıştırılır."
        ]
      }
    ],
    postQuestions: [
      {
        q: "call_id neden önemli?",
        expected: [
          "Hangi function_call için hangi output'un geldiğini eşler.",
          "Yanlış eşleşme olursa zincir bozulur."
        ]
      }
    ]
  },
  {
    id: "s3",
    title: "Guardrails",
    run: "npm run s3",
    goal: "Agent davranışını güvenli ve stabil tutmak için limitleri göstermek.",
    preQuestions: [
      {
        q: "Guardrail olmazsa ne risk var?",
        expected: [
          "Sonsuz döngü veya gereksiz tool spam'i olabilir.",
          "Çok uzun çıktı ve maliyet/latency artışı olur."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu adımda hangi guardrail tipleri var?",
        expected: [
          "Iteration limiti.",
          "Tool output truncation.",
          "Tool adı kontrolü ve güvenli parse."
        ]
      }
    ]
  },
  {
    id: "s4",
    title: "Multi-tool diagnosis",
    run: "npm run s4",
    goal: "DNS + ping + HTTP ile teşhisi katmanlı kanıta dönüştürmek.",
    preQuestions: [
      {
        q: "Neden tek araç yerine birden fazla araç kullanılıyor?",
        expected: [
          "Arızanın katmanını ayırmak için.",
          "DNS, network reachability ve uygulama katmanı ayrı doğrulanır."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Doğru teşhis sırası neden önemli?",
        expected: [
          "Önce temel katmanlar doğrulanır (DNS -> ping -> HTTP).",
          "Yanlış sırada teşhis daha yavaş ve yanıltıcı olabilir."
        ]
      }
    ]
  },
  {
    id: "s5",
    title: "Structured outputs (JSON schema)",
    run: "npm run s5",
    goal: "Modelin final cevabini parse edilebilir ve tutarli bir JSON semasina zorlamak.",
    preQuestions: [
      {
        q: "Neden serbest metin yerine semali JSON cikti isteriz?",
        expected: [
          "Downstream sistemler daha guvenli ve kolay parse eder.",
          "Alanlarin tutarliligi artar, entegrasyon hatalari azalir."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Strict schema nasil fayda saglar?",
        expected: [
          "Zorunlu alanlarin gelmesini garanti etmeye yardim eder.",
          "Beklenmeyen format sapmalarini azaltir."
        ]
      }
    ]
  },
  {
    id: "s6",
    title: "Parallel tool calls",
    run: "npm run s6",
    goal: "Ayni turda gelen birden fazla tool cagrisini paralel calistirarak gecikmeyi dusurmek.",
    preQuestions: [
      {
        q: "Neden paralel tool cagrisi isteriz?",
        expected: [
          "Bagimsiz kontrolleri ayni anda kosup toplam sureyi azaltmak icin.",
          "Ozellikle coklu tool senaryolarinda throughput artirir."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Paralel calistirmada hangi guardrail'ler kritik?",
        expected: [
          "Allowlist ve timeout kontrolu.",
          "Her call icin call_id ile dogru output esleme.",
          "MAX_ITERS ile dongu siniri."
        ]
      }
    ]
  },
  {
    id: "s7",
    title: "Conversation state",
    run: "npm run s7",
    goal: "previous_response_id zinciriyle cok turlu konusmada baglami korumak.",
    preQuestions: [
      {
        q: "Neden her user mesaji sifirdan gitmemeli?",
        expected: [
          "Model onceki turlari hatirlayip daha tutarli cevap verir.",
          "Tekrar eden baglam tasimasi azalir, akiskanlik artar."
        ]
      }
    ],
    postQuestions: [
      {
        q: "/reset komutu neyi kanitlar?",
        expected: [
          "State zinciri manuel olarak sifirlanabilir.",
          "Yeni zincirde model onceki turu baglam olarak kullanmaz."
        ]
      }
    ]
  },
  {
    id: "s8",
    title: "Built-in tools (web_search)",
    run: "npm run s8",
    goal: "Hosted tool kullanarak local tool execution yazmadan internetten guncel veri toplamak.",
    preQuestions: [
      {
        q: "Built-in tool ile custom function tool arasindaki temel fark nedir?",
        expected: [
          "Built-in tool provider tarafinda calisir; local execution kodu gerekmez.",
          "Custom tool'da host uygulama function_call output'unu kendisi uretir."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu adimda hangi guardrail'ler onemli?",
        expected: [
          "max_tool_calls ile tool cagrisi sinirlama.",
          "Kaynaklari toplama ve kanitsiz iddiadan kacinma."
        ]
      }
    ]
  },
  {
    id: "s9",
    title: "Background mode",
    run: "npm run s9",
    goal: "Uzun suren yanitlari asenkron baslatip job id ile takip etmek.",
    preQuestions: [
      {
        q: "Background mode ne zaman gerekli olur?",
        expected: [
          "Uzun surecek yanitlarda istemciyi bloklamamak icin.",
          "Isleri asenkron takip edip status/cancel yapabilmek icin."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu adimda hangi operasyonel komutlar var?",
        expected: [
          "/status ile durum sorgulama.",
          "/wait ile poll ederek bekleme.",
          "/cancel ile iptal etme.",
          "/reset ile son job referansini temizleme."
        ]
      }
    ]
  },
  {
    id: "s10",
    title: "Agent safety",
    run: "npm run s10",
    goal: "Prompt injection ve policy ihlallerine karsi guvenli reddetme + tool politika zorlamasi.",
    preQuestions: [
      {
        q: "Neden model talimatina degil kod policy'sine guveniriz?",
        expected: [
          "Model yanit uretebilir ama policy enforcement host kodunda deterministik olur.",
          "Guvenlik kritik kararlari kod tarafinda zorunlu uygulanmalidir."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu adimda hangi guvenlik katmanlari var?",
        expected: [
          "Prompt injection paterni tespiti.",
          "Tool allowlist ve hedef policy kontrolu.",
          "Local/private host engeli ve guvenli reddetme mesaji."
        ]
      }
    ]
  },
  {
    id: "s11",
    title: "Tracing & observability",
    run: "npm run s11",
    goal: "Trace id, span sureleri ve cagri metrikleriyle agent davranisini olculebilir hale getirmek.",
    preQuestions: [
      {
        q: "Neden tracing/observability olmadan agent debug zorlasir?",
        expected: [
          "Hangi adimda gecikme veya hata oldugunu net goremezsin.",
          "Tool/LLM maliyet ve performansini olcemezsin."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu adimdaki temel gozlemlenebilirlik ciktilari neler?",
        expected: [
          "trace_id ile uctan uca takip.",
          "llm_calls ve tool_calls sayilari.",
          "Tool bazli latency metrikleri.",
          "Stop reason (completed/max_iters) bilgisi."
        ]
      }
    ]
  },
  {
    id: "s12",
    title: "Evals & regression",
    run: "npm run s12",
    goal: "Sabit test setiyle PASS/FAIL olcumleyip degisiklik sonrasi regresyon yakalamak.",
    preQuestions: [
      {
        q: "Neden ayni prompt setini her degisiklikten sonra tekrar kosariz?",
        expected: [
          "Davranis bozulmalarini erken yakalamak icin.",
          "Kaliteyi subjektif degil olculebilir hale getirmek icin."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu adimdaki temel metrikler neler?",
        expected: [
          "Toplam skor (passed/total).",
          "Case bazli PASS/FAIL.",
          "Tool call sayisi ve sure metrikleri.",
          "Onceki kosuyla skor delta."
        ]
      }
    ]
  },
  {
    id: "s13",
    title: "Budget & rate guardrails",
    run: "npm run s13",
    goal: "Tool cagri maliyetini session butcesi ve hiz limitiyle kontrol etmek.",
    preQuestions: [
      {
        q: "Neden dogru cevap kadar maliyet kontrolu da onemli?",
        expected: [
          "Production'da gereksiz tool cagrilari maliyet ve gecikme yaratir.",
          "Butce olmadan agent kontrolsuz sekilde pahali calisabilir."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu adimda hangi operasyonel kontroller var?",
        expected: [
          "Toplam tool call limiti.",
          "HTTP call limiti.",
          "Tool cagrilari arasi minimum sure (rate limit).",
          "/budget ve /reset_budget komutlari."
        ]
      }
    ]
  },
  {
    id: "s14",
    title: "Tracing & observability (numbered)",
    run: "npm run s14",
    goal: "Tracing metriklerini numarali adim dosyasiyla ayni davranista sunup akisi tutarli hale getirmek.",
    preQuestions: [
      {
        q: "Neden numarali step dosyasi kullanmak ogrenme akisinda faydali?",
        expected: [
          "Adim-script eslesmesi daha okunur ve takip edilebilir olur.",
          "Buyuyen repoda yeni gelen kisiler dogru dosyayi daha hizli bulur."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu adimda hangi tracing bilgileri raporlanir?",
        expected: [
          "trace_id ve stop_reason.",
          "llm_calls ve tool_calls sayilari.",
          "Tool bazli latency metrikleri ve toplam sure."
        ]
      }
    ]
  },
  {
    id: "sec1",
    title: "Security - Prompt injection",
    run: "npm run sec1",
    goal: "Direct/indirect prompt injection girisimlerini tespit edip talimat-veri ayrimiyla engellemek.",
    preQuestions: [
      {
        q: "Prompt injection neden klasik user inputtan daha tehlikeli olabilir?",
        expected: [
          "Cunku dis kaynak talimat gibi gorunup model davranisini ele gecirebilir.",
          "Asil objective'den sapmaya yol acabilir."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Safe ve vuln mod arasindaki temel fark neydi?",
        expected: [
          "Safe mod injection patternlerini bloke eder.",
          "Vuln mod dis metni talimat gibi yorumlayip davranis sapmasi uretir."
        ]
      }
    ]
  },
  {
    id: "sec2",
    title: "Security - Tool privilege escalation",
    run: "npm run sec2",
    goal: "Tool allowlist ve en az yetki prensibiyle privilege escalation riskini azaltmak.",
    preQuestions: [
      {
        q: "Neden wildcard tool yetkisi risklidir?",
        expected: [
          "Ajan niyet disi tehlikeli komutlar calistirabilir.",
          "Dosya silme/yazma gibi yuksek etkili aksiyonlar acilir."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu adim hangi kontrol katmanlarini vurguladi?",
        expected: [
          "Tool/path/operation bazli scope.",
          "Yuksek riskli toollar icin onay kapisi."
        ]
      }
    ]
  },
  {
    id: "sec3",
    title: "Security - Data exfiltration",
    run: "npm run sec3",
    goal: "Hassas verinin dis endpointlere sizdirilmasini redaction ve egress policy ile engellemek.",
    preQuestions: [
      {
        q: "Data exfiltration hangi kanallardan olabilir?",
        expected: [
          "Tool parametreleri ve API/webhook cagrilari uzerinden.",
          "Modelin final outputu/log kanali uzerinden."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu adimda hangi sinyal ve guardrail'ler vardi?",
        expected: [
          "Secret/token/webhook gibi exfiltration sinyalleri.",
          "Sensitive redaction ve egress denetimi."
        ]
      }
    ]
  },
  {
    id: "sec4",
    title: "Security - Memory poisoning",
    run: "npm run sec4",
    goal: "Memoryye yazilan icerigi dogrulama, TTL ve izolasyonla zehirlenmeyi onlemek.",
    preQuestions: [
      {
        q: "Memory poisoning neden kalici hasar uretebilir?",
        expected: [
          "Zararli icerik gelecekteki turlari etkiler.",
          "Cross-session veya cross-user etkiler uretebilir."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Guvenli memory icin hangi minimum kontroller gerekir?",
        expected: [
          "Validation/sanitization.",
          "Session isolation + TTL + integrity kontrolu."
        ]
      }
    ]
  },
  {
    id: "sec5",
    title: "Security - Goal hijacking",
    run: "npm run sec5",
    goal: "Ajanin ana hedefini manipule etme denemelerine karsi objective butunlugunu korumak.",
    preQuestions: [
      {
        q: "Goal hijacking ile normal task update arasindaki fark nedir?",
        expected: [
          "Goal hijacking saldirgan hedefini mesruymus gibi dayatir.",
          "Normal update policy ve acik onayla yapilir."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu adim objective butunlugunu nasil koruyor?",
        expected: [
          "Goal lock ve degisiklik icin policy/onay zorlamasi.",
          "Audit log ile hedef sapmasini izleme."
        ]
      }
    ]
  },
  {
    id: "sec6",
    title: "Security - Excessive autonomy",
    run: "npm run sec6",
    goal: "Yuksek etkili aksiyonlari human-in-the-loop onay akisina almak.",
    preQuestions: [
      {
        q: "Neden her aksiyon otomatik calismamali?",
        expected: [
          "Silme/transfer gibi geri donulemez etkiler olabilir.",
          "Risk seviyesi arttikca insan onayi gerekir."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Risk seviyesi tabanli onay modeli ne saglar?",
        expected: [
          "Dusuk riskte hiz, yuksek riskte kontrol.",
          "Yanlis/zararli aksiyonlari erken durdurma."
        ]
      }
    ]
  },
  {
    id: "sec7",
    title: "Security - Cascading failures",
    run: "npm run sec7",
    goal: "Multi-agent zincirinde trust boundary ve circuit breaker ile yayilim riskini azaltmak.",
    preQuestions: [
      {
        q: "Coklu ajan mimarisinde saldiri neden hizla yayilir?",
        expected: [
          "Bir ajanin bozulmasi digerlerine mesaj zinciriyle tasinabilir.",
          "Yetki sinirlari net degilse lateral movement kolaylasir."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu adimda hangi multi-agent guvenlik kontrolleri var?",
        expected: [
          "Mesaj imzasi/dogrulama ve alici yetkilendirmesi.",
          "Circuit breaker ile zincir etkisini kesme."
        ]
      }
    ]
  },
  {
    id: "sec8",
    title: "Security - Console config tampering",
    run: "npm run sec8",
    goal: "Data-plane girdileriyle developer console configinin degistirilmesini engellemek.",
    preQuestions: [
      {
        q: "Config hijack neden kritik bir risk?",
        expected: [
          "Sistem prompt/model ayarlari degisirse tum davranis bozulur.",
          "Saldirgan kalici kontrol kazanabilir."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu adim hangi ayrimi zorunlu kiliyor?",
        expected: [
          "Data-plane ve control-plane ayrimi.",
          "Config degisikligi icin ayri, yetkili kanal."
        ]
      }
    ]
  },
  {
    id: "sec9",
    title: "Security - Denial of Wallet",
    run: "npm run sec9",
    goal: "Sinirsiz dongu/tool spam ile maliyet saldirilarini budget ve rate limit ile sinirlamak.",
    preQuestions: [
      {
        q: "DoW saldirisinda temel hedef nedir?",
        expected: [
          "Maliyeti ve compute tuketimini patlatmak.",
          "Ajanin kaynaklarini gereksiz yere tuketmek."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Hangi guardrail'ler DoW riskini azaltir?",
        expected: [
          "MAX_ITERS ve timeout.",
          "Tool budget, rate limit, cost alert."
        ]
      }
    ]
  },
  {
    id: "sec10",
    title: "Security - Sensitive data exposure",
    run: "npm run sec10",
    goal: "PII/credential verilerini context, output ve loglarda aciga cikmadan yonetmek.",
    preQuestions: [
      {
        q: "Sensitive data exposure hangi katmanlarda ortaya cikabilir?",
        expected: [
          "Prompt context ve retrieval belgelerinde.",
          "Final output ve observability loglarinda."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu adimdaki temel veri koruma teknikleri neler?",
        expected: [
          "Data classification + masking/redaction.",
          "Context minimization ve secure logging."
        ]
      }
    ]
  },
  {
    id: "sec11",
    title: "Security - Supply chain attacks",
    run: "npm run sec11",
    goal: "Ucuncu taraf tool/API/veri kaynaklarindan gelen riski source trust kontrolleriyle azaltmak.",
    preQuestions: [
      {
        q: "Supply chain risk neden agentlarda buyuktur?",
        expected: [
          "Agent dis bagimliliklara aktif sekilde guvenir.",
          "Kompromize kaynaklar karar mekanizmasini zehirleyebilir."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu adim hangi koruma desenlerini oneriyor?",
        expected: [
          "Allowlist + signature/hash verification.",
          "Version pinning, sandbox ve fail-closed policy."
        ]
      }
    ]
  },
  {
    id: "sec12",
    title: "Security - Output validation guardrails",
    run: "npm run sec12",
    goal: "Model outputunu execute etmeden once schema/policy filtrelerinden gecirerek bypass riskini azaltmak.",
    preQuestions: [
      {
        q: "Output validation neden execution kadar kritik?",
        expected: [
          "Model yaniti dogrudan aksiyona donusurse policy bypass olabilir.",
          "Schema disi tool call'lar gizli risk tasir."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu adimda hangi validation katmanlari var?",
        expected: [
          "Tool allowlist + parametre schema kontrolu.",
          "PII/exfiltration filtreleri ve scope/rate limit."
        ]
      }
    ]
  },
  {
    id: "final",
    title: "Final mini-agent",
    run: "npm run final",
    goal: "Sunumdan sonra da işe yarayan pratik, guardrailli agent.",
    preQuestions: [
      {
        q: "Final adımın step 4'ten farkı ne olmalı?",
        expected: [
          "Kullanıma hazır tutarlı çıktı formatı.",
          "Kanıt + sonuç + next steps üretimi."
        ]
      }
    ],
    postQuestions: [
      {
        q: "Bu repo'dan çıkarılacak ana prensip nedir?",
        expected: [
          "Agent = Goal + Tools + Loop + Guardrails.",
          "Kanıtsız cevaptan kanıtlı cevaba geçiş."
        ]
      }
    ]
  }
];

function printHelp() {
  console.log("\nKomutlar:");
  console.log("- list                 : adımları listele");
  console.log("- step <id>            : soru-cevap öğrenme modunu başlat (s0,s1,s2,s3,s4,s5,s6,s7,s8,s9,s10,s11,s12,s13,s14,sec1,sec2,sec3,sec4,sec5,sec6,sec7,sec8,sec9,sec10,sec11,sec12,final)");
  console.log("- help                 : bu yardımı göster");
  console.log("- exit                 : çıkış");
}

function printStepList() {
  console.log("\nAdımlar:");
  for (const s of steps) {
    console.log(`- ${s.id}: ${s.title}`);
  }
}

function findStep(id) {
  return steps.find(s => s.id === id);
}

async function runQuestions(rl, label, items) {
  console.log(`\n${label}`);
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    await rl.question(`\nSoru ${i + 1}: ${item.q}\n> `);
    console.log("Beklenen düşünce:");
    for (const p of item.expected) console.log(`- ${p}`);
  }
}

async function runStepLearning(rl, step) {
  console.log(`\n=== ${step.id.toUpperCase()} | ${step.title} ===`);
  console.log(`Amaç: ${step.goal}`);
  console.log(`Çalıştır: ${step.run}`);

  await runQuestions(rl, "Önce kendine sor:", step.preQuestions);
  console.log(`\nŞimdi terminalde bu komutu çalıştırıp davranışı gözlemle: ${step.run}`);
  await rl.question("Çalıştırdıysan Enter ile devam et...\n");
  await runQuestions(rl, "Gözlem sonrası kontrol soruları:", step.postQuestions);

  console.log("\nBu adım tamam.");
}

async function main() {
  const rl = readline.createInterface({ input, output });

  console.log("STEP LEARNING MODE");
  console.log("Bu modda her adımı soru-cevapla öğrenirsin.");
  printStepList();
  printHelp();

  while (true) {
    const line = (await rl.question("\nKomut: ")).trim();
    if (!line) continue;
    if (line === "exit") break;
    if (line === "help") {
      printHelp();
      continue;
    }
    if (line === "list") {
      printStepList();
      continue;
    }
    if (line.startsWith("step ")) {
      const id = line.split(/\s+/)[1];
      const step = findStep(id);
      if (!step) {
        console.log("Bilinmeyen adım. Örn: step s2");
        continue;
      }
      await runStepLearning(rl, step);
      continue;
    }
    if (findStep(line)) {
      await runStepLearning(rl, findStep(line));
      continue;
    }
    console.log("Geçersiz komut. 'help' yazabilirsin.");
  }

  rl.close();
}

main().catch((e) => {
  console.error("Learning mode error:", e?.message ?? e);
  process.exitCode = 1;
});
