# 本机地区检测实测

检测时间：2026-12-08 18:54:19 +08:00

当前执行电脑的 curl HTTP(S) 出口；未控制用户 Surge 节点。CLI 的 DIRECT 只绕过应用层代理环境变量，仍可能经过操作系统 VPN/TUN 或上游网关。

国际与国内分组；优先各 AI 自身地区信息。国内缺少地区时用 DIRECT 查询出口；来源与策略保存在 region，失败不猜测 CN。支持可指官方地区表支持或页面入口可达，访问异常单独记录。

## 国际AI

| 结果 | 地区来源域名 | 地区依据 | HTTP 状态 |
| --- | --- | --- | --- |
| 🟢 ChatGPT 支持 🇺🇸·US | chatgpt.com | 服务自身返回 | 200 / 200 / 200 |
| 🟢 Claude 支持（需登录） 🇺🇸·US | claude.ai | 服务自身返回 | 302 / 200 |
| ⚪ Gemini 支持（待确认） 🇺🇸·US | gemini.google.com | 服务自身返回 | 200 |
| 🔴 Copilot 连接失败 地区未知 | 未取得 | 未知 | network_error |
| 🟠 Perplexity 需验证 🇺🇸·US | www.perplexity.ai | 服务自身返回 | 403 / 200 |
| 🟢 Grok 支持 🇺🇸·US | grok.com | 服务自身返回 | 200 / 200 |
| 🟠 Mistral Le Chat 需验证 🇺🇸·US | chat.mistral.ai | 服务自身返回 | 403 / 200 |
| 🟠 Meta AI 403 地区未知 | 未取得 | 未知 | 403 |

## 国内AI

| 结果 | 地区来源域名 | 地区依据 | HTTP 状态 |
| --- | --- | --- | --- |
| 🟢 DeepSeek 支持 🇨🇳·CN | myip.ipip.net | DIRECT 出口补查 | 200 / 200 / 200 |
| 🟢 Kimi 支持 🇨🇳·CN | myip.ipip.net | DIRECT 出口补查 | 200 / 302 / 200 |
| 🟢 Qwen 支持 🇨🇳·CN | myip.ipip.net | DIRECT 出口补查 | 200 / 404 / 200 |
| 🟢 豆包 支持 🇨🇳·CN | myip.ipip.net | DIRECT 出口补查 | 200 / 200 / 200 |

完整探针地址、解释、状态与耗时见 [latest.json](latest.json)。
