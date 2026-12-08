# 验证记录

日期：2026-12-08（Asia/Hong_Kong）。

- npm test：通过；模块参数声明无空默认值，使用模块模板展开后的默认参数运行全部 13 个探针时不指定 policy；包含服务名单、结构化地区拒绝、403/429/认证/挑战/超时、HTTP 200 假阳性防护、并发顺序、重复回调、异常处理及 Surge 运行时适配（显式策略和 policy=none 跟随当前分流）。
- node --check sgmodule/ai-service-check.js：通过。
- node --check sgmodule/tools/probe-ai-services.js：通过。
- npm run probe：完成 12 项服务、13 个 HTTPS 探针；结果见 latest.json 和 latest.md。
- 尚未在真实 Surge 设备导入或验证具体节点路由；当前网络结果属于执行电脑出口。

模块参数修复：将空默认值 policy: 改为 policy:none；脚本将 none 归一化为空策略，不会把 none 当作节点名传给 Surge。

项目位置：`lxfj/surge` 的 `sgmodule/AI-Service-Check/`。模块 `script-path` 与安装说明均使用该目录中的实际文件地址。

