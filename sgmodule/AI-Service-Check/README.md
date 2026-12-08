# Surge AI 服务检测

Surge 面板模块位于 [sgmodule/AI-Service-Check.sgmodule](sgmodule/AI-Service-Check.sgmodule)，实现脚本位于 [sgmodule/ai-service-check.js](sgmodule/ai-service-check.js)。代码位于 [lxfj/surge 的 AI-Service-Check 目录](https://github.com/lxfj/surge/tree/main/sgmodule/AI-Service-Check)，包含测试、实测结果和探测工具，无运行时第三方依赖。

## 安装和使用

目标仓库为 `lxfj/surge`，项目目录为 `sgmodule/AI-Service-Check/`。

上传到该仓库 main 分支后，在 Surge 的“模块 → 从 URL 安装”输入：

https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/AI-Service-Check/sgmodule/AI-Service-Check.sgmodule

模块参数：

- policy：默认 none，遵循当前分流规则；也可填写精确的节点名或策略组名，让所有探针使用同一指定策略。当前分流规则可能让不同服务使用不同出口。策略组自行选路时，不能保证各请求使用同一具体节点。
- services：默认 all；可填写 chatgpt|claude|gemini。其他 ID 为 copilot、perplexity、grok、deepseek、kimi、qwen、mistral、meta、doubao。
- timeout：每个请求的秒数，3–10，默认 6；最多四个请求并发，总脚本预算 55 秒。

不需要 MITM 或账号 Cookie。更换仓库或分支时，修改模块中的 script-path。策略名包含 &、=、逗号等配置分隔符时，请在脚本 argument 中使用对应的百分号编码，并检查 Surge 实际保存的配置。

## 检测范围

| 服务 | 检测入口 | 能确认的内容 |
| --- | --- | --- |
| ChatGPT | chatgpt.com 和 api.openai.com/compliance/cookie_requirements | 网站标题和 HTTP 响应、合规端点是否返回地区拒绝 |
| Claude | claude.ai | 网站标题和 HTTP 响应 |
| Gemini | gemini.google.com | 网站标题和 HTTP 响应 |
| Copilot | copilot.microsoft.com | 网站标题和 HTTP 响应 |
| Perplexity | www.perplexity.ai | 网站标题和 HTTP 响应 |
| Grok | grok.com | 网站标题和 HTTP 响应 |
| DeepSeek | chat.deepseek.com | 网站标题和 HTTP 响应 |
| Kimi | www.kimi.com | 网站标题和 HTTP 响应 |
| Qwen | chat.qwen.ai | 网站标题和 HTTP 响应 |
| Mistral Le Chat | chat.mistral.ai | 网站标题和 HTTP 响应 |
| Meta AI | www.meta.ai | 网站标题和 HTTP 响应 |
| 豆包 | www.doubao.com/chat/ | 网站标题和 HTTP 响应 |

页面入口可达需要成功 HTTP 响应及可识别的服务标题。403 单独显示“访问被拒”，不会被直接解释为地区不支持；429、认证跳转、验证码和服务器错误也分别显示。地区限制依据结构化错误码、错误消息、页面标题或明确的限制页跳转判定，普通页面脚本中的限制文案不会单独导致失败。

ChatGPT 合规端点返回预期 JSON 结构时，仅显示“合规探针未报地区拒绝”。它不是官方的“解锁 API”，不能证明 ChatGPT 对话、OpenAI API、付费功能或账号地区资格可用。其他服务没有统一的公开匿名资格接口，因此只作入口及明确拒绝信号检测。不自动登录、调用付费模型或绕过挑战；不能把全部绿色等同于全部功能解锁。

不跟随重定向；未能识别的跳转保留为“未确认”，以免把通用登录页当成服务可用。网站改版可能导致保守的“未能确认”，可更新对应标题关键词。所有结果都是当前时点的探测。

## 验证及结果

安装 Node.js 18 或以上版本后，在仓库根目录执行：

~~~sh
cd sgmodule/AI-Service-Check
npm test
npm run probe
~~~

在项目目录（`sgmodule/AI-Service-Check/`）执行时，无需 npm install。单元测试不访问网络；联网探测使用同一检测核心，将结构化结果保存到 [sgmodule/results/latest.json](sgmodule/results/latest.json)，同时生成 [结果表](sgmodule/results/latest.md)。当前结果来自运行这次任务的 Windows 电脑的 Node.js HTTPS 出口，未控制用户的 Surge 节点，不能作为用户节点解锁结论。

Surge 的调用适配通过模拟运行时测试；本次没有真实 Surge 设备，因此设备内导入、策略选路及面板显示仍需在 Surge 中验证。

## 来源

参考模块入口：https://yfamilys.com/sgmodule/gpt.sgmodule

原模块引用脚本：https://raw.githubusercontent.com/deezertidal/Surge_Module/master/files/gpt.js

原入口本次 TLS 连接失败，模块引用关系通过 GitHub 上保存的来源快照核对。原脚本只把 Cloudflare trace 返回的地区与固定支持列表比较；本实现重新编写，不复制其地区表或旗帜表。

Surge generic 脚本接口说明：https://manual.nssurge.com/scripting/generic.html

网页及未公开合规端点均可能改变；请以本地重新探测和真实登录使用为准。

