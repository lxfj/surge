/* AI-Service-Check 1.0.0 | Surge generic panel and dependency-free Node.js core. */
(function () {
  "use strict";

  var VERSION = "1.0.0";
  var SERVICES = [
    { id: "chatgpt", name: "ChatGPT", url: "https://chatgpt.com/", brands: ["chatgpt", "openai"], extra: "https://api.openai.com/compliance/cookie_requirements" },
    { id: "claude", name: "Claude", url: "https://claude.ai/", brands: ["claude", "anthropic"] },
    { id: "gemini", name: "Gemini", url: "https://gemini.google.com/", brands: ["gemini"] },
    { id: "copilot", name: "Copilot", url: "https://copilot.microsoft.com/", brands: ["copilot"] },
    { id: "perplexity", name: "Perplexity", url: "https://www.perplexity.ai/", brands: ["perplexity"] },
    { id: "grok", name: "Grok", url: "https://grok.com/", brands: ["grok"] },
    { id: "deepseek", name: "DeepSeek", url: "https://chat.deepseek.com/", brands: ["deepseek", "深度求索"] },
    { id: "kimi", name: "Kimi", url: "https://www.kimi.com/", brands: ["kimi"] },
    { id: "qwen", name: "Qwen", url: "https://chat.qwen.ai/", brands: ["qwen", "千问", "通义"] },
    { id: "mistral", name: "Mistral Le Chat", url: "https://chat.mistral.ai/", brands: ["le chat", "mistral"] },
    { id: "meta", name: "Meta AI", url: "https://www.meta.ai/", brands: ["meta ai"] },
    { id: "doubao", name: "豆包", url: "https://www.doubao.com/chat/", brands: ["豆包", "doubao"] }
  ];
  var LABELS = {
    reachable: "🟢 页面入口可达", region_probe_no_error: "🟢 合规探针未报地区拒绝",
    region_blocked: "🔴 明确地区限制", challenge: "🟠 验证 / 风控",
    forbidden: "🟠 访问被拒（403）", rate_limited: "🟠 请求限流",
    auth_required: "🟡 需要认证", redirect: "🟡 跳转，未确认",
    unconfirmed: "⚪ 未能确认", timeout: "⚪ 超时",
    network_error: "⚪ 连接失败", server_error: "🟠 服务异常", http_error: "🟠 HTTP 异常"
  };

  function parseArguments(value) {
    var args = {};
    String(value || "").split("&").forEach(function (item) {
      var pos = item.indexOf("=");
      if (pos < 0) return;
      try { args[decodeURIComponent(item.slice(0, pos))] = decodeURIComponent(item.slice(pos + 1)); }
      catch (_) { /* Ignore malformed optional arguments. */ }
    });
    return args;
  }
  function header(headers, key) {
    var found = "";
    Object.keys(headers || {}).some(function (name) {
      if (name.toLowerCase() !== key) return false;
      found = String(headers[name]);
      return true;
    });
    return found;
  }
  function result(state, detail) { return { state: state, message: LABELS[state], detail: detail || "" }; }
  function classify(probe, response) {
    response = response || {};
    if (response.error) {
      return result(/timeout|timed out|超时/i.test(String(response.error)) ? "timeout" : "network_error", String(response.error).slice(0, 160));
    }
    var status = Number(response.status), body = String(response.body || "").slice(0, 262144);
    var location = header(response.headers, "location"), json = null;
    try { json = JSON.parse(body); } catch (_) { /* An HTML response is normal for web probes. */ }
    var err = json && typeof json === "object" && (json.error || json);
    var code = typeof err === "string" ? err : (err && typeof err === "object" ? String(err.code || err.type || err.detail || "") : "");
    var errorMessage = typeof err === "string" ? err : (err && typeof err === "object" ? String(err.message || "") : "");
    var titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(body);
    var title = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "";
    var blockedText = /(?:not (?:yet )?available|not supported|unsupported).{0,50}(?:your (?:country|region|location)|country.region.territory)|(?:your (?:country|region)).{0,50}(?:not (?:yet )?supported|not available)|您所在.{0,15}(?:地区|国家).{0,30}(?:不支持|不可用|尚未开放)/i;
    if (/^(?:unsupported_country(?:_region_territory)?|country_not_supported|region_not_supported|unsupported_region)$/i.test(code) ||
        blockedText.test(errorMessage) || blockedText.test(title) ||
        /\/(?:unsupported-country|unsupported-region|unavailable-region)(?:[/?#]|$)/i.test(location)) {
      return result("region_blocked", code || errorMessage || title || "响应跳转到地区限制页");
    }
    if (status === 429) return result("rate_limited", "HTTP 429");
    if (header(response.headers, "cf-mitigated").toLowerCase() === "challenge" ||
        /just a moment|attention required|verify (?:you are|you're) human|security (?:check|verification)|验证.{0,8}真人/i.test(title)) {
      return result("challenge", title || "检测到验证响应头");
    }
    if (status === 401) return result("auth_required", "HTTP 401，未验证账号权限");
    if (status === 403) return result("forbidden", "403 本身不能证明地区不支持");
    if (status >= 500) return result("server_error", "HTTP " + status);
    if (status >= 400) return result("http_error", "HTTP " + status);
    if (status >= 300 && status < 400) {
      if (/\/(?:login|signin|sign-in)(?:[/?#]|$)|accounts\.google\.com|login\.microsoftonline\.com/i.test(location)) {
        return result("auth_required", "跳转到认证入口，未验证登录后的功能");
      }
      return result("redirect", "HTTP " + status + (location ? "，收到 Location 响应头" : ""));
    }
    if (status >= 200 && status < 300) {
      if (probe.kind === "region") {
        if (json && typeof json.cookie_consent_required === "boolean") {
          return result("region_probe_no_error", "官方合规端点未返回地区拒绝；不证明账号资格或对话/API 权限");
        }
        return result("unconfirmed", "地区探针结构与预期不符，保留未确认状态");
      }
      var lowerTitle = title.toLowerCase();
      if ((probe.brands || []).some(function (brand) { return lowerTitle.indexOf(brand.toLowerCase()) >= 0; })) {
        return result("reachable", "HTTP " + status + "，标题识别到服务；未验证对话功能");
      }
      return result("unconfirmed", "HTTP " + status + "，未识别服务标题（可能是空响应、通用页或新版网页）");
    }
    return result("unconfirmed", "没有有效 HTTP 状态");
  }
  function selectServices(value) {
    if (!value || value === "all") return SERVICES.slice();
    var names = value.toLowerCase().split(/[|,]/).filter(Boolean);
    var unknown = names.filter(function (name) { return !SERVICES.some(function (s) { return s.id === name; }); });
    if (unknown.length) throw new Error("未知服务 ID：" + unknown.join("、"));
    var selected = SERVICES.filter(function (s) { return names.indexOf(s.id) >= 0; });
    if (!selected.length) throw new Error("至少选择一项服务");
    return selected;
  }
  function checkAll(options) {
    var services = selectServices(options.services), jobs = [];
    var timeoutMs = options.timeoutMs || 6000, concurrency = Math.max(1, Math.min(4, options.concurrency || 4));
    services.forEach(function (service) {
      jobs.push({ service: service, kind: "web", url: service.url, brands: service.brands });
      if (service.extra) jobs.push({ service: service, kind: "region", url: service.extra, brands: service.brands });
    });
    var responses = new Array(jobs.length), next = 0;
    function probe(job) {
      return new Promise(function (resolve) {
        var started = Date.now(), finished = false;
        function finish(response) {
          if (finished) return;
          finished = true;
          response = response || {};
          var verdict = classify(job, response);
          resolve({ kind: job.kind, url: job.url, state: verdict.state, message: verdict.message,
            detail: verdict.detail, status: Number(response.status) || null, duration_ms: Date.now() - started });
        }
        try { options.request(job.url, timeoutMs, options.policy || "", finish); }
        catch (error) { finish({ error: String(error) }); }
      });
    }
    function worker() {
      if (next >= jobs.length) return Promise.resolve();
      var index = next++;
      return probe(jobs[index]).then(function (response) { responses[index] = response; return worker(); });
    }
    var workers = [];
    for (var i = 0; i < Math.min(concurrency, jobs.length); i++) workers.push(worker());
    return Promise.all(workers).then(function () {
      return services.map(function (service) {
        var probes = responses.filter(function (_, index) { return jobs[index].service.id === service.id; });
        var web = probes[0], region = probes[1], chosen = web, message = web.message;
        var blocked = probes.filter(function (p) { return p.state === "region_blocked"; })[0];
        if (blocked) { chosen = blocked; message = blocked.message; }
        else if (region && region.state === "region_probe_no_error") {
          chosen = region;
          message = region.message + "；" + web.message.replace(/^[^ ]+ /, "");
        }
        return { id: service.id, name: service.name, state: chosen.state, message: message, probes: probes };
      });
    });
  }
  function panel(results, options) {
    var route = options.policy ? "指定策略：" + options.policy : "路径：Surge 当前分流规则";
    return {
      title: "AI 服务检测 · " + results.length + " 项",
      content: route + "\n" + results.map(function (item) { return item.name + "  " + item.message; }).join("\n") +
        "\n仅检测入口与明确限制；网页可达不等于完整解锁。",
      icon: options.icon || "brain.head.profile", "icon-color": options["icon-color"] || "#2E7D32"
    };
  }
  var api = { version: VERSION, services: SERVICES, parseArguments: parseArguments, classify: classify,
    selectServices: selectServices, checkAll: checkAll, panel: panel };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof $httpClient !== "undefined" && typeof $done === "function") {
    var args = parseArguments(typeof $argument === "undefined" ? "" : $argument);
    if (/^none$/i.test(args.policy || "")) args.policy = "";
    var seconds = Number(args.timeout);
    if (!isFinite(seconds) || seconds < 3 || seconds > 10) seconds = 6;
    var options = {
      services: args.services || "all", policy: args.policy || "", timeoutMs: seconds * 1000,
      request: function (url, timeoutMs, policy, callback) {
        var request = { url: url, timeout: timeoutMs / 1000, "auto-redirect": false, "auto-cookie": false,
          headers: { Accept: "text/html,application/json;q=0.9,*/*;q=0.8", "User-Agent": "Surge-AI-Service-Check/1.0" } };
        if (policy) request.policy = policy;
        $httpClient.get(request, function (error, response, body) {
          callback({ error: error ? String(error) : "", status: response && response.status,
            headers: response && response.headers, body: body || "" });
        });
      }
    };
    function fail(error) {
      $done({ title: "AI 服务检测", content: "检测未完成：" + String(error), icon: "exclamationmark.triangle" });
    }
    try { checkAll(options).then(function (results) { $done(panel(results, args)); }, fail); }
    catch (error) { fail(error); }
  }
})();

