"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const checker=require("../ai-service-check.js");
const source=fs.readFileSync(path.join(__dirname,"..","ai-service-check.js"),"utf8");
const moduleText=fs.readFileSync(path.join(__dirname,"..","AI-Service-Check.sgmodule"),"utf8");
const cases=[];
function response(status,body,headers){return {status,body:body||"",headers:headers||{}};}
function trace(host,code,colo){return response(200,"h="+host+"\nip=203.0.113.10\nts=123456\nloc="+code+"\ncolo="+(colo||"LAX")+"\nwarp=off\n");}
function gemini(code){const row=[];row[1]="www.gstatic.com";row[19]=code;return response(200,'<title>Google Gemini</title><script>;this.gbar_={CONFIG:'+JSON.stringify([[row]])+',};</script>');}
const ipipUrl="https://myip.ipip.net/json",countryUrl="https://api.country.is/";
function ipip(name,province){return response(200,JSON.stringify({ret:"ok",data:{ip:"203.0.113.10",location:[name,province||"","","",""]}}));}
function transport(routes,overrides,record){
  return function(url,timeout,policy,callback){
    if(record)record.push({url,timeout,policy});
    const parsed=new URL(url),service=checker.services.find(s=>new URL(s.url).hostname===parsed.hostname);
    let answer;
    if(overrides&&Object.prototype.hasOwnProperty.call(overrides,url))answer=overrides[url];
    else if(url===ipipUrl)answer=ipip("中国");
    else if(url===countryUrl)answer=response(200,'{"ip":"203.0.113.10","country":"CN"}');
    else if(parsed.pathname==="/cdn-cgi/trace")answer=routes[parsed.hostname]?trace(parsed.hostname,routes[parsed.hostname]):response(404,"<title>Not found</title>");
    else if(service&&service.id==="gemini")answer=gemini("USA");
    else if(service&&service.id==="copilot")answer=response(200,'<title>Copilot</title><script>var x={RevIpCC:"us"};</script>');
    else answer=response(200,"<title>"+(service?service.brands[0]:"Unknown")+"</title>");
    callback(answer);
  };
}
function check(services,routes,overrides,extra){return checker.checkAll(Object.assign({services,timeoutMs:100,request:transport(routes||{},overrides)},extra||{}));}
function snapshot(scenario,results){cases.push({scenario,results:results.map(r=>({service:r.id,country:r.region&&r.region.country,state:r.state,access_state:r.access_state,legacy_only:r.legacy_only,region_mismatch:r.region_mismatch,message:r.message}))});}
function surge(argument,routes){
  return new Promise((resolve,reject)=>{
    const requests=[],timer=setTimeout(()=>reject(new Error("Surge adapter did not finish")),2000);let done=0;
    vm.runInNewContext(source,{$argument:argument,setTimeout,clearTimeout,
      $httpClient:{get(options,callback){requests.push(options);transport(routes)(options.url,options.timeout*1000,options.policy||"",r=>callback(r.error||null,{status:r.status,headers:r.headers||{}},r.body||""));}},
      $done(output){clearTimeout(timer);done++;try{assert.equal(done,1);resolve({output,requests});}catch(e){reject(e);}}
    },{filename:"ai-service-check.js"});
  });
}
async function main(){
  assert.equal(checker.version,"3.1.0");assert.equal(checker.services.length,12);
  assert.equal(checker.services.filter(s=>s.category==="international").length,8);
  assert.deepEqual(checker.services.filter(s=>s.category==="domestic").map(s=>s.id),["deepseek","kimi","qwen","doubao"]);
  assert.deepEqual(checker.parseArguments("policy=Proxy%20A&services=chatgpt%7Cclaude"),{policy:"Proxy A",services:"chatgpt|claude"});
  assert.throws(()=>checker.selectServices("unknown"),/未知服务/);
  const defaults={},declaration=/^#!arguments=(.+)$/m.exec(moduleText);assert.ok(declaration);
  declaration[1].trim().split(",").forEach(item=>{const i=item.indexOf(":");assert.ok(i>0&&item.slice(i+1).trim(),"empty module argument default");defaults[item.slice(0,i)]=item.slice(i+1);});
  const defaultArgument=/,argument=([^\r\n]+)/.exec(moduleText)[1].replace(/\{\{\{([^}]+)\}\}\}/g,(_,key)=>{assert.ok(Object.prototype.hasOwnProperty.call(defaults,key));return defaults[key];});
  assert.equal(defaults.policy,"none");
  assert.equal(defaults.domestic_policy,"DIRECT");
  const traceUrl="https://chatgpt.com/cdn-cgi/trace";
  assert.equal(checker.parseTrace(trace("chatgpt.com","JP","LAX"),traceUrl).country,"JP","loc, not CDN colo, determines the country");
  assert.equal(checker.parseTrace(trace("other.example","US"),traceUrl),null,"reject trace from a different host");
  assert.equal(checker.parseTrace(response(200,"<html>loc=US</html>"),traceUrl),null);
  assert.equal(checker.parseTrace(response(403,trace("chatgpt.com","US").body),traceUrl),null);
  assert.equal(checker.parseTrace(trace("chatgpt.com","XX"),traceUrl),null);
  assert.equal(checker.pageRegion(checker.services.find(s=>s.id==="gemini"),gemini("JPN")).country,"JP");
  assert.equal(checker.pageRegion(checker.services.find(s=>s.id==="gemini"),response(200,'<title>Google Gemini</title><div>USA</div>')),null,"UI text is not geolocation");
  assert.equal(checker.regionSupport("chatgpt",{country:"US"}).state,"supported");
  assert.equal(checker.regionSupport("chatgpt",{country:"CN"}).state,"unsupported");
  assert.equal(checker.regionSupport("claude",{country:"PR"}).state,"supported");
  assert.equal(checker.regionSupport("gemini",{country:"CN"}).state,"conditional");
  assert.equal(checker.regionSupport("grok",{country:"US"}).state,"unknown");
  assert.equal(checker.classify({},response(403,"Forbidden")).state,"forbidden");
  assert.equal(checker.classify({},response(429)).state,"rate_limited");
  assert.equal(checker.classify({},response(403,'{"error":{"code":"unsupported_country_region_territory"}}')).state,"region_blocked");
  assert.equal(checker.classify({},response(403,"<title>Just a moment...</title>")).state,"challenge");
  assert.equal(checker.classify({},response(302,"",{Location:"https://accounts.google.com/"})).state,"auth_required");
  const us=await check("chatgpt",{"chatgpt.com":"US","chat.openai.com":"US"});
  assert.equal(us[0].region.country,"US");assert.equal(us[0].state,"region_supported");assert.equal(us[0].message,"可达　US\u2002\u2009   ChatGPT");snapshot("ChatGPT 美国出口与精确行格式",us);
  const jp=await check("chatgpt",{"chatgpt.com":"JP","chat.openai.com":"JP"});
  assert.equal(jp[0].region.country,"JP");assert.equal(jp[0].message,"可达　JP\u2002\u2009   ChatGPT");snapshot("切换节点后 ChatGPT 日本出口",jp);
  const split=await check("chatgpt|claude",{"chatgpt.com":"US","chat.openai.com":"US","claude.ai":"SG"});
  assert.deepEqual(split.map(r=>r.region.country),["US","SG"]);snapshot("不同 AI 按分流分别走美国和新加坡",split);
  const china=await check("chatgpt",{"chatgpt.com":"CN","chat.openai.com":"CN"});assert.equal(china[0].state,"region_unsupported");snapshot("中国出口不在 ChatGPT 支持地区表",china);
  const unknown=await check("chatgpt",{});assert.equal(unknown[0].region,null);assert.equal(unknown[0].region_support.state,"unknown");assert.ok(unknown[0].message.includes("—"));snapshot("无有效地区时保持未知",unknown);
  const mismatch=await check("chatgpt",{"chatgpt.com":"US","chat.openai.com":"JP"});
  assert.equal(mismatch[0].region.country,"US");assert.equal(mismatch[0].legacy_region.country,"JP");assert.equal(mismatch[0].region_mismatch,true);assert.ok(checker.panel(mismatch,{}).content.includes("US / 旧 JP"));snapshot("ChatGPT 新旧域名出口不一致",mismatch);
  const legacy=await check("chatgpt",{"chat.openai.com":"SG"});assert.equal(legacy[0].legacy_only,true);assert.ok(legacy[0].message.includes("旧 SG"));snapshot("只有旧域名返回地区时显式标注",legacy);
  assert.ok(legacy[0].probes.every(p=>p.requested_url.startsWith("https://")));
  assert.equal(legacy[0].state,"reachable","old host must not determine region support for the current one");
  const redirected=await check("chatgpt",{},{"https://chat.openai.com/cdn-cgi/trace":response(302,"",{Location:"https://unrelated.example/cdn-cgi/trace"})});
  assert.equal(redirected[0].region,null,"do not switch to a different host to obtain a convenient country");
  const blocked=await check("chatgpt",{"chatgpt.com":"US"},{"https://chatgpt.com/":response(403,'{"error":{"code":"unsupported_country"}}')});assert.equal(blocked[0].state,"region_blocked");snapshot("服务明确拒绝优先于地区表",blocked);
  const risk=await check("chatgpt",{"chatgpt.com":"US"},{"https://chatgpt.com/":response(403,"Forbidden")});assert.equal(risk[0].region_support.state,"supported");assert.equal(risk[0].access_state,"forbidden");assert.ok(risk[0].message.includes("403"));snapshot("地区支持和 403 风控分别显示",risk);
  assert.equal(risk[0].message,"拒绝　US\u2002\u2009   ChatGPT (403)");
  const offline=await check("chatgpt",{"chatgpt.com":"US"},{"https://chatgpt.com/":{error:"timeout"}});
  assert.equal(offline[0].message,"超时　US\u2002\u2009   ChatGPT","a supported country cannot turn a failed connection green");
  const domesticRecord=[],domestic=await check("deepseek|kimi|qwen|doubao",{},null,{request:transport({},null,domesticRecord)});
  assert.ok(domestic.every(r=>r.region.country==="CN"&&r.region_fallback&&r.region.policy==="DIRECT"));
  assert.equal(domestic[0].message,"可达　≈CN   DeepSeek");
  assert.ok(domesticRecord.every(r=>r.policy==="DIRECT"));
  assert.equal(domesticRecord.filter(r=>r.url===ipipUrl).length,1,"share one direct-exit lookup across domestic services");
  assert.equal(domesticRecord.filter(r=>r.url===countryUrl).length,0,"use secondary provider only after failure");
  snapshot("国内四项共用已查询的 DIRECT 中国出口",domestic);
  const hk=await check("deepseek",{},{[ipipUrl]:ipip("中国","香港")});assert.equal(hk[0].region.country,"HK");
  const sg=await check("deepseek",{},{[ipipUrl]:ipip("新加坡")});assert.equal(sg[0].message,"可达　≈SG   DeepSeek","DIRECT must not be hardcoded as CN");snapshot("DIRECT 实际出口新加坡",sg);
  const nativeRecord=[],native=await check("deepseek",{"chat.deepseek.com":"JP"},null,{request:transport({"chat.deepseek.com":"JP"},null,nativeRecord)});
  assert.equal(native[0].region.country,"JP");assert.equal(native[0].region_fallback,false);assert.ok(!nativeRecord.some(r=>r.url===ipipUrl));
  const mix=await check("deepseek|kimi",{"chat.deepseek.com":"JP"});assert.equal(mix[0].region.country,"JP");assert.equal(mix[1].region.country,"CN");
  const secondary=await check("kimi",{},{[ipipUrl]:response(200,"<html>中国</html>"),[countryUrl]:response(200,'{"ip":"203.0.113.10","country":"US"}')});assert.equal(secondary[0].region.country,"US");assert.equal(secondary[0].region.method,"policy-egress-country-is");snapshot("主地区查询失败后备用接口返回美国",secondary);
  const invalid=await check("kimi",{},{[ipipUrl]:response(403,ipip("中国").body),[countryUrl]:response(200,'{"ip":"203.0.113.10","country":"XX"}')});assert.equal(invalid[0].region,null);snapshot("备用查询也无有效地区时保持未知",invalid);
  assert.equal(checker.parseEgress(response(200,'{"country":"CN"}'),{url:countryUrl,provider:"country-is"},"DIRECT"),null);
  assert.ok(!JSON.stringify(domestic).includes("203.0.113.10"),"do not persist egress IPs");
  const noFallbackRecord=[],followRules=await check("deepseek",{},null,{domesticPolicy:"none",request:transport({},null,noFallbackRecord)});
  assert.equal(followRules[0].region,null);assert.ok(noFallbackRecord.every(r=>r.policy===""));assert.ok(!noFallbackRecord.some(r=>r.url===ipipUrl));
  const grouped=checker.panel(us.concat(domestic,split.slice(1)),{layout:"detail"}).content;
  assert.ok(grouped.startsWith("国际AI  ·  按分流\n可达　US\u2002\u2009   ChatGPT"));
  assert.ok(grouped.indexOf("Claude")<grouped.indexOf("\n\n国内AI"));
  assert.ok(grouped.includes("\n\n国内AI  ·  DIRECT\n可达　≈CN   DeepSeek"));
  assert.ok(!checker.panel(domestic,{layout:"detail"}).content.includes("国际AI"),"omit empty categories");
  assert.deepEqual(checker.panel(domestic,{}),{
    title:"AI 服务  ·  4/4 可达",content:"可达　≈CN   DeepSeek · Kimi\n可达　≈CN   Qwen · 豆包",icon:"sparkles","icon-color":"#0D9488"
  });
  assert.equal(checker.panel(china,{}).title,"AI 服务  ·  0/1 可达");
  assert.ok(!checker.panel(risk,{}).content.includes("支持"));
  assert.equal(checker.panel(offline,{}).content,"超时　US\u2002\u2009   ChatGPT");
  assert.equal(defaults.layout,"compact");
  assert.equal(require("../../package.json").version,checker.version);
  assert.ok(moduleText.includes("?v="+checker.version+","));
  assert.ok(moduleText.includes("#!version="+checker.version));
  const copilot="https://copilot.microsoft.com/",landing="https://copilot.com/",google="https://gemini.google.com/";
  const redirects={
    [copilot]:response(301,"",{Location:landing}),
    [landing]:response(200,'<title>Microsoft Copilot</title>'),
    [google]:response(302,"",{Location:"https://www.google.com/sorry/index?continue=sample"})
  };
  const hops=[];
  const moved=await check("gemini|copilot",{},null,{policy:"Example",request:transport({},redirects,hops)});
  assert.deepEqual(moved.map(r=>r.access_state),["challenge","reachable"]);
  assert.equal(moved[1].probes[0].url,landing);
  assert.equal(moved[1].region,null);
  assert.deepEqual(hops.map(p=>p.url),[google,copilot,landing]);
  assert.ok(hops.every(p=>p.policy==="Example"));
  const sameHost=await check("gemini",{},{
    [google]:response(302,"",{Location:"/app"}),[google+"app"]:gemini("JPN")
  });
  assert.equal(sameHost[0].region.country,"JP");
  assert.equal(sameHost[0].region.source,google+"app");
  for(const location of ["https://copilot.com.example/","http://copilot.com/","https://copilot.com/?state=1","https://accounts.google.com.example/"]) {
    const calls=[];
    const r=await check("copilot",{},null,{request:transport({},{[copilot]:response(302,"",{Location:location})},calls)});
    assert.equal(calls.length,1);
    assert.equal(r[0].access_state,"redirect");
  }
  const cycle=await check("copilot",{},{[copilot]:redirects[copilot],[landing]:redirects[copilot]});
  assert.equal(cycle[0].access_state,"redirect");
  const busy=await check("all",{"chatgpt.com":"US","chat.openai.com":"US","claude.ai":"US","www.perplexity.ai":"US","grok.com":"US","chat.mistral.ai":"US"},{
    ...redirects,
    "https://claude.ai/":response(302,"",{Location:"/login"}),
    "https://www.perplexity.ai/":response(403,"",{"cf-mitigated":"challenge"}),
    "https://chat.mistral.ai/":response(403,"<title>Just a moment...</title>"),
    "https://www.meta.ai/":response(403)
  });
  const example=checker.panel(busy,{});
  assert.equal(example.title,"AI 服务  ·  7/12 可达");
  assert.equal(example.content.split("\n").length,9);
  assert.ok(example.content.includes("验证　US\u2002\u2009   Perplexity · Mistral"));
  assert.ok(example.content.includes("登录　US\u2002\u2009   Claude"));
  assert.ok(example.content.includes("验证　\u2002—\u2002   Gemini"));
  assert.ok(example.content.includes("拒绝　\u2002—\u2002   Meta AI (403)"));
  assert.ok(!example.content.includes("地区未知"));
  for (const name of ["ChatGPT","Claude","Gemini","Copilot","Perplexity","Grok","Mistral","Meta AI","DeepSeek","Kimi","Qwen","豆包"]) {
    assert.equal(example.content.split(name).length,2,"each service appears once");
  }
  const stalled=[];
  const timed=await checker.checkAll({services:"all",budgetMs:30,timeoutMs:1000,request(url){stalled.push(url);}});
  assert.ok(stalled.length<=4);
  assert.ok(timed.every(r=>r.access_state==="timeout"&&!r.region));
  const pages=await check("gemini|copilot|meta",{});assert.equal(pages[0].region.country,"US");assert.equal(pages[1].region.country,"US");assert.equal(pages[2].region,null);snapshot("Gemini 和 Copilot 使用各自页面地区",pages);
  let active=0,maximum=0;const record=[],base=transport({"chatgpt.com":"US","chat.openai.com":"US","claude.ai":"JP"},null,record);
  const ordered=await checker.checkAll({services:"chatgpt|claude",concurrency:2,timeoutMs:100,request(url,timeout,policy,cb){active++;maximum=Math.max(maximum,active);base(url,timeout,policy,r=>setTimeout(()=>{active--;cb(r);cb(response(500));},2));}});
  assert.ok(maximum<=2);assert.deepEqual(ordered.map(r=>r.id),["chatgpt","claude"]);assert.equal(ordered[0].region.country,"US");
  assert.ok(record.every(r=>/^(chatgpt\.com|chat\.openai\.com|claude\.ai)$/.test(new URL(r.url).hostname)));
  const deadline=await checker.checkAll({services:"gemini",timeoutMs:15,request(){}});assert.equal(deadline[0].access_state,"timeout");
  const exception=await checker.checkAll({services:"gemini",timeoutMs:100,request(){throw new Error("transport failure");}});assert.equal(exception[0].access_state,"network_error");
  const adapted=await surge(defaultArgument,{"chatgpt.com":"US","chat.openai.com":"US","claude.ai":"SG"});assert.equal(adapted.requests.length,23);
  const directHosts=new Set(["chat.deepseek.com","www.kimi.com","www.qianwen.com","www.doubao.com","myip.ipip.net","api.country.is"]);
  assert.ok(adapted.requests.every(r=>directHosts.has(new URL(r.url).hostname)?r.policy==="DIRECT":!Object.prototype.hasOwnProperty.call(r,"policy")),"international requests follow rules; domestic and egress requests explicitly use DIRECT");
  assert.ok(adapted.requests.every(r=>r["auto-redirect"]===false&&r["auto-cookie"]===false));assert.ok(adapted.output.content.includes("US\u2002\u2009   ChatGPT"));assert.ok(adapted.output.content.includes("SG\u2002\u2009   Claude"));
  assert.ok(adapted.output.content.includes("可达　≈CN   DeepSeek · Kimi"));
  const selectedDomestic=await surge("services=deepseek&policy=Proxy%20A",{});assert.ok(selectedDomestic.requests.every(r=>r.policy==="Proxy A"),"global explicit policy also applies to domestic fallback");
  const customDomestic=await surge("layout=detail&services=kimi&domestic_policy=Domestic%20Group",{});assert.ok(customDomestic.requests.every(r=>r.policy==="Domestic Group"));assert.ok(customDomestic.output.content.includes("国内AI  ·  Domestic Group"));
  const rulesDomestic=await surge("services=kimi&domestic_policy=none",{});assert.equal(rulesDomestic.requests.length,2);assert.ok(rulesDomestic.requests.every(r=>!Object.prototype.hasOwnProperty.call(r,"policy")));assert.ok(rulesDomestic.output.content.includes("—"));
  const selected=await surge("layout=detail&services=chatgpt&policy=Proxy%20A&timeout=3",{"chatgpt.com":"JP","chat.openai.com":"JP"});assert.ok(selected.requests.every(r=>r.policy==="Proxy A"&&r.timeout===3));assert.ok(selected.output.content.includes("国际AI  ·  Proxy A"));
  const upper=await surge("services=claude&policy=NONE",{"claude.ai":"SG"});assert.ok(upper.requests.every(r=>!Object.prototype.hasOwnProperty.call(r,"policy")));
  const budget=await surge("services=claude&timeout=10",{"claude.ai":"SG"});assert.ok(budget.requests.every(r=>r.timeout===(r.url.includes("cdn-cgi")?3:6)),"keep the all-service run within the module deadline");
  fs.writeFileSync(path.join(__dirname,"..","results","regression-cases.json"),JSON.stringify({script_version:checker.version,context:"模拟数据回归测试，不是用户 Surge 节点实测。",cases},null,2)+"\n");
  fs.writeFileSync(path.join(__dirname,"..","results","panel-example.txt"),example.title+"\n"+example.content+"\n");
  console.log("PASS: 12 services, compact/detail layouts, region provenance, policy isolation, canonical redirects, challenges, partial failures, concurrency, deadlines and Surge adapter.");
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
