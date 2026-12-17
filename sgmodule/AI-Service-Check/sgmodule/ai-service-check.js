/* AI-Service-Check 3.1.0 | Compact, evidence-based Surge panel. */
(function () {
  "use strict";

  var VERSION = "3.1.0";
  var REGION_DATA = {"policies":{"chatgpt":{"checked":"2026-12-08","source":"https://help.openai.com/en/articles/7947663-chatgpt-supported-countries","countries":"AD AE AF AG AL AM AO AR AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BR BS BT BW BZ CA CD CF CG CH CI CL CM CO CR CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FO FR GA GB GD GE GF GH GL GM GN GP GQ GR GT GW GY HN HR HT HU ID IE IL IN IQ IS IT JM JO JP KE KG KH KI KM KN KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MQ MR MT MU MV MW MX MY MZ NA NC NE NG NI NL NO NP NR NZ OM PA PE PF PG PH PK PL PM PS PT PW PY QA RE RO RS RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SZ TD TF TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VN VU WF WS YE YT ZA ZM ZW","method":"supported-country-list"},"claude":{"checked":"2026-12-08","source":"https://www.anthropic.com/supported-countries","countries":"AD AE AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BZ CA CD CF CG CH CI CL CM CO CR CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HN HR HT HU ID IE IL IN IQ IS IT JM JO JP KE KG KH KI KM KN KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MN MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PS PT PW PY QA RO RS RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VN VU WS ZA ZM ZW","method":"supported-country-list","dependencies":{"AS":"US","GU":"US","MP":"US","PR":"US","VI":"US","UM":"US","AI":"GB","BM":"GB","IO":"GB","VG":"GB","KY":"GB","FK":"GB","GI":"GB","MS":"GB","PN":"GB","SH":"GB","TC":"GB","GG":"GB","JE":"GB","IM":"GB","AX":"FI","FO":"DK","GL":"DK","AW":"NL","BQ":"NL","CW":"NL","SX":"NL","GF":"FR","PF":"FR","TF":"FR","GP":"FR","MQ":"FR","YT":"FR","NC":"FR","RE":"FR","BL":"FR","MF":"FR","PM":"FR","WF":"FR","CX":"AU","CC":"AU","NF":"AU","CK":"NZ","NU":"NZ","TK":"NZ","SJ":"NO"}},"gemini":{"checked":"2026-12-08","source":"https://support.google.com/gemini/answer/13575153?hl=en","countries":"AD AE AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BZ CA CC CD CF CG CH CI CK CL CM CO CR CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IS IT JE JM JO JP KE KG KH KI KM KN KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW","method":"supported-country-list","conditional":{"CN":"官方地区表标注仅 Workspace"}}},"names":{"AW":"阿鲁巴","AF":"阿富汗","AO":"安哥拉","AI":"安圭拉","AX":"奥兰群岛","AL":"阿尔巴尼亚","AD":"安道尔","AE":"阿拉伯联合酋长国","AR":"阿根廷","AM":"亚美尼亚","AS":"美属萨摩亚","AQ":"南极洲","TF":"法属南部领地","AG":"安提瓜和巴布达","AU":"澳大利亚","AT":"奥地利","AZ":"阿塞拜疆","BI":"布隆迪","BE":"比利时","BJ":"贝宁","BF":"布基纳法索","BD":"孟加拉国","BG":"保加利亚","BH":"巴林","BS":"巴哈马","BA":"波斯尼亚和黑塞哥维那","BL":"圣巴泰勒米","SH":"圣赫勒拿","BY":"白俄罗斯","BZ":"伯利兹","BM":"百慕大","BO":"玻利维亚","BQ":"荷属加勒比区","BR":"巴西","BB":"巴巴多斯","BN":"文莱","BT":"不丹","BV":"布韦岛","BW":"博茨瓦纳","CF":"中非共和国","CA":"加拿大","CC":"科科斯（基林）群岛","CH":"瑞士","CL":"智利","CN":"中国","CI":"科特迪瓦","CM":"喀麦隆","CD":"刚果（金）","CG":"刚果（布）","CK":"库克群岛","CO":"哥伦比亚","KM":"科摩罗","CV":"佛得角","CR":"哥斯达黎加","CU":"古巴","CW":"库拉索","CX":"圣诞岛","KY":"开曼群岛","CY":"塞浦路斯","CZ":"捷克","DE":"德国","DJ":"吉布提","DM":"多米尼克","DK":"丹麦","DO":"多米尼加共和国","DZ":"阿尔及利亚","EC":"厄瓜多尔","EG":"埃及","ER":"厄立特里亚","EH":"西撒哈拉","ES":"西班牙","EE":"爱沙尼亚","ET":"埃塞俄比亚","FI":"芬兰","FJ":"斐济","FK":"福克兰群岛","FR":"法国","FO":"法罗群岛","FM":"密克罗尼西亚","GA":"加蓬","GB":"英国","GE":"格鲁吉亚","GG":"根西岛","GH":"加纳","GI":"直布罗陀","GN":"几内亚","GP":"瓜德罗普","GM":"冈比亚","GW":"几内亚比绍","GQ":"赤道几内亚","GR":"希腊","GD":"格林纳达","GL":"格陵兰","GT":"危地马拉","GF":"法属圭亚那","GU":"关岛","GY":"圭亚那","HK":"中国香港特别行政区","HM":"赫德岛和麦克唐纳群岛","HN":"洪都拉斯","HR":"克罗地亚","HT":"海地","HU":"匈牙利","ID":"印度尼西亚","IM":"马恩岛","IN":"印度","IO":"英属印度洋领地","IE":"爱尔兰","IR":"伊朗","IQ":"伊拉克","IS":"冰岛","IL":"以色列","IT":"意大利","JM":"牙买加","JE":"泽西岛","JO":"约旦","JP":"日本","KZ":"哈萨克斯坦","KE":"肯尼亚","KG":"吉尔吉斯斯坦","KH":"柬埔寨","KI":"基里巴斯","KN":"圣基茨和尼维斯","KR":"韩国","XK":"科索沃","KW":"科威特","LA":"老挝","LB":"黎巴嫩","LR":"利比里亚","LY":"利比亚","LC":"圣卢西亚","LI":"列支敦士登","LK":"斯里兰卡","LS":"莱索托","LT":"立陶宛","LU":"卢森堡","LV":"拉脱维亚","MO":"中国澳门特别行政区","MF":"法属圣马丁","MA":"摩洛哥","MC":"摩纳哥","MD":"摩尔多瓦","MG":"马达加斯加","MV":"马尔代夫","MX":"墨西哥","MH":"马绍尔群岛","MK":"北马其顿","ML":"马里","MT":"马耳他","MM":"缅甸","ME":"黑山","MN":"蒙古","MP":"北马里亚纳群岛","MZ":"莫桑比克","MR":"毛里塔尼亚","MS":"蒙特塞拉特","MQ":"马提尼克","MU":"毛里求斯","MW":"马拉维","MY":"马来西亚","YT":"马约特","NA":"纳米比亚","NC":"新喀里多尼亚","NE":"尼日尔","NF":"诺福克岛","NG":"尼日利亚","NI":"尼加拉瓜","NU":"纽埃","NL":"荷兰","NO":"挪威","NP":"尼泊尔","NR":"瑙鲁","NZ":"新西兰","OM":"阿曼","PK":"巴基斯坦","PA":"巴拿马","PN":"皮特凯恩群岛","PE":"秘鲁","PH":"菲律宾","PW":"帕劳","PG":"巴布亚新几内亚","PL":"波兰","PR":"波多黎各","KP":"朝鲜","PT":"葡萄牙","PY":"巴拉圭","PS":"巴勒斯坦领土","PF":"法属波利尼西亚","QA":"卡塔尔","RE":"留尼汪","RO":"罗马尼亚","RU":"俄罗斯","RW":"卢旺达","SA":"沙特阿拉伯","SD":"苏丹","SN":"塞内加尔","SG":"新加坡","GS":"南乔治亚和南桑威奇群岛","SJ":"斯瓦尔巴和扬马延","SB":"所罗门群岛","SL":"塞拉利昂","SV":"萨尔瓦多","SM":"圣马力诺","SO":"索马里","PM":"圣皮埃尔和密克隆群岛","RS":"塞尔维亚","SS":"南苏丹","ST":"圣多美和普林西比","SR":"苏里南","SK":"斯洛伐克","SI":"斯洛文尼亚","SE":"瑞典","SZ":"斯威士兰","SX":"荷属圣马丁","SC":"塞舌尔","SY":"叙利亚","TC":"特克斯和凯科斯群岛","TD":"乍得","TG":"多哥","TH":"泰国","TJ":"塔吉克斯坦","TK":"托克劳","TM":"土库曼斯坦","TL":"东帝汶","TO":"汤加","TT":"特立尼达和多巴哥","TN":"突尼斯","TR":"土耳其","TV":"图瓦卢","TW":"台湾","TZ":"坦桑尼亚","UG":"乌干达","UA":"乌克兰","UM":"美国本土外小岛屿","UY":"乌拉圭","US":"美国","UZ":"乌兹别克斯坦","VA":"梵蒂冈","VC":"圣文森特和格林纳丁斯","VE":"委内瑞拉","VG":"英属维尔京群岛","VI":"美属维尔京群岛","VN":"越南","VU":"瓦努阿图","WF":"瓦利斯和富图纳","WS":"萨摩亚","YE":"也门","ZA":"南非","ZM":"赞比亚","ZW":"津巴布韦"},"iso3":{"ABW":"AW","AFG":"AF","AGO":"AO","AIA":"AI","ALA":"AX","ALB":"AL","AND":"AD","ARE":"AE","ARG":"AR","ARM":"AM","ASM":"AS","ATA":"AQ","ATF":"TF","ATG":"AG","AUS":"AU","AUT":"AT","AZE":"AZ","BDI":"BI","BEL":"BE","BEN":"BJ","BFA":"BF","BGD":"BD","BGR":"BG","BHR":"BH","BHS":"BS","BIH":"BA","BLM":"BL","SHN":"SH","BLR":"BY","BLZ":"BZ","BMU":"BM","BOL":"BO","BES":"BQ","BRA":"BR","BRB":"BB","BRN":"BN","BTN":"BT","BVT":"BV","BWA":"BW","CAF":"CF","CAN":"CA","CCK":"CC","CHE":"CH","CHL":"CL","CHN":"CN","CIV":"CI","CMR":"CM","COD":"CD","COG":"CG","COK":"CK","COL":"CO","COM":"KM","CPV":"CV","CRI":"CR","CUB":"CU","CUW":"CW","CXR":"CX","CYM":"KY","CYP":"CY","CZE":"CZ","DEU":"DE","DJI":"DJ","DMA":"DM","DNK":"DK","DOM":"DO","DZA":"DZ","ECU":"EC","EGY":"EG","ERI":"ER","ESH":"EH","ESP":"ES","EST":"EE","ETH":"ET","FIN":"FI","FJI":"FJ","FLK":"FK","FRA":"FR","FRO":"FO","FSM":"FM","GAB":"GA","GBR":"GB","GEO":"GE","GGY":"GG","GHA":"GH","GIB":"GI","GIN":"GN","GLP":"GP","GMB":"GM","GNB":"GW","GNQ":"GQ","GRC":"GR","GRD":"GD","GRL":"GL","GTM":"GT","GUF":"GF","GUM":"GU","GUY":"GY","HKG":"HK","HMD":"HM","HND":"HN","HRV":"HR","HTI":"HT","HUN":"HU","IDN":"ID","IMN":"IM","IND":"IN","IOT":"IO","IRL":"IE","IRN":"IR","IRQ":"IQ","ISL":"IS","ISR":"IL","ITA":"IT","JAM":"JM","JEY":"JE","JOR":"JO","JPN":"JP","KAZ":"KZ","KEN":"KE","KGZ":"KG","KHM":"KH","KIR":"KI","KNA":"KN","KOR":"KR","UNK":"XK","KWT":"KW","LAO":"LA","LBN":"LB","LBR":"LR","LBY":"LY","LCA":"LC","LIE":"LI","LKA":"LK","LSO":"LS","LTU":"LT","LUX":"LU","LVA":"LV","MAC":"MO","MAF":"MF","MAR":"MA","MCO":"MC","MDA":"MD","MDG":"MG","MDV":"MV","MEX":"MX","MHL":"MH","MKD":"MK","MLI":"ML","MLT":"MT","MMR":"MM","MNE":"ME","MNG":"MN","MNP":"MP","MOZ":"MZ","MRT":"MR","MSR":"MS","MTQ":"MQ","MUS":"MU","MWI":"MW","MYS":"MY","MYT":"YT","NAM":"NA","NCL":"NC","NER":"NE","NFK":"NF","NGA":"NG","NIC":"NI","NIU":"NU","NLD":"NL","NOR":"NO","NPL":"NP","NRU":"NR","NZL":"NZ","OMN":"OM","PAK":"PK","PAN":"PA","PCN":"PN","PER":"PE","PHL":"PH","PLW":"PW","PNG":"PG","POL":"PL","PRI":"PR","PRK":"KP","PRT":"PT","PRY":"PY","PSE":"PS","PYF":"PF","QAT":"QA","REU":"RE","ROU":"RO","RUS":"RU","RWA":"RW","SAU":"SA","SDN":"SD","SEN":"SN","SGP":"SG","SGS":"GS","SJM":"SJ","SLB":"SB","SLE":"SL","SLV":"SV","SMR":"SM","SOM":"SO","SPM":"PM","SRB":"RS","SSD":"SS","STP":"ST","SUR":"SR","SVK":"SK","SVN":"SI","SWE":"SE","SWZ":"SZ","SXM":"SX","SYC":"SC","SYR":"SY","TCA":"TC","TCD":"TD","TGO":"TG","THA":"TH","TJK":"TJ","TKL":"TK","TKM":"TM","TLS":"TL","TON":"TO","TTO":"TT","TUN":"TN","TUR":"TR","TUV":"TV","TWN":"TW","TZA":"TZ","UGA":"UG","UKR":"UA","UMI":"UM","URY":"UY","USA":"US","UZB":"UZ","VAT":"VA","VCT":"VC","VEN":"VE","VGB":"VG","VIR":"VI","VNM":"VN","VUT":"VU","WLF":"WF","WSM":"WS","YEM":"YE","ZAF":"ZA","ZMB":"ZM","ZWE":"ZW"}};
  var SERVICES = [
    { id: "chatgpt", name: "ChatGPT", url: "https://chatgpt.com/", brands: ["chatgpt", "openai"], legacy: "https://chat.openai.com/cdn-cgi/trace" },
    { id: "claude", name: "Claude", url: "https://claude.ai/", brands: ["claude", "anthropic"] },
    { id: "gemini", name: "Gemini", url: "https://gemini.google.com/", brands: ["gemini"] },
    { id: "copilot", name: "Copilot", url: "https://copilot.microsoft.com/", brands: ["copilot"] },
    { id: "perplexity", name: "Perplexity", url: "https://www.perplexity.ai/", brands: ["perplexity"] },
    { id: "grok", name: "Grok", url: "https://grok.com/", brands: ["grok"] },
    { id: "deepseek", name: "DeepSeek", url: "https://chat.deepseek.com/", brands: ["deepseek", "深度求索"] },
    { id: "kimi", name: "Kimi", url: "https://www.kimi.com/", brands: ["kimi"] },
    { id: "qwen", name: "Qwen", url: "https://www.qianwen.com/", brands: ["qwen", "千问", "通义"] },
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
    network_error: "⚪ 连接失败", server_error: "🟠 服务异常", http_error: "🟠 HTTP 异常",
    trace_region: "地区已识别", trace_unavailable: "地区探针未返回有效信息"
  };
  var GROUPS = [{ id: "international", name: "国际AI" }, { id: "domestic", name: "国内AI" }];
  var EGRESS_PROBES = [
    { url: "https://myip.ipip.net/json", provider: "ipip" },
    { url: "https://api.country.is/", provider: "country-is" }
  ];
  SERVICES.forEach(function (service) {
    service.category = ["deepseek", "kimi", "qwen", "doubao"].indexOf(service.id) >= 0 ? "domestic" : "international";
    if (["gemini", "copilot", "meta"].indexOf(service.id) < 0) {
      service.trace = service.url.replace(/^(https?:\/\/[^/]+).*$/, "$1") + "/cdn-cgi/trace";
    }
  });

  function host(url) {
    var match = /^https?:\/\/([^/:?#]+)/i.exec(url || "");
    return match ? match[1].toLowerCase() : "";
  }
  function country(code) {
    code = String(code || "").toUpperCase();
    if (!Object.prototype.hasOwnProperty.call(REGION_DATA.names, code)) return null;
    return { country: code, name: REGION_DATA.names[code],
      flag: String.fromCodePoint(127397 + code.charCodeAt(0), 127397 + code.charCodeAt(1)) };
  }
  function formatRegion(region) {
    return region ? region.flag + "·" + region.country : "地区未知";
  }
  function normalizePolicy(value) { return /^none$/i.test(value || "") ? "" : String(value || ""); }
  function domesticPolicy(options) {
    return normalizePolicy(options.policy) || normalizePolicy(options.domesticPolicy === undefined ? "DIRECT" : options.domesticPolicy);
  }
  function parseEgress(response, probe, policy) {
    if (!response || response.error || Number(response.status) !== 200) return null;
    var data, region = null;
    try { data = JSON.parse(String(response.body || "")); } catch (_) { return null; }
    if (!data || typeof data !== "object") return null;
    if (probe.provider === "ipip" && data.ret === "ok" && data.data &&
        /^[0-9a-f:.]+$/i.test(data.data.ip || "") && /[.:]/.test(data.data.ip || "") &&
        Array.isArray(data.data.location)) {
      var name = data.data.location[0];
      // This provider uses country names. Do not assume DIRECT means China.
      var known = { "中国": "CN", "中国香港": "HK", "中国澳门": "MO", "中国台湾": "TW" };
      var code = name === "中国" && { "香港": "HK", "澳门": "MO", "台湾": "TW" }[data.data.location[1]] || known[name];
      if (!code) Object.keys(REGION_DATA.names).some(function (key) {
        if (REGION_DATA.names[key] !== name) return false;
        code = key; return true;
      });
      region = country(code);
    } else if (probe.provider === "country-is" && /^[0-9a-f:.]+$/i.test(data.ip || "") && /[.:]/.test(data.ip || "")) {
      region = country(data.country);
    }
    if (region) {
      region.source = probe.url; region.domain = host(probe.url);
      region.method = "policy-egress-" + probe.provider; region.policy = policy;
    }
    return region;
  }
  var STATUS = {
    ok: "可达", auth_required: "登录", challenge: "验证", forbidden: "拒绝",
    region_blocked: "受限", unsupported: "受限", conditional: "条件",
    rate_limited: "限流", redirect: "跳转", unconfirmed: "待查",
    timeout: "超时", network_error: "失败", server_error: "异常", http_error: "异常"
  };
  function verdict(item) {
    var access = item.access_state;
    if (access !== "reachable" && access !== "auth_required") return STATUS[access] ? access : "unconfirmed";
    var support = item.region_support.state;
    if (!item.legacy_only && (support === "unsupported" || support === "conditional")) return support;
    return access === "auth_required" ? access : "ok";
  }
  function shortName(item) { return item.id === "mistral" ? "Mistral" : item.name; }
  function regionLabel(item) {
    if (!item.region) return "—";
    var code = item.region.country;
    if (item.legacy_only) return "旧 " + code;
    if (item.region_mismatch) return code + " / 旧 " + item.legacy_region.country;
    return item.region_fallback ? "≈" + code : code;
  }
  function rowSuffix(item) {
    var state = verdict(item);
    if (state === "forbidden") return " (403)";
    if ((state === "http_error" || state === "server_error") && item.probes[0].status) return " (" + item.probes[0].status + ")";
    return "";
  }
  function rowPrefix(item) {
    // Reserve approximately two ems for the region in iOS's proportional font.
    var label = regionLabel(item);
    if (label === "—") label = "\u2002—\u2002";
    else if (label.length === 2) label += "\u2002\u2009";
    return STATUS[verdict(item)] + "　" + label + "   ";
  }
  function formatLine(item) {
    return rowPrefix(item) + shortName(item) + rowSuffix(item);
  }
  function parseTrace(response, url) {
    if (!response || response.error || !(Number(response.status) >= 200 && Number(response.status) < 300)) return null;
    var body = String(response.body || "");
    if (body.length > 16384 || /[<>]/.test(body)) return null;
    var values = {};
    body.split(/\r?\n/).forEach(function (line) {
      var match = /^([a-z_]+)=([^\r\n]*)$/.exec(line);
      if (match) values[match[1]] = match[2];
    });
    if (!values.h || values.h.toLowerCase() !== host(url) || !/^[0-9a-f:.]+$/i.test(values.ip || "") || !/[.:]/.test(values.ip || "")) return null;
    var region = country(values.loc);
    if (!region) return null;
    region.source = url;
    region.domain = host(url);
    region.method = "same-host-cloudflare-trace";
    return region;
  }
  // Read JSON arrays without evaluating scripts from a remote page.
  function jsonArrayAt(text, start) {
    if (text.charAt(start) !== "[") return null;
    var depth = 0, quoted = false, escaped = false;
    for (var i = start; i < text.length; i++) {
      var c = text.charAt(i);
      if (quoted) {
        if (escaped) escaped = false;
        else if (c === "\\") escaped = true;
        else if (c === '"') quoted = false;
      } else if (c === '"') quoted = true;
      else if (c === "[") depth++;
      else if (c === "]" && --depth === 0) {
        try { return JSON.parse(text.slice(start, i + 1)); } catch (_) { return null; }
      }
    }
    return null;
  }
  function pageRegion(service, response) {
    if (!response || response.error || !(Number(response.status) >= 200 && Number(response.status) < 300)) return null;
    var body = String(response.body || ""), region = null, method = "";
    if (service.id === "gemini") {
      var marker = /(?:this\.|window\.)gbar_\s*=\s*\{\s*CONFIG\s*:\s*/.exec(body);
      var config = marker && jsonArrayAt(body, marker.index + marker[0].length);
      var row = config && config[0] && config[0][0];
      if (row && row[1] === "www.gstatic.com" && /^[A-Z]{3}$/.test(row[19] || "")) {
        region = country(REGION_DATA.iso3[row[19]]);
        method = "gemini-page-gbar-country";
      }
    } else if (service.id === "copilot") {
      var match = /(?:["']?RevIpCC["']?)\s*:\s*["']([a-z]{2})["']/i.exec(body);
      if (match) { region = country(match[1]); method = "copilot-page-RevIpCC"; }
    }
    if (region) { region.source = service.url; region.domain = host(service.url); region.method = method; }
    return region;
  }
  function regionSupport(serviceId, region) {
    var policy = REGION_DATA.policies[serviceId];
    if (!region || !policy) return { state: "unknown", source: "", checked: "" };
    if (policy.conditional && policy.conditional[region.country]) {
      return { state: "conditional", source: policy.source, checked: policy.checked, detail: policy.conditional[region.country] };
    }
    var code = region.country;
    if (policy.dependencies && policy.dependencies[code]) code = policy.dependencies[code];
    return { state: policy.countries.split(" ").indexOf(code) >= 0 ? "supported" : "unsupported",
      source: policy.source, checked: policy.checked };
  }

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
  // Follow only public, canonical landing pages. Don't replay query strings or auth redirects.
  function landingPage(job, location) {
    if (job.kind !== "web") return "";
    if (job.service.id === "copilot" && /^https:\/\/copilot\.com\/?$/i.test(location)) return "https://copilot.com/";
    if (job.service.id === "gemini" && /^(?:https:\/\/gemini\.google\.com)?\/app\/?$/i.test(location)) return "https://gemini.google.com/app";
    return "";
  }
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
      if (/^https:\/\/(?:www\.)?google\.com\/sorry(?:[/?#]|$)/i.test(location)) {
        return result("challenge", "Google 要求验证，未继续访问验证页");
      }
      if (/^(?:https:\/\/[a-z0-9.-]+)?\/(?:login|signin|sign-in)(?:[/?#]|$)|^https:\/\/(?:accounts\.google\.com|login\.microsoftonline\.com|login\.live\.com)(?:[/?#]|$)/i.test(location)) {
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
    if (!value || String(value).toLowerCase() === "all") return SERVICES.slice();
    var names = value.toLowerCase().split(/[|,]/).filter(Boolean);
    var unknown = names.filter(function (name) { return !SERVICES.some(function (s) { return s.id === name; }); });
    if (unknown.length) throw new Error("未知服务 ID：" + unknown.join("、"));
    var selected = SERVICES.filter(function (s) { return names.indexOf(s.id) >= 0; });
    if (!selected.length) throw new Error("至少选择一项服务");
    return selected;
  }
  function checkAll(options) {
    var services = selectServices(options.services), jobs = [];
    var fallbackPolicy = domesticPolicy(options), fallbackProbes = [];
    var timeoutMs = options.timeoutMs || 6000, concurrency = Math.max(1, Math.min(4, options.concurrency || 4));
    services.forEach(function (service) {
      jobs.push({ service: service, kind: "web", url: service.url, brands: service.brands });
      if (service.trace) jobs.push({ service: service, kind: "trace", url: service.trace });
      if (service.legacy) jobs.push({ service: service, kind: "legacy_trace", url: service.legacy });
    });
    // Keep the web response first per service and prioritize it across all services.
    jobs = jobs.filter(function (job) { return job.kind === "web"; })
      .concat(jobs.filter(function (job) { return job.kind !== "web"; }));
    var responses = new Array(jobs.length), next = 0;
    var deadline = Date.now() + (options.budgetMs || 22000);
    function probe(job) {
      return new Promise(function (resolve) {
        var started = Date.now(), finished = false, timer = null;
        var limit = Math.min(deadline - started, job.kind === "web" ? timeoutMs : Math.min(timeoutMs, 3000));
        function finish(response, responseUrl) {
          if (finished) return;
          finished = true;
          if (timer !== null && typeof clearTimeout === "function") clearTimeout(timer);
          response = response || {};
          var verdict = job.kind === "web" ? classify(job, response) : null;
          var region = job.kind === "web" ? pageRegion(job.service, response) :
            job.kind === "egress" ? parseEgress(response, job, fallbackPolicy) : parseTrace(response, responseUrl || job.url);
          if (region && job.kind === "web" && responseUrl) {
            region.source = responseUrl;
            region.domain = host(responseUrl);
          }
          if (job.kind !== "web") verdict = result(region ? "trace_region" : "trace_unavailable", region ? formatRegion(region) : (response.error || "该域名未返回可验证的地区信息"));
          resolve({ kind: job.kind, url: responseUrl || job.url, requested_url: job.url, state: verdict.state, message: verdict.message,
            detail: verdict.detail, region: region, policy: job.kind === "egress" || job.service.category === "domestic" ? fallbackPolicy : normalizePolicy(options.policy),
            status: Number(response.status) || null, duration_ms: Date.now() - started });
        }
        if (limit <= 0) { finish({ error: "timeout" }); return; }
        if (typeof setTimeout === "function") timer = setTimeout(function () { finish({ error: "timeout" }); }, limit);
        function dispatch(url, redirects) {
          var answered = false;
          var policy = job.kind === "egress" || job.service.category === "domestic" ? fallbackPolicy : normalizePolicy(options.policy);
          try { options.request(url, redirects === 0 ? limit : Math.max(1, limit - (Date.now() - started)), policy, function (response) {
            if (finished || answered) return;
            answered = true;
            var location = response && header(response.headers, "location");
            if (!redirects && response && !response.error && [301, 302, 303, 307, 308].indexOf(Number(response.status)) >= 0) {
              var landing = landingPage(job, location);
              if (landing && Date.now() - started < limit) { dispatch(landing, 1); return; }
            }
            finish(response, url);
          }); } catch (error) { finish({ error: String(error) }, url); }
        }
        dispatch(job.url, 0);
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
      var needsFallback = fallbackPolicy && services.some(function (service) {
        return service.category === "domestic" && !responses.some(function (response, index) {
          return jobs[index].service.id === service.id && response.region;
        });
      });
      function fallback(index) {
        if (!needsFallback || index >= EGRESS_PROBES.length) return Promise.resolve();
        var entry = EGRESS_PROBES[index];
        return probe({ kind: "egress", url: entry.url, provider: entry.provider }).then(function (response) {
          fallbackProbes.push(response);
          return response.region ? undefined : fallback(index + 1);
        });
      }
      return fallback(0);
    }).then(function () {
      return services.map(function (service) {
        var probes = responses.filter(function (_, index) { return jobs[index].service.id === service.id; });
        var web = probes[0];
        var sameHost = probes.filter(function (p) { return p.kind !== "legacy_trace" && p.region; })[0];
        var legacy = probes.filter(function (p) { return p.kind === "legacy_trace" && p.region; })[0];
        var region = sameHost ? sameHost.region : null;
        var fallback = service.category === "domestic" && fallbackProbes.filter(function (p) { return p.region; })[0];
        if (!region && service.category === "domestic") probes = probes.concat(fallbackProbes);
        if (!region && fallback) region = fallback.region;
        var legacyOnly = !region && !!legacy;
        // A legacy-domain result stays labelled; never silently claim it is the modern domain's exit.
        if (legacyOnly) region = legacy.region;
        var support = regionSupport(service.id, region), state = web.state;
        if (!legacyOnly && support.state !== "unknown") state = "region_" + support.state;
        if (web.state === "region_blocked") state = "region_blocked";
        var item = { id: service.id, name: service.name, category: service.category, state: state,
          region: region, region_support: support, access_state: web.state,
          region_fallback: !!(region && !sameHost && fallback),
          legacy_region: legacy ? legacy.region : null, legacy_only: legacyOnly,
          region_mismatch: !!(sameHost && legacy && sameHost.region.country !== legacy.region.country), probes: probes };
        item.message = formatLine(item);
        return item;
      });
    });
  }
  // Short runs of names fit Surge's proportional font without tab stops or emoji columns.
  function compactRows(items) {
    var buckets = [];
    items.forEach(function (item) {
      var prefix = rowPrefix(item), suffix = rowSuffix(item);
      var key = [verdict(item), item.category, prefix, suffix].join("|");
      var bucket = buckets.filter(function (b) { return b.key === key; })[0];
      if (!bucket) {
        bucket = { key: key, prefix: prefix, suffix: suffix, names: [] };
        buckets.push(bucket);
      }
      bucket.names.push(shortName(item));
    });
    var lines = [];
    buckets.forEach(function (bucket) {
      var names = bucket.names;
      for (var i = 0; i < names.length;) {
        var pair = names.slice(i, i + 2).join(" · ");
        if (i + 1 < names.length && pair.length + bucket.suffix.length <= 20) {
          lines.push(bucket.prefix + pair + bucket.suffix);
          i += 2;
        } else lines.push(bucket.prefix + names[i++] + bucket.suffix);
      }
    });
    return lines.join("\n");
  }
  function panel(results, options) {
    options = options || {};
    var good = results.filter(function (item) { return verdict(item) === "ok"; });
    var sections;
    if (options.layout === "detail") {
      sections = GROUPS.map(function (group) {
        var entries = results.filter(function (item) { return item.category === group.id; });
        var policy = group.id === "domestic" ? domesticPolicy(options) : normalizePolicy(options.policy);
        return entries.length ? group.name + "  ·  " + (policy || "按分流") + "\n" +
          entries.map(formatLine).join("\n") : "";
      });
    } else {
      var other = [];
      Object.keys(STATUS).slice(1).forEach(function (state) {
        other = other.concat(results.filter(function (item) { return verdict(item) === state; }));
      });
      sections = [compactRows(good), compactRows(other)];
    }
    var allGood = results.length > 0 && good.length === results.length;
    return {
      title: "AI 服务  ·  " + good.length + "/" + results.length + " 可达",
      content: sections.filter(Boolean).join("\n\n"),
      icon: options.icon || "sparkles",
      "icon-color": options["icon-color"] || (allGood ? "#0D9488" : good.length ? "#5856D6" : "#D97706")
    };
  }
  var api = { version: VERSION, services: SERVICES, parseArguments: parseArguments, classify: classify,
    selectServices: selectServices, checkAll: checkAll, panel: panel, parseTrace: parseTrace,
    pageRegion: pageRegion, regionSupport: regionSupport, formatRegion: formatRegion, formatLine: formatLine,
    parseEgress: parseEgress, groups: GROUPS, regionData: REGION_DATA };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof $httpClient !== "undefined" && typeof $done === "function") {
    var args = parseArguments(typeof $argument === "undefined" ? "" : $argument);
    if (/^none$/i.test(args.policy || "")) args.policy = "";
    var seconds = Number(args.timeout);
    if (!isFinite(seconds) || seconds < 3 || seconds > 8) seconds = 6;
    var options = {
      services: args.services || "all", policy: args.policy || "",
      domesticPolicy: args.domestic_policy === undefined ? "DIRECT" : args.domestic_policy, timeoutMs: seconds * 1000,
      request: function (url, timeoutMs, policy, callback) {
        var request = { url: url, timeout: timeoutMs / 1000, "auto-redirect": false, "auto-cookie": false,
          headers: { Accept: "text/html,application/json;q=0.9,*/*;q=0.8", "Cache-Control": "no-cache",
            "User-Agent": /\/cdn-cgi\/trace(?:\?|$)/.test(url) ? "Surge-AI-Service-Check/3.1" : "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36" } };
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
    try { checkAll(options).then(function (results) { $done(panel(results, { policy: options.policy, domesticPolicy: options.domesticPolicy, layout: args.layout, icon: args.icon, "icon-color": args["icon-color"] })); }, fail); }
    catch (error) { fail(error); }
  }
})();

