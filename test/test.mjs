import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  convertNistUnit,
  inspectPdfUaHeader,
  computeRgbaAlphaUnmix,
  findUtilvoPrivacyTool,
  handleJsonRpcMessage,
} from "../src/core.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const binPath = path.join(__dirname, "..", "bin", "utilvo-mcp-server.mjs");

// 1. NIST SP 811 unit tests
const atmToPsi = convertNistUnit({ value: 1, fromUnit: "atm", toUnit: "psi" });
assert.ok(Math.abs(atmToPsi.output.value - 14.6959487755) < 1e-6);

const cToF = convertNistUnit({ value: 100, fromUnit: "C", toUnit: "F" });
assert.ok(Math.abs(cToF.output.value - 212) < 1e-9);

const gibToMb = convertNistUnit({ value: 1, fromUnit: "GiB", toUnit: "MB" });
assert.equal(gibToMb.output.value, 1073.741824);

// 2. PDF/UA header inspection test
const pdfRes = inspectPdfUaHeader({
  sample:
    "%PDF-1.7\n1 0 obj << /Type /Catalog /Lang (en-US) /StructTreeRoot 2 0 R /MarkInfo << /Marked true >> /ViewerPreferences << /DisplayDocTitle true >> >> endobj\n<pdfuaid:part>1</pdfuaid:part>",
});
assert.equal(pdfRes.compliantInSample, true);
assert.equal(pdfRes.pdfUaReadinessScore, "6/6");

// 3. Inverse Porter-Duff RGBA unmix test (50% red over white = [255, 128, 128, 128] -> recovers pure red [255, 1, 1, 128])
const rgbaRes = computeRgbaAlphaUnmix({ observedRgba: [255, 128, 128, 128], backgroundRgb: [255, 255, 255] });
assert.equal(rgbaRes.decontaminatedRgba[0], 255);
assert.ok(rgbaRes.decontaminatedRgba[1] <= 2);

// 4. Privacy tool finder
const finder = findUtilvoPrivacyTool({ query: "pdf" });
assert.equal(finder.matches[0].id, "pdf-tools");

// 5. JSON-RPC initialize + tools/call
const initReply = handleJsonRpcMessage({
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "test", version: "1.0" } },
});
assert.equal(initReply.result.protocolVersion, "2025-03-26");

// 6. Stdio transport end-to-end test
await new Promise((resolve, reject) => {
  const child = spawn(process.execPath, [binPath], { stdio: ["pipe", "pipe", "pipe"] });
  let out = "";
  child.stdout.on("data", (d) => {
    out += d.toString();
    const lines = out.trim().split("\n");
    if (lines.length >= 2) {
      const r1 = JSON.parse(lines[0]);
      const r2 = JSON.parse(lines[1]);
      assert.equal(r1.id, 10);
      assert.equal(r1.result.tools.length, 4);
      assert.equal(r2.id, 11);
      assert.equal(r2.result.isError, false);
      child.kill();
      resolve();
    }
  });
  child.on("error", reject);
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 10, method: "tools/list" }) + "\n");
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");
  child.stdin.write(
    JSON.stringify({
      jsonrpc: "2.0",
      id: 11,
      method: "tools/call",
      params: { name: "convert_nist_unit", arguments: { value: 1, fromUnit: "mi", toUnit: "km" } },
    }) + "\n"
  );
});

console.log("ALL 6 MCP TEST SUITES PASSED (NIST SP 811, PDF/UA, RGBA Alpha Matting, Catalog, JSON-RPC, Stdio Transport)!");
