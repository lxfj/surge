# 地区检测来源

核对日期：2026-12-08（Asia/Hong_Kong）。地区表已嵌入脚本，可离线使用；后续官方地区政策变化时应更新脚本。

## 3.1.0 的处理

ChatGPT 的旧域名从 HTTPS 开始请求。当前域名缺少地区时保留旧域名标记，旧域名不会决定当前入口是否受地区限制。

[Microsoft Copilot](https://copilot.microsoft.com/) 跳到 copilot.com 首页时最多跟随一次。只对服务返回的有效地区字段进行解析。Gemini 跳转到 Google 验证页时归类为验证，不再访问该页面。地区表仍沿用下方注明日期的快照。

## 原模块行为

用户提供的入口：https://yfamilys.com/sgmodule/gpt.sgmodule

引用脚本：https://raw.githubusercontent.com/deezertidal/Surge_Module/master/files/gpt.js

通过 GitHub 读取的脚本 blob：b825f629689190b2dbeee80ab1e2a7c8b028fd00。

原脚本请求 http://chat.openai.com/cdn-cgi/trace，读取 loc，与固定支持地区名单比较后显示支持状态、国旗和地区码。2.0.0 保留这个旧域名探针，同时检测 chatgpt.com；HTTP 跳转仅允许一次升级到相同主机的 HTTPS trace，不跟随到其他主机来获取地区。

## 地区支持表

- ChatGPT：https://help.openai.com/en/articles/7947663-chatgpt-supported-countries 。本次解析得到 208 项地区代码。
- Claude：https://www.anthropic.com/supported-countries 。本次解析得到 185 项地区代码；按页面说明纳入支持国家的属地。乌克兰等存在更细的地域例外，国家代码不能识别这些例外。
- Gemini 网页版：https://support.google.com/gemini/answer/13575153?hl=en 。本次解析得到 241 项普通地区代码；中国大陆标注仅 Workspace，单独记为有条件支持。

运行时数据位于 ai-service-check.js 中的 REGION_DATA；各项结果保留所用官方来源及核对日期。其他服务未虚构支持国家名单，地区与访问状态分别报告。

ISO 国家代码映射参考：https://github.com/mledoze/countries 。中文地区名称在构建时由 Node.js Intl.DisplayNames 生成，运行时无需 Intl 或第三方库。

## 服务返回的地区证据

Cloudflare trace：使用各 AI 自身主机下的 /cdn-cgi/trace；核对 h、ip 和 loc，拒绝 HTML、错误状态、未知地区码和来自其他主机的 trace。CDN 机房 colo 不作为国家。

Gemini：解析该服务页面 this.gbar_.CONFIG 或 window.gbar_.CONFIG 中已验证的国家字段；仅解析 JSON 数组，不执行远程 JavaScript。本次实际网页返回 USA，与页面请求一致。字段变化时保留未知。

Copilot：读取该服务页面中的 RevIpCC。解析策略参考：https://github.com/1-stream/RegionRestrictionCheck/blob/main/check.sh 。本次电脑访问该站 TLS 失败，因此该解析只通过样例测试，实测结果保留失败。

Surge 脚本接口：https://manual.nssurge.com/scripting/api.html 。3.0.0 国际请求默认不设置 policy，国内请求及地区补查默认显式设置 DIRECT。全局指定策略优先。Web 请求不自动跳转、不携带已有 Cookie；属性传递通过模拟运行时验证。

## 3.0.0 国内出口补查

- 主接口：https://myip.ipip.net/json 。本次实际响应结构为 ret=ok、data.ip 和 data.location 数组；地区根据 location 中的国家名称解析，省级字段对香港、澳门和台湾单独处理。
- 备用接口：https://api.country.is/ 。实际响应结构包含 ip 和两字母 country；仅主接口无有效地区时使用。
- Qwen 国内入口：https://www.qianwen.com/ 。本次页面 title 返回“千问-阿里 AI 助手”，沿用 qwen 服务 ID 与 Qwen 显示名称。

两个地区接口都要求成功状态、有效字段与可识别国家；既不把任意 HTTP 200 当作地区，也不将 DIRECT 直接映射到 CN。备用地区只应用于国内分组中缺少自身地区的服务，在 JSON 中标记 policy-egress 方法与策略。本机 curl 检测四项国内入口可达，主地区查询返回中国；未保存响应中的出口 IP。CLI 不能控制用户 Surge 或绕过电脑操作系统 VPN/TUN。
