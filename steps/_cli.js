import readline from "readline";

export function createCli({ title, handler }) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log(title + "\n");

  const ask = (prompt) => new Promise((resolve) => {
    rl.question(prompt, resolve);
  });

  function loop() {
    rl.question("> ", async (q) => {
      try {
        if (!String(q ?? "").trim()) {
          loop();
          return;
        }

        const answer = await handler(q, { ask });
        if (answer !== undefined) console.log(">>>", answer, "\n");
      } catch (e) {
        console.error("ERROR:", e?.message ?? e);
      }
      loop();
    });
  }
  loop();
}
