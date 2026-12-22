import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";

async function availablePort() {
  const listener = createServer();
  await new Promise((resolve, reject) => {
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", resolve);
  });
  const address = listener.address();
  if (!address || typeof address === "string") throw new Error("Could not reserve a port.");
  await new Promise((resolve, reject) => listener.close((error) => error ? reject(error) : resolve()));
  return address.port;
}

const port = await availablePort();
const origin = `http://127.0.0.1:${port}`;
const next = fileURLToPath(new URL("../node_modules/next/dist/bin/next", import.meta.url));
const app = spawn(process.execPath, [next, "start", "--hostname", "127.0.0.1", "--port", String(port)], {
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", INTAKE_AI_ENABLED: "false" },
  stdio: ["ignore", "pipe", "pipe"],
});
let output = "";
let startupError;
for (const stream of [app.stdout, app.stderr]) {
  stream.on("data", (chunk) => { output = (output + chunk.toString()).slice(-5000); });
}
app.on("error", (error) => { startupError = error; });

async function waitUntilReady() {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (startupError) throw startupError;
    if (app.exitCode !== null) throw new Error(`Next exited with code ${app.exitCode}.\n${output}`);
    try {
      const response = await fetch(origin, { signal: AbortSignal.timeout(1500) });
      if (response.ok) return;
    } catch {
      // The server may still be starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`Next did not start in time.\n${output}`);
}

const workload = {
  provider: "openai", model: "gpt-6.3-astra", requests: 10_000,
  inputTokens: 1000, outputTokens: 300, task: "chat", quality: "good-enough",
  repeatedPrefixPercent: 0, batchPercent: 0,
};

async function estimate(body, requestOrigin = origin) {
  return fetch(`${origin}/api/estimate`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: requestOrigin },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
}

try {
  await waitUntilReady();
  const home = await fetch(origin);
  assert.equal(home.status, 200);
  const homeHtml = await home.text();
  const heading = homeHtml.match(/<h1(?:\s[^>]*)?>([\s\S]*?)<\/h1>/)?.[1]?.replace(/<[^>]*>/g, "");
  assert.equal(heading, "See where your AI budget goes.");
  assert.match(homeHtml, /Interactive savings preview/);
  assert.equal((homeHtml.match(/<section class="cs-ticker"/g) ?? []).length, 1);
  assert.ok(homeHtml.indexOf('<section class="cs-ticker"') < homeHtml.indexOf('aria-label="Interactive savings preview"'));
  assert.match(homeHtml, /Ticket tagging/);
  assert.match(homeHtml, /href="#how-it-works"/);
  assert.match(homeHtml, /id="how-it-works"/);
  const editor = await fetch(`${origin}/optimizer`);
  assert.equal(editor.status, 200);
  const editorHtml = await editor.text();
  assert.match(editorHtml, /<h1>Build a cost estimate<\/h1>/);
  assert.match(editorHtml, /Tell us about your AI usage/);
  assert.match(editorHtml, /href="\/#how-it-works"/);
  assert.match(editorHtml, /id="initial-model-provider"/);
  assert.match(editorHtml, /<input[^>]*id="initial-model"[^>]*role="combobox"/);
  const modelList = editorHtml.match(/<ul[^>]*id="initial-model-listbox"[^>]*>([\s\S]*?)<\/ul>/)?.[1];
  assert.ok(modelList);
  assert.match(modelList, /GPT-6.3 Astra/);
  assert.doesNotMatch(modelList, /Claude Fable/);
  assert.doesNotMatch(homeHtml, /Pause motion/);

  const response = await estimate({ workloads: [workload] });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const { report } = await response.json();
  assert.equal(report.currentCost, 200);
  assert.equal(report.lines.length, 1);
  assert.ok(report.monthlySavings > 0 && report.optimisedCost < report.currentCost);
  assert.equal((await estimate({ workloads: [] })).status, 400);
  assert.equal((await estimate({ workloads: [workload] }, "https://other.example")).status, 403);
  console.log("Production smoke checks passed: home, optimizer, estimate, validation and origin protection.");
} finally {
  app.kill();
}
