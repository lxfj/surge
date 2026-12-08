"use strict";
var fs = require("node:fs"), https = require("node:https"), path = require("node:path");
var checker = require("../ai-service-check.js");
function request(url, timeoutMs, policy, callback) {
  var finished = false, req;
  var deadline = setTimeout(function () { if (req) req.destroy(new Error("timeout")); finish({ error: "timeout" }); }, timeoutMs);
  function finish(response) { if (finished) return; finished = true; clearTimeout(deadline); callback(response); }
  try {
    req = https.get(url, { maxHeaderSize: 65536, headers: { "User-Agent": "Surge-AI-Service-Check/1.0", Accept: "text/html,application/json;q=0.9,*/*;q=0.8" } }, function (res) {
      var body = "";
      res.setEncoding("utf8");
      res.on("data", function (chunk) {
        body += chunk.slice(0, Math.max(0, 262144 - body.length));
        if (body.length >= 262144) { finish({ status: res.statusCode, headers: res.headers, body: body }); res.destroy(); }
      });
      res.on("end", function () { finish({ status: res.statusCode, headers: res.headers, body: body }); });
      res.on("error", function (error) { finish({ error: String(error.message || error) }); });
    });
    req.on("error", function (error) { finish({ error: String(error.message || error) }); });
  } catch (error) { finish({ error: String(error.message || error) }); }
}
var args = process.argv.slice(2), selected = "all";
if (args.length) {
  if (args.length !== 2 || args[0] !== "--services") { console.error("Usage: node tools/probe-ai-services.js [--services 'chatgpt|claude']"); process.exit(2); }
  selected = args[1];
}
async function main() {
  var results = await checker.checkAll({ request: request, services: selected, timeoutMs: 8000, concurrency: 4 });
  var now = new Date();
  var report = {
    schema_version: 1, script_version: checker.version, generated_at: now.toISOString(),
    generated_at_hong_kong: new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Hong_Kong", dateStyle: "short", timeStyle: "medium" }).format(now) + " +08:00",
    context: "当前执行电脑的 Node.js HTTPS 出口；未控制用户 Surge 节点；不跟随重定向，不登录，不携带 Cookie/API Key。",
    interpretation: "只记录服务入口与明确拒绝信号，不能据此宣称完整解锁。ChatGPT 合规端点无拒绝不证明对话/API 权限。", results: results
  };
  var dir = path.join(__dirname, "..", "results");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "latest.json"), JSON.stringify(report, null, 2) + "\n");
  var lines = ["# 本机实测结果", "", "检测时间：" + report.generated_at_hong_kong, "", report.context, "", report.interpretation, "", "| 服务 | 结果 | HTTP 状态（网页 / 额外探针） |", "| --- | --- | --- |"];
  results.forEach(function (item) { lines.push("| " + item.name + " | " + item.message.replace(/\|/g, "\\|") + " | " + item.probes.map(function (probe) { return probe.status || probe.state; }).join(" / ") + " |"); });
  lines.push("", "完整探针地址、解释、状态与耗时见 [latest.json](latest.json)。", "");
  fs.writeFileSync(path.join(dir, "latest.md"), lines.join("\n"));
  console.log(lines.join("\n"));
}
main().catch(function (error) { console.error(error.stack || error); process.exitCode = 1; });

