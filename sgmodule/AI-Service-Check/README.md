# AI 解锁与地区检测 · Surge 3.1.0

在策略页查看 12 个 AI 服务的入口状态和地区。紧凑模式合并同组、同状态、同地区的服务，每行最多两项。卡片顶部统计可达数量，下方单独列出需登录、需验证、访问被拒或超时的服务。

## 卡片示例

以下为模拟结果，取自 [回归测试](sgmodule/tests/ai-service-check.test.js)。

```text
AI 服务  ·  7/12 可达
可达　US     ChatGPT · Grok
可达　 —    Copilot
可达　≈CN   DeepSeek · Kimi
可达　≈CN   Qwen · 豆包

登录　US     Claude
验证　 —    Gemini
验证　US     Perplexity · Mistral
拒绝　 —    Meta AI (403)
```

- **可达**表示识别到了服务网页，且没有检测到明确的地区限制。登录、验证和 403 都不计入。账号资格、对话功能和付费模型需要另行确认。
- **US** 等两字母代码来自对应服务。**≈CN** 表示同策略出口估计为中国。**—** 表示缺少可靠的地区信息。
- **旧 SG** 表示仅旧域名返回新加坡。**US / 旧 JP** 表示两个域名返回不同地区。
- **受限**表示服务明确拒绝该地区，或地区未列在内置支持表中。**条件**表示地区表有额外限制。单独的 HTTP 403 仅表示访问被拒。
- 左侧图标在全部可达、部分可达和全部未确认时分别使用青绿、靛蓝和橙色。每行状态均有文字说明。

## 安装与使用

在 Surge 模块页面使用[模块原始地址](https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/AI-Service-Check/sgmodule/AI-Service-Check.sgmodule)安装或更新。在策略页轻点刷新；自动检查间隔为 5 分钟。旧版模块单独刷新检测脚本后会使用紧凑布局。需要在模块设置里切换布局时，请同时更新模块定义。

| 参数 | 默认值 | 用法 |
| --- | --- | --- |
| layout | compact | compact 按状态合并显示，detail 按国际和国内分组，逐项列出并显示策略 |
| services | all | 选择所有服务或指定 ID，例如 `chatgpt\|claude\|deepseek` |
| policy | none | 默认按已有分流。指定策略后，全部服务及国内地区补查都使用该策略 |
| domestic_policy | DIRECT | 国内服务默认直连。填 none 时遵循分流且不进行跨域出口补查 |
| timeout | 6 | 每项网页请求的最长秒数，范围 3–8。地区查询最长 3 秒，整轮请求预算 22 秒 |

策略名包含 &、= 或逗号时请使用百分号编码。脚本不需要 MITM、Cookie 或 API 密钥。

| 分组 | 可选服务 ID |
| --- | --- |
| 国际 AI | chatgpt、claude、gemini、copilot、perplexity、grok、mistral、meta |
| 国内 AI | deepseek、kimi、qwen、doubao |

## 检测方法

网页请求优先，最多同时运行四项。只跟随一次已知的 Copilot 或 Gemini 入口跳转，且沿用原请求的时间预算。遇到 Google 验证页时直接标记为验证。ChatGPT 的新旧域名都使用 HTTPS。

各服务优先采用自身页面或同域 trace 的地区信息。国内服务缺少地区且明确指定策略时，同一轮共用一次出口补查。先请求 myip.ipip.net，失败后再请求 api.country.is。DIRECT 不预设国家，结果不套用到国际服务，也不记录出口 IP。策略组可能按域名选择不同节点，出口估计只供参考。

[地区依据](sgmodule/results/region-sources.md)记录了 ChatGPT、Claude、Gemini 的内置地区表来源与核对时间。地区政策可能变化。

## 本地验证

使用 Node.js 18 或更高版本，无需安装依赖。

```sh
npm test
npm run probe -- --transport curl
npm run probe -- --transport curl --services "chatgpt|deepseek|kimi"
```

联网命令会改写本目录下的 latest.json、latest.md 和 panel-preview.txt。命令行只检测执行它的电脑，结果可能与手机不同。[测试记录](sgmodule/results/validation.md)和[模拟案例](sgmodule/results/regression-cases.json)分别说明验证范围与输出。
