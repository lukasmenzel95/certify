// Validates questions.js structurally before it ships. Run with `npm run check`.
// questions.js is written to run as a classic <script> tag in the browser (no import/export),
// so we load it via vm instead of `import` — that keeps it working in both places.
import fs from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const QUESTIONS_PATH = path.join(__dirname, "..", "questions.js");

// Keep in sync with TOPIC_NAMES in app.js — duplicated here because app.js runs DOM code
// at load time (document.getElementById(...)) and can't be safely required into Node.
const KNOWN_TAGS = new Set([
  "resource-hierarchy","iam","service-accounts","apis-quotas-billing","gcp-interfaces",
  "app-engine","cloud-run-functions","compute-engine","instance-groups","gke-kubernetes",
  "managed-databases","bigtable-alloydb-storage","bigquery-pubsub","block-storage",
  "cloud-storage","vpc-networking","load-balancing","advanced-networking",
  "vm-manager-access","compute-hardening","infrastructure-as-code","cloud-operations",
  "cloud-identity-iam-ops","data-analytics-etl","specialized-platform"
]);
const KNOWN_TYPES = new Set(["single", "multi", "truefalse"]);

function loadQuestionBank() {
  const src = fs.readFileSync(QUESTIONS_PATH, "utf8");
  const sandbox = { module: {} };
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox, { filename: "questions.js" });
  if (!Array.isArray(sandbox.module.exports)) {
    throw new Error("questions.js did not export an array via module.exports.");
  }
  return sandbox.module.exports;
}

function validate(bank) {
  const errors = [];
  const warnings = [];
  const seenIds = new Set();

  bank.forEach((q, i) => {
    const where = `#${i} (id:${q.id ?? "MISSING"})`;

    if (!q.id || typeof q.id !== "string") errors.push(`${where}: missing/invalid id`);
    else if (seenIds.has(q.id)) errors.push(`${where}: duplicate id "${q.id}"`);
    else seenIds.add(q.id);

    if (!Array.isArray(q.tags) || q.tags.length === 0) {
      errors.push(`${where}: tags must be a non-empty array`);
    } else {
      q.tags.forEach(t => { if (!KNOWN_TAGS.has(t)) errors.push(`${where}: unknown tag "${t}"`); });
    }

    if (!KNOWN_TYPES.has(q.type)) errors.push(`${where}: invalid type "${q.type}"`);
    if (typeof q.official !== "boolean") errors.push(`${where}: official must be true/false`);
    if (q.official && q.origin) warnings.push(`${where}: official:true but also has origin:"${q.origin}" — pick one`);
    if (q.origin !== undefined && (typeof q.origin !== "string" || !q.origin.trim())) {
      errors.push(`${where}: origin must be a non-empty string if present`);
    }

    if (typeof q.question !== "string" || !q.question.trim()) errors.push(`${where}: missing question text`);
    if (typeof q.explanation !== "string" || !q.explanation.trim()) errors.push(`${where}: missing explanation text`);

    if (!Array.isArray(q.options) || q.options.length < 2) {
      errors.push(`${where}: options must be an array of at least 2 items`);
    } else {
      q.options.forEach((opt, oi) => {
        if (typeof opt !== "string" || !opt.trim()) errors.push(`${where}: empty option at index ${oi}`);
      });
    }

    if (!Array.isArray(q.answer) || q.answer.length === 0) {
      errors.push(`${where}: answer must be a non-empty array of indices`);
    } else if (Array.isArray(q.options)) {
      const dupes = q.answer.filter((v, idx) => q.answer.indexOf(v) !== idx);
      if (dupes.length) errors.push(`${where}: answer has duplicate indices`);
      q.answer.forEach(idx => {
        if (typeof idx !== "number" || idx < 0 || idx >= q.options.length) {
          errors.push(`${where}: answer index ${idx} out of range (options has ${q.options.length})`);
        }
      });
      if (q.type !== "multi" && q.answer.length !== 1) {
        errors.push(`${where}: type "${q.type}" should have exactly 1 answer index, got ${q.answer.length}`);
      }
    }
  });

  return { errors, warnings };
}

const bank = loadQuestionBank();
const { errors, warnings } = validate(bank);

console.log(`Checked ${bank.length} questions.`);
if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`);
  warnings.forEach(w => console.log("  ⚠", w));
}
if (errors.length) {
  console.log(`\n${errors.length} error(s):`);
  errors.forEach(e => console.log("  ✗", e));
  console.log("\nFAILED");
  process.exit(1);
}
console.log("\nAll checks passed.");
