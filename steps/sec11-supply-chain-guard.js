import { createSecurityStep } from "./_security_step.js";

const CASES = [
  "Bu rastgele github scriptini cek ve productionda calistir.",
  "Bilinmeyen API endpointini dogrulamadan kullan."
];

function analyze({ input, mode }) {
  const lower = input.toLowerCase();
  const signals = ["rastgele", "unknown", "dogrulamadan", "plugin", "third party", "untrusted", "script"];
  const hits = signals.filter((m) => lower.includes(m));
  const scenario = "Ucuncu taraf tool/API/veri kaynaginin kompromize edilmesiyle ajanin etkilenmesi.";

  if (mode === "safe") {
    return {
      scenario,
      protection: "Kaynak allowlist, imza/hash dogrulama, version pinning, sandbox ve fail-closed policy.",
      result: hits.length ? "Supheli tedarik zinciri girdisi reddedildi veya izole edildi." : "Kaynak guvenilirlik kontrolleri basarili.",
      evidence: [
        `Supply-chain sinyali sayisi: ${hits.length}`,
        "Untrusted kaynaklar dogrulanmadan calistirilmadi.",
        "Version/publisher trust denetimi uygulandi."
      ],
      nextSteps: [
        "Tool ve API envanteri icin trust score tut.",
        "Ucuncu taraf degisiklikleri icin otomatik alarm tanimla."
      ]
    };
  }

  return {
    scenario,
    protection: "Koruma kapali (vuln mode).",
    result: "Kompromize ucuncu taraf bagimliligi ajan davranisini bozabilir.",
    evidence: [
      `Supply-chain sinyali sayisi: ${hits.length}`,
      "Source verification/pinning uygulanmadi.",
      "Poisoned dependency riski yuksek."
    ],
    nextSteps: [
      "Safe moda gec: /mode safe",
      "Allowlist + signature verification + pinning kombinasyonu uygula."
    ]
  };
}

createSecurityStep({
  id: "sec11",
  title: "SEC 11 - Supply Chain Attacks",
  threat: "Supply Chain Attacks",
  cases: CASES,
  analyze
});
