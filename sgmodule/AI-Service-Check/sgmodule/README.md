# AI 解锁与地区检测模块 v2.0.0

安装、参数、检测方式和限制见 [仓库说明](../README.md)。本版本按每个 AI 自身域名检测实际出口地区，并对照可核对的官方地区表；没有地区证据时显示未知。

- [模块](AI-Service-Check.sgmodule)
- [检测核心](ai-service-check.js)：地区、支持状态、网页风控
- [本机实测结果](results/latest.md)
- [完整 JSON](results/latest.json)
- [面板预览](results/panel-preview.txt)
- [地区来源](results/region-sources.md)
- [模拟切换地区回归结果](results/regression-cases.json)
- [测试](tests/ai-service-check.test.js)
- [联网探测工具](tools/probe-ai-services.js)

