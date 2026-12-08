"use strict";
var assert = require("assert");
var checker = require("../ai-service-check.js");
var fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");

function run() {
  assert.strictEqual(checker.version, "1.0.0");
  assert.strictEqual(checker.services.length, 12);
  assert.deepStrictEqual(checker.parseArguments("policy=Proxy%20A&services=chatgpt%7Cclaude&timeout=6"), {
    policy: "Proxy A", services: "chatgpt|claude", timeout: "6"
  });
  assert.strictEqual(checker.selectServices("chatgpt|claude").length, 2);
  assert.throws(function () { checker.selectServices("unknown"); }, /未知服务 ID/);

  function classify(probe, response) { return checker.classify(probe, response).state; }
  assert.strictEqual(classify({ brands: ["chatgpt"] }, { status: 200, body: "<html><title>ChatGPT</title></html>" }), "reachable");
  assert.strictEqual(classify({ brands: ["gemini"] }, { status: 200, body: "<title>Sign in</title>" }), "unconfirmed");
  assert.strictEqual(classify({}, { status: 302, headers: { Location: "https://accounts.google.com/" } }), "auth_required");
  assert.strictEqual(classify({}, { status: 403, body: "Forbidden" }), "forbidden");
  assert.strictEqual(classify({}, { status: 403, body: "{\"detail\":\"unsupported_country\"}" }), "region_blocked");
  assert.strictEqual(classify({}, { status: 429 }), "rate_limited");
  assert.strictEqual(classify({}, { status: 503 }), "server_error");
  assert.strictEqual(classify({}, { error: "timeout" }), "timeout");
  assert.strictEqual(classify({}, { error: "TLS handshake failed" }), "network_error");
  assert.strictEqual(classify({ kind: "region" }, { status: 200, body: "{\"cookie_consent_required\":false}" }), "region_probe_no_error");
  assert.strictEqual(classify({ kind: "region" }, { status: 200, body: "{}" }), "unconfirmed");
  assert.strictEqual(classify({}, { status: 403, body: "<title>Just a moment...</title>" }), "challenge");
  assert.strictEqual(classify({}, { status: 200, headers: { "CF-Mitigated": "challenge" } }), "challenge");
  assert.strictEqual(classify({}, { status: 302, headers: { Location: "https://claude.ai/unsupported-country" } }), "region_blocked");
  assert.strictEqual(classify({}, { status: 302, headers: { Location: "/chat" } }), "redirect");
  assert.strictEqual(classify({}, { status: 200, body: "" }), "unconfirmed");
  assert.strictEqual(classify({ brands: ["chatgpt"] }, { status: 200, body: '<title>ChatGPT</title><script>var message="not available in your country";</script>' }), "reachable");

  var active = 0, maximumActive = 0;
  var answers = [
    { status: 200, body: "<title>ChatGPT</title>" },
    { status: 200, body: "{\"cookie_consent_required\":false}" },
    { status: 403, body: "Forbidden" },
    { status: 302, headers: { Location: "https://accounts.google.com/login" } },
    { status: 429, body: "" }
  ];
  return checker.checkAll({
    services: "chatgpt|claude|gemini|copilot", concurrency: 2, timeoutMs: 1000, policy: "Proxy A",
    request: function (url, timeoutMs, policy, callback) {
      active++;
      maximumActive = Math.max(maximumActive, active);
      assert.strictEqual(timeoutMs, 1000);
      assert.strictEqual(policy, "Proxy A");
      var answer = answers.shift();
      setImmediate(function () { active--; callback(answer); });
    }
  }).then(function (results) {
    assert.strictEqual(results.length, 4);
    assert.deepStrictEqual(results.map(function (item) { return item.id; }), ["chatgpt", "claude", "gemini", "copilot"]);
    assert.strictEqual(results[0].state, "region_probe_no_error");
    assert.strictEqual(results[1].state, "forbidden");
    assert.strictEqual(results[2].state, "auth_required");
    assert.strictEqual(results[3].state, "rate_limited");
    assert.ok(maximumActive <= 2, "request concurrency should honor configured limit");
    assert.strictEqual(answers.length, 0, "expected one website request plus one ChatGPT region probe");
    var panel = checker.panel(results, { policy: "Proxy A", icon: "brain" });
    assert.ok(panel.content.includes("指定策略：Proxy A"));
    assert.ok(panel.content.includes("入口可达") || panel.content.includes("合规探针"));
    assert.ok(panel.content.includes("不等于完整解锁"));
    return checker.checkAll({ services: "claude", request: function (_, __, ___, callback) {
      callback({ status: 403 }); callback({ status: 200, body: "<title>Claude</title>" });
    } });
  }).then(function (results) {
    assert.strictEqual(results[0].state, "forbidden", "duplicate callbacks must not replace a result");
    return checker.checkAll({ services: "claude", request: function () { throw new Error("transport failure"); } });
  }).then(function (results) {
    assert.strictEqual(results[0].state, "network_error", "synchronous request errors should render a row");
    return new Promise(function (resolve, reject) {
      var called = 0, requests = [];
      var source = fs.readFileSync(path.join(__dirname, "..", "ai-service-check.js"), "utf8");
      vm.runInNewContext(source, {
        $argument: "services=claude&policy=Proxy%20A&timeout=3&icon=brain&icon-color=%23123456",
        $httpClient: { get: function (options, callback) {
          requests.push(options);
          callback(null, { status: 200, headers: {} }, "<title>Claude</title>");
        } },
        $done: function (output) {
          try {
            called++;
            assert.strictEqual(called, 1);
            assert.strictEqual(requests[0].policy, "Proxy A");
            assert.strictEqual(requests[0].timeout, 3);
            assert.strictEqual(requests[0]["auto-redirect"], false);
            assert.strictEqual(requests[0]["auto-cookie"], false);
            assert.ok(output.content.includes("Claude  🟢 页面入口可达"));
            assert.strictEqual(output.icon, "brain");
            assert.strictEqual(output["icon-color"], "#123456");
            resolve();
          } catch (error) { reject(error); }
        }
      }, { filename: "ai-service-check.js" });
    });
  }).then(function () {
    var requestCount = 0;
    return checker.checkAll({ request: function (url, timeout, policy, callback) {
      requestCount++;
      callback({ error: "timeout" });
    } }).then(function (results) {
      assert.strictEqual(requestCount, 13, "all providers should issue the expected 13 probes");
      assert.strictEqual(results.length, 12);
      assert.strictEqual(results.reduce(function (n, item) { return n + item.probes.length; }, 0), 13);
      assert.ok(results.every(function (item) { return item.state === "timeout"; }));
    });
  }).then(function () {
    console.log("PASS: 12 services, 13 probes; status evidence, false-positive guards, ordered results, bounded concurrency, and Surge adapter.");
  });
}

run().catch(function (error) { console.error(error.stack || error); process.exitCode = 1; });

