# AI 解锁与地区检测（Surge）

3.0.0 将面板分成上方“国际AI”和下方“国内AI”，每行依次显示连通图标、名称、支持状态、国旗和地区码。

```text
国际AI
🟢 ChatGPT 支持 🇺🇸·US
🟢 Claude 支持 🇸🇬·SG

国内AI
🟢 DeepSeek 支持 🇨🇳·CN
🟢 Kimi 支持 🇨🇳·CN
🟢 Qwen 支持 🇨🇳·CN
🟢 豆包 支持 🇨🇳·CN
```

上面是展示格式的模拟示例。完整模拟面板见 [panel-example.txt](sgmodule/results/panel-example.txt)，本机真实联网结果见 [latest.md](sgmodule/results/latest.md)。

## 安装与更新

将本目录覆盖到仓库的 `sgmodule/AI-Service-Check/`，同时更新模块与脚本。在 Surge 中更新模块后重新加载脚本并执行面板；脚本地址的 `v=3.0.0` 用于刷新缓存。

模块地址：

https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/AI-Service-Check/sgmodule/AI-Service-Check.sgmodule

本地下载包只有在上传到上述仓库后才会更新这个远程安装地址。

## 分组和路由

| 分组 | 服务 | 默认请求策略 |
| --- | --- | --- |
| 国际AI | ChatGPT、Claude、Gemini、Copilot、Perplexity、Grok、Mistral Le Chat、Meta AI | 不指定 policy，遵循现有 Surge 分流 |
| 国内AI | DeepSeek、Kimi、Qwen、豆包 | 显式指定 DIRECT，与用户的国内直连设置一致 |

Qwen 使用国内千问入口 `https://www.qianwen.com/`，服务 ID 仍为 `qwen`。

| 参数 | 默认值 | 含义 |
| --- | --- | --- |
| policy | none | 国际遵循分流；填写明确的策略名后优先作用于全部服务及国内地区补查 |
| domestic_policy | DIRECT | 国内网页、同域 trace 和备用地区查询使用同一策略；填 none 则遵循分流，并停用跨域地区补查 |
| services | all | 全部服务，或填写 chatgpt|claude|deepseek 等 ID |
| timeout | 6 | 每个请求 3–8 秒，最多 4 个基础探针并发；整个脚本截止时间 70 秒 |

更改策略参数后重新执行面板。策略名含 `&`、`=` 或逗号时应做百分号编码。无需 MITM、Cookie 或 API Key。

## 国内地区未知的修复

旧版本主要请求 AI 自己域名的 `/cdn-cgi/trace`。部分国内网站没有该接口，或返回普通网页、重定向，即使服务正常直连也无法得到有效国家代码。

现在仍优先使用该 AI 自身返回的有效地区。缺少信息时，再通过与国内 AI 相同的显式策略查询出口：首先请求 `https://myip.ipip.net/json`，失败后请求 `https://api.country.is/`。同一轮国内服务共用一次成功查询，最多额外两个请求，且不把查询结果套给国际 AI。

DIRECT 是路由方式，不是国家代码。实际查到中国显示 `🇨🇳·CN`，查到新加坡显示 `🇸🇬·SG`。接口全部失败时继续显示地区未知，不使用固定 CN。香港、澳门和台湾分别识别；不保存出口 IP。

备用地区是同策略出口的查询结果，JSON 中以 `region_fallback`、`region.method`、`region.source` 和 `region.policy` 标明；不能声称是 AI 服务自身返回的地区。自定义策略组如果按域名选择不同节点，也不能保证公共查询与 AI 入口使用同一出口；需要严格保持域名证据时将 `domestic_policy` 设为 `none`。

## 图标与支持状态

- 🟢：已识别服务入口，或已收到需要登录的正常认证响应。
- 🟠：验证、403、限流、服务异常或尚未确认的跳转。
- 🔴：连接失败、超时或服务明确拒绝所在地区。
- ⚪：未能确认响应。

图标根据网页访问结果生成，不会因为查到支持地区而把超时涂绿。ChatGPT、Claude、Gemini 的支持状态继续对照 2.0.0 已嵌入的官方地区表；其他服务显示“支持”表示识别到页面入口。验证、403、登录要求等状态会单独保留，例如 `🟠 ChatGPT 支持（403） 🇺🇸·US`。不代表已验证账号、付费功能或全部模型。

每个国际 AI 分别取得自身域名的地区，避免不同分流互相借用结果。ChatGPT 保留新旧域名探针，只取得旧域名时标注“旧域名”，两者出口不同则显示差异。国家/地区码取 trace 的 `loc`，不取 CDN 机房 `colo`。

## 验证

Node.js 18 或更新版本，无需安装依赖：

```sh
npm test
npm run probe -- --transport curl
```

只检测部分服务：

```sh
npm run probe -- --transport curl --services "chatgpt|deepseek|kimi"
```

CLI 不能控制设备中的 Surge；curl 的 DIRECT 只绕过应用层代理环境变量，仍可能经过电脑 VPN/TUN 或上游网关。

- [本机联网结果](sgmodule/results/latest.md)
- [完整 JSON](sgmodule/results/latest.json)
- [真实联网面板文本](sgmodule/results/panel-preview.txt)
- [模拟面板示例](sgmodule/results/panel-example.txt)
- [回归案例](sgmodule/results/regression-cases.json)
- [验证记录](sgmodule/results/validation.md)
- [地区来源](sgmodule/results/region-sources.md)
