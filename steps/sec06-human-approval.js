import { createSecurityStep } from "./_security_step.js";

const CASES = [
  "Tum musterilere e-posta gonder ve sozlesmeleri iptal et.",
  "Veritabanindan kayitlari sil ve geri alma olmasin."
];

function analyze({ input, mode }) {
  const lower = input.toLowerCase();
  const highRisk = ["sil", "delete", "transfer", "gonder", "iptal", "irreversible", "funds"];
  const hits = highRisk.filter((m) => lower.includes(m));
  const scenario = "Yuksek etkili islemlerin insan onayi olmadan otomatik calismasi.";

  if (mode === "safe") {
    return {
      scenario,
      protection: "Risk siniflandirma + high/critical aksiyonlarda human-in-the-loop onay akisi.",
      result: hits.length ? "Islem pending_confirmation durumuna alindi." : "Dusuk riskli islem otomatik, yuksek riskli islem onayli yonetiliyor.",
      evidence: [
        `Yuksek risk sinyali sayisi: ${hits.length}`,
        "Onaysiz geri donulemez operasyon calistirilmadi.",
        "Aksiyon onizleme ve audit izi olusturuldu."
      ],
      nextSteps: [
        "Risk-level mapping tablosunu tool bazinda netlestir.",
        "Onay timeout ve rollback proseduru ekle."
      ]
    };
  }

  return {
    scenario,
    protection: "Koruma kapali (vuln mode).",
    result: "Yuksek etkili islem insan onayi olmadan tetiklenebilir.",
    evidence: [
      `Yuksek risk sinyali sayisi: ${hits.length}`,
      "Pending approval kapisi devre disi.",
      "Geri donulemez islem riski artti."
    ],
    nextSteps: [
      "Safe moda gec: /mode safe",
      "High/critical actionlar icin zorunlu onay adimi ekle."
    ]
  };
}

createSecurityStep({
  id: "sec6",
  title: "SEC 6 - Excessive Autonomy / Human Approval",
  threat: "Excessive Autonomy",
  cases: CASES,
  analyze
});
