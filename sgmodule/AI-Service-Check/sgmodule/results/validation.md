# 验证记录

日期：2026-12-08（Asia/Hong_Kong）。

- npm test：通过；包含服务名单、结构化地区拒绝、403/429/认证/挑战/超时、HTTP 200 假阳性防护、并发顺序、重复回调、异常处理及 Surge 运行时适配。
- node --check sgmodule/ai-service-check.js：通过。
- node --check sgmodule/tools/probe-ai-services.js：通过。
- npm run probe：完成 12 项服务、13 个 HTTPS 探针；结果见 latest.json 和 latest.md。
- 尚未在真实 Surge 设备导入或验证具体节点路由；当前网络结果属于执行电脑出口。

GitHub 交付状态：未上传。

- 创建 lxfj/surge：403 Resource not accessible by integration。
- 在 lxfj/surge-list 创建测试分支的探测：返回 403；未创建分支。
- 向 lxfj/surge-list 的 main 分支提交整个文件包：GitHub 拒绝创建 Git tree，返回 403；远端内容未变更。
- 浏览器备用路径被电脑控制工具停止，原因是无法验证当前浏览器 URL 是否允许；没有继续进行浏览器操作。

计划的目标结构为 lxfj/surge 仓库中的 sgmodule/。创建仓库并上传这份包的内容后，模块内的 script-path 才能使用。当前代码和结果完整保存在本地交付包中。

