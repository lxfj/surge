# AI 解锁与地区检测模块 v3.0.0

面板按“国际AI”“国内AI”分组，每行格式为 `🟢 ChatGPT 支持 🇺🇸·US`。国际默认遵循 Surge 分流，国内默认 DIRECT；国内自身域名不返回地区时补查实际直连出口。

完整参数、更新方式及地区依据见 [仓库说明](../README.md)。

- [模块](AI-Service-Check.sgmodule)
- [检测核心](ai-service-check.js)
- [本机联网结果](results/latest.md)
- [完整 JSON](results/latest.json)
- [联网面板](results/panel-preview.txt)
- [模拟面板](results/panel-example.txt)
- [回归案例](results/regression-cases.json)
- [验证记录](results/validation.md)
- [测试](tests/ai-service-check.test.js)
- [联网工具](tools/probe-ai-services.js)
