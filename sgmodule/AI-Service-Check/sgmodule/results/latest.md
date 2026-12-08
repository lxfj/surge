# 本机地区检测实测

检测时间：2026-12-08 17:00:54 +08:00

当前执行电脑的 curl HTTP(S) 出口；未控制用户 Surge 节点；不跟随重定向，不登录，不携带 Cookie/API Key。

各 AI 使用自身域名的地区信息。地区支持对照官方国家/地区表；没有有效地区信息时保留未知；地区支持与网页风控分别记录。

| 服务 | 结果 | 地区来源域名 | HTTP 状态 |
| --- | --- | --- | --- |
| ChatGPT | 🟢 地区支持  🇺🇸 美国·US | chatgpt.com | 200 / 200 / 200 |
| Claude | 🟢 地区支持  🇺🇸 美国·US | claude.ai | 302 / 200 |
| Gemini | 🟢 地区支持  🇺🇸 美国·US | gemini.google.com | 200 |
| Copilot | ⚪ 连接失败  地区未知 | 未取得 | network_error |
| Perplexity | 🟠 验证 / 风控  🇺🇸 美国·US | www.perplexity.ai | 403 / 200 |
| Grok | 🟢 页面入口可达  🇺🇸 美国·US | grok.com | 200 / 200 |
| DeepSeek | 🟢 页面入口可达  地区未知 | 未取得 | 200 / 200 |
| Kimi | 🟢 页面入口可达  地区未知 | 未取得 | 200 / 302 |
| Qwen | ⚪ 连接失败  地区未知 | 未取得 | network_error / 200 |
| Mistral Le Chat | 🟠 验证 / 风控  🇺🇸 美国·US | chat.mistral.ai | 403 / 200 |
| Meta AI | 🟠 访问被拒（403）  地区未知 | 未取得 | 403 |
| 豆包 | 🟢 页面入口可达  地区未知 | 未取得 | 200 / 200 |

完整探针地址、解释、状态与耗时见 [latest.json](latest.json)。
