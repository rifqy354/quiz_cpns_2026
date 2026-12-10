import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const source = fs.readFileSync(new URL("./functions/api/explain.js", import.meta.url), "utf8")
  .replace("export async function onRequest(context)", "async function onRequest(context)")
  + "\nglobalThis.__handler = onRequest;\n";

let capturedRequest = null;
const sandbox = {
  Response,
  Request,
  URL,
  TextEncoder,
  JSON,
  fetch: async (url, init) => {
    capturedRequest = { url, init };
    return new Response(JSON.stringify({
      candidates: [{
        content: { parts: [{ text: "## Inti konsep\nPenjelasan contoh dari Gemini." }] }
      }]
    }), { status: 200, headers: { "Content-Type": "application/json" } });
  },
};
vm.createContext(sandbox);
vm.runInContext(source, sandbox, { timeout: 3000 });
const handler = sandbox.__handler;

async function call({ method = "POST", body, headers = {}, env = {} } = {}) {
  const request = new Request("https://cat.example.com/api/explain", {
    method,
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...headers,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return handler({ request, env });
}

const validBody = {
  question: "Apa makna persatuan Indonesia?",
  options: [
    { key: "A", text: "Pilihan A", score: 1, rationale: "Tidak sesuai prosedur." },
    { key: "B", text: "Pilihan B", score: 5, rationale: "Paling akuntabel." },
    { key: "C", text: "Pilihan C" },
    { key: "D", text: "Pilihan D" },
    { key: "E", text: "Pilihan E" },
  ],
  userAnswer: "A",
  correctAnswer: "B (Persatuan)",
  category: "TWK",
  topic: "Nasionalisme",
  visualDescription: "Panah berputar 90 derajat searah jarum jam.",
  followUp: "Mengapa bukan A?",
};

const getRes = await call({ method: "GET", env: { GEMINI_API_KEY: "test-key" } });
assert.equal(getRes.status, 405);

const originRes = await call({
  body: validBody,
  headers: { Origin: "https://attacker.example" },
  env: { GEMINI_API_KEY: "test-key" },
});
assert.equal(originRes.status, 403);

const noKeyRes = await call({ body: validBody, env: {} });
assert.equal(noKeyRes.status, 503);

const invalidRes = await call({
  body: { ...validBody, category: "OTHER" },
  env: { GEMINI_API_KEY: "test-key" },
});
assert.equal(invalidRes.status, 400);

const okRes = await call({
  body: validBody,
  env: { GEMINI_API_KEY: "secret-not-returned", GEMINI_MODEL: "gemini-3.5-flash-lite" },
});
assert.equal(okRes.status, 200);
const okJson = await okRes.json();
assert.equal(okJson.explanation, "## Inti konsep\nPenjelasan contoh dari Gemini.");
assert.equal(capturedRequest.init.headers["x-goog-api-key"], "secret-not-returned");
assert.match(capturedRequest.url, /models\/gemini-3\.5-flash-lite:generateContent$/);
const prompt = JSON.parse(capturedRequest.init.body).contents[0].parts[0].text;
assert.match(prompt, /Apa makna persatuan Indonesia/);
assert.match(prompt, /Mengapa bukan A/);
assert.match(prompt, /Panah berputar 90 derajat searah jarum jam/);
assert.match(prompt, /TWK/);
assert.match(prompt, /Paling akuntabel/);

const tooLargeRes = await handler({
  request: new Request("https://cat.example.com/api/explain", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: " ".repeat(17000),
  }),
  env: { GEMINI_API_KEY: "test-key" },
});
assert.equal(tooLargeRes.status, 413);

console.log(JSON.stringify({
  method_guard: "PASS",
  same_origin_guard: "PASS",
  missing_secret_guard: "PASS",
  input_validation: "PASS",
  gemini_request_contract: "PASS",
  explanation_response_contract: "PASS",
  payload_size_guard: "PASS",
}, null, 2));
