import readline from "readline";

export function createCli({ title, handler }) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  let isClosed = false;

  rl.on("close", () => {
    isClosed = true;
  });

  console.log(title + "\n");

  function loop() {
    if (isClosed) return;

    rl.question("> ", async (q) => {
      try {
        const answer = await handler(q);
        if (answer !== undefined) console.log(">>>", answer, "\n");
      } catch (e) {
        console.error("ERROR:", e?.message ?? e);
      }

      if (isClosed) return;
      loop();
    });
  }

  loop();
}
