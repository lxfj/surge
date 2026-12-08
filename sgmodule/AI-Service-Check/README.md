# AI 解锁与地区检测（Surge）

2.0.0 恢复原 ChatGPT 模块的“检测实际出口地区，再判断地区支持”方式，并扩展到 12 项 AI。默认 policy=none，按你已有的 Surge 分流规则发起请求，换节点后在下一次面板执行时重新检测，不根据节点名称猜测国家。

## 显示示例

以下是模拟分流示例；真实联网结果见 sgmodule/results/latest.md。

~~~text
ChatGPT  🟢 地区支持  🇺🇸 美国·US
Claude   🟢 地区支持  🇸🇬 新加坡·SG
Gemini   🟢 地区支持  🇯🇵 日本·JP
~~~

ChatGPT 新旧域名如果分别走美国和日本，会另外显示“旧域名：🇯🇵 日本·JP（出口不同）”。只取得旧域名地区时会标注“旧域名”，不会悄悄当成新域名的结果。

## 安装

将整个 AI-Service-Check 文件夹放在 lxfj/surge 的 sgmodule/AI-Service-Check/，保留里面的 sgmodule 子目录。更新时同时替换模块和 ai-service-check.js。

Surge 模块安装地址：

https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/AI-Service-Check/sgmodule/AI-Service-Check.sgmodule

脚本地址带 v=2.0.0，用于刷新旧脚本缓存。更新模块后重新加载脚本并执行面板。面板自动检查间隔为 300 秒。

- policy：默认 none，跟随各 AI 请求实际匹配的分流规则。也可填精确的节点名或策略组名来指定策略；策略组本身可以继续自动选路。
- services：默认 all；也可填写 chatgpt|claude|gemini。全部服务 ID 见下表。
- timeout：每个探针 3–8 秒，默认 6；最多 4 个并发。总计 22 项探针；原 ChatGPT HTTP 探针如升级到同域 HTTPS，会在原请求时限内多发一次请求。

无需 MITM、Cookie 或 API Key。策略名含 &、= 或逗号时应使用百分号编码，并检查 Surge 保存的 argument。

## 检测方式

| ID | 服务 | 地区来源 | 地区支持判断 |
| --- | --- | --- | --- |
| chatgpt | ChatGPT | chatgpt.com/cdn-cgi/trace；另查原脚本 chat.openai.com/cdn-cgi/trace | OpenAI 官方支持地区表 |
| claude | Claude | claude.ai/cdn-cgi/trace | Anthropic 官方支持地区表 |
| gemini | Gemini | gemini.google.com 页面返回的 Google 配置地区 | Google 官方 Gemini 网页版地区表 |
| copilot | Copilot | copilot.microsoft.com 页面中的 RevIpCC 字段 | 访问响应及明确拒绝信号 |
| perplexity | Perplexity | www.perplexity.ai/cdn-cgi/trace | 访问响应及明确拒绝信号 |
| grok | Grok | grok.com/cdn-cgi/trace | 访问响应及明确拒绝信号 |
| deepseek | DeepSeek | chat.deepseek.com/cdn-cgi/trace（如支持） | 访问响应及明确拒绝信号 |
| kimi | Kimi | www.kimi.com/cdn-cgi/trace（如支持） | 访问响应及明确拒绝信号 |
| qwen | Qwen | chat.qwen.ai/cdn-cgi/trace（如支持） | 访问响应及明确拒绝信号 |
| mistral | Mistral Le Chat | chat.mistral.ai/cdn-cgi/trace | 访问响应及明确拒绝信号 |
| meta | Meta AI | 当前没有已验证的匿名地区字段 | 访问响应及明确拒绝信号 |
| doubao | 豆包 | www.doubao.com/cdn-cgi/trace（如支持） | 访问响应及明确拒绝信号 |

每个服务单独检测自身域名，不把公共查 IP 网站的地区套给所有 AI。trace 必须返回成功状态、正确的主机名、有效 IP 字段和地区码；HTTP 200 通用网页不算地区证据。读取的是 loc，而不是 Cloudflare 机房 colo。结果文件不保存出口 IP。

Gemini 只解析 Google 自己返回的配置字段，不执行页面中的脚本，也不把界面语言或时区当成国家。Copilot 字段不存在或网页结构变化时保留“地区未知”。

“地区支持”与原脚本的判断维度一致：实际请求得到的国家/地区在服务支持地区表中。网页 403、验证、限流、超时另行显示；服务明确返回地区拒绝时优先显示拒绝。网页可访问、地区支持和账号可对话是不同维度，账号资格、付费权限及全部模型功能不在本模块的匿名检测范围内。

部分服务不提供 trace 或公开地区接口，此时显示“地区未知”，而不是借用 ChatGPT 的美国结果。本次各服务的实际覆盖情况见联网结果表。

## 验证和结果

安装 Node.js 18 或更新版本，无需 npm install。在项目目录运行：

~~~sh
npm test
npm run probe
~~~

Windows 如需使用系统 curl 的 TLS 环境，可执行：

~~~sh
npm run probe -- --transport curl
~~~

只检测部分服务：

~~~sh
npm run probe -- --transport curl --services "chatgpt|claude|gemini"
~~~

- [本机联网结果](sgmodule/results/latest.md)
- [完整探针结果](sgmodule/results/latest.json)
- [面板文本](sgmodule/results/panel-preview.txt)
- [模拟切换地区的回归结果](sgmodule/results/regression-cases.json)
- [验证记录](sgmodule/results/validation.md)
- [地区表与解析来源](sgmodule/results/region-sources.md)

联网结果来自执行电脑出口，不是用户 Surge 节点实测。Surge 的默认分流、指定策略和面板调用通过模拟运行时测试；本次没有真实 Surge 设备。
