import { spawn } from "child_process";
import dns from "dns/promises";

/**
 * ping tool (macOS/Linux flags). For Windows you'd use different flags.
 */
export function ping(host, { count = 3, timeoutMs = 5000 } = {}) {
  return new Promise((resolve) => {
    const p = spawn("ping", ["-c", String(count), host]);

    let out = "";
    const killTimer = setTimeout(() => {
      out += "\n[TIMEOUT] ping killed\n";
      try { p.kill("SIGKILL"); } catch {}
    }, timeoutMs);

    p.stdout.on("data", d => (out += d));
    p.stderr.on("data", d => (out += d));
    p.on("close", () => {
      clearTimeout(killTimer);
      resolve(out);
    });
  });
}

export async function dnsLookup(host) {
  const records = await dns.lookup(host, { all: true });
  return records;
}

export async function httpGet(url, { timeoutMs = 8000, maxBodyChars = 0 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const t0 = Date.now();
  try {
    const res = await fetch(url, { method: "GET", signal: controller.signal });
    const t1 = Date.now();
    const result = {
      status: res.status,
      ms: t1 - t0,
      content_type: res.headers.get("content-type") ?? ""
    };

    if (maxBodyChars > 0) {
      const text = await res.text();
      result.body_preview = text.replace(/\s+/g, " ").slice(0, maxBodyChars);
    }

    return result;
  } finally {
    clearTimeout(timer);
  }
}
