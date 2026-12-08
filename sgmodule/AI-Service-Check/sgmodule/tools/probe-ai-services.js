"use strict";
var fs = require("node:fs"), https = require("node:https"), http = require("node:http"), path = require("node:path");
var execFile = require("node:child_process").execFile;
var checker = require("../ai-service-check.js");
var BODY_LIMIT = 2 * 1024 * 1024;
var USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
function request(url, timeoutMs, policy, callback) {
  var finished = false, req;
  var deadline = setTimeout(function () { if (req) req.destroy(new Error("timeout")); finish({ error: "timeout" }); }, timeoutMs);
  function finish(response) { if (finished) return; finished = true; clearTimeout(deadline); callback(response); }
  try {
    req = (url.indexOf("http:") === 0 ? http : https).get(url, { maxHeaderSize: 65536, headers: { "User-Agent": /\/cdn-cgi\/trace(?:\?|$)/.test(url) ? "Surge-AI-Service-Check/2.0" : USER_AGENT, "Cache-Control": "no-cache", Accept: "text/html,application/json;q=0.9,*/*;q=0.8" } }, function (res) {
      var body = "";
      res.setEncoding("utf8");
      res.on("data", function (chunk) {
        body += chunk.slice(0, Math.max(0, BODY_LIMIT - body.length));
        if (body.length >= BODY_LIMIT) { finish({ status: res.statusCode, headers: res.headers, body: body }); res.destroy(); }
      });
      res.on("end", function () { finish({ status: res.statusCode, headers: res.headers, body: body }); });
      res.on("error", function (error) { finish({ error: String(error.message || error) }); });
    });
    req.on("error", function (error) { finish({ error: String(error.message || error) }); });
  } catch (error) { finish({ error: String(error.message || error) }); }
}
function curlRequest(url, timeoutMs, policy, callback) {
  var command = process.platform === "win32" ? "curl.exe" : "curl";
  var args = ["--silent", "--show-error", "--compressed", "--max-time", String(timeoutMs / 1000), "--include",
    "--header", "User-Agent: " + (/\/cdn-cgi\/trace(?:\?|$)/.test(url) ? "Surge-AI-Service-Check/2.0" : USER_AGENT), "--header", "Cache-Control: no-cache", "--url", url];
  execFile(command, args, { timeout: timeoutMs + 1000, maxBuffer: BODY_LIMIT + 65536, encoding: "utf8", windowsHide: true }, function (error, stdout, stderr) {
    if (error) { var detail = stderr ? stderr.trim() : String(error.code || error.message); callback({ error: /timed out|timeout|ETIMEDOUT/i.test(detail) ? "timeout" : detail.slice(0, 240) }); return; }
    var rest = stdout || "", status = 0, headers = {};
    while (/^HTTP\//i.test(rest)) {
      var boundary = /\r?\n\r?\n/.exec(rest);
      if (!boundary) break;
      var block = rest.slice(0, boundary.index), lines = block.split(/\r?\n/);
      status = Number((/^HTTP\/\S+\s+(\d+)/.exec(lines[0]) || [])[1]) || 0;
      rest = rest.slice(boundary.index + boundary[0].length);
      headers = {};
      lines.slice(1).forEach(function (line) { var p = line.indexOf(":"); if (p > 0) headers[line.slice(0, p).toLowerCase()] = line.slice(p + 1).trim(); });
      if (!(status < 200 || /connection established/i.test(lines[0]))) break;
    }
    callback({ status: status, headers: headers, body: rest.slice(0, BODY_LIMIT) });
  });
}
var args = process.argv.slice(2), selected = "all", transport = "node";
for (var i = 0; i < args.length; i += 2) {
  if (!args[i + 1] || ["--services", "--transport"].indexOf(args[i]) < 0) {
    console.error("Usage: node sgmodule/tools/probe-ai-services.js [--services 'chatgpt|claude'] [--transport node|curl]"); process.exit(2);
  }
  if (args[i] === "--services") selected = args[i + 1]; else transport = args[i + 1];
}
if (["node", "curl"].indexOf(transport) < 0) { console.error("--transport must be node or curl"); process.exit(2); }
async function main() {
  var results = await checker.checkAll({ request: transport === "curl" ? curlRequest : request, services: selected, timeoutMs: 8000, concurrency: 4 });
  var now = new Date();
  var report = {
    schema_version: 2, script_version: checker.version, transport: transport, generated_at: now.toISOString(),
    generated_at_hong_kong: new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Hong_Kong", dateStyle: "short", timeStyle: "medium" }).format(now) + " +08:00",
    context: "当前执行电脑的 " + transport + " HTTP(S) 出口；未控制用户 Surge 节点；不跟随重定向，不登录，不携带 Cookie/API Key。",
    interpretation: "各 AI 使用自身域名的地区信息。地区支持对照官方国家/地区表；没有有效地区信息时保留未知；地区支持与网页风控分别记录。", results: results
  };
  var dir = path.join(__dirname, "..", "results");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "latest.json"), JSON.stringify(report, null, 2) + "\n");
  var lines = ["# 本机地区检测实测", "", "检测时间：" + report.generated_at_hong_kong, "", report.context, "", report.interpretation, "", "| 服务 | 结果 | 地区来源域名 | HTTP 状态 |", "| --- | --- | --- | --- |"];
  results.forEach(function (item) { lines.push("| " + item.name + " | " + item.message.replace(/\|/g, "\\|") + " | " + (item.region ? item.region.domain : "未取得") + " | " + item.probes.map(function (probe) { return probe.status || probe.state; }).join(" / ") + " |"); });
  lines.push("", "完整探针地址、解释、状态与耗时见 [latest.json](latest.json)。", "");
  fs.writeFileSync(path.join(dir, "latest.md"), lines.join("\n"));
  fs.writeFileSync(path.join(dir, "panel-preview.txt"), checker.panel(results, {}).content + "\n");
  console.log(lines.join("\n"));
}
main().catch(function (error) { console.error(error.stack || error); process.exitCode = 1; });

