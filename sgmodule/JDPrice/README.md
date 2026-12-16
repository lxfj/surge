# JDPrice｜Surge 京东历史价格

由 [Loon 京东比价插件](https://raw.githubusercontent.com/mw418/Loon/main/plugin/jd_price.plugin) 转换。默认在京东商品「图文详情」中插入历史价格折线图和价格表。主模块默认使用助手版样式（红底价格表 + Chart.js 折线图，表格在上、折线图在下），京推推返利及通知已关闭。首次使用时，从慢慢买 App 获取比价所需的设备标识。

## 快速使用

安装并启用：

```text
https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/JDPrice/JDPrice.sgmodule
```

首次使用前，启用 Surge MITM、信任 Surge 根证书，并打开慢慢买 App →「我的」。无需登录。看到初始化成功通知后，在京东打开商品并进入或点击「图文详情」；比价结果会显示在详情页。

`JDPrice.sgmodule` 已同时包含初始化脚本和默认折线比价脚本。只装这一个模块即可显示图表和价格表。

## 关于功能选择

Surge 官方模块参数 `#!arguments` 不支持枚举选项，不能实现原生参数下拉框。这里移除了文本参数，改用独立模块开关；在 Surge 模块列表启用相应模块即可，无需填写值。

**页内模式只能启用一个**：主模块折线图、助手版、原始版三选一。主模块默认已启用折线图；切换到助手版或原始版时，在 Surge 脚本列表关闭主模块的 `JDPrice-Chart` 响应脚本，再启用相应模式模块。主模块仍保持启用，以保留初始化和 MITM 设置。通知版是请求脚本，可以与一个页内模式并用；隐藏表格模块仅配合主模块折线图。

| 模块 | 功能 |
| --- | --- |
| [JDPrice.sgmodule](https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/JDPrice/JDPrice.sgmodule) | 初始化 + 默认折线图和价格表 |
| [JDPrice-Helper.sgmodule](https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/JDPrice/JDPrice-Helper.sgmodule) | 京东助手版，关闭上游返利和相关通知 |
| [JDPrice-Original.sgmodule](https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/JDPrice/JDPrice-Original.sgmodule) | 原始版价格展示 |
| [JDPrice-Notice.sgmodule](https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/JDPrice/JDPrice-Notice.sgmodule) | 独立价格摘要通知 |
| [JDPrice-HideTable.sgmodule](https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/JDPrice/JDPrice-HideTable.sgmodule) | 隐藏折线图下方的表格 |
| `JDPrice.js` | 初始化适配脚本，由主模块调用 |

Surge 对同一响应只运行第一条匹配的 `http-response` 脚本，因此不要同时打开折线、助手、原始三个页内模式。

## 你给的 URL 为什么重要

```text
https://in.m.jd.com/product/graphext/100209773777.html?mis=81929&mes=...&localeEnum=zh_CN&area=7_538_547_35358
```

这是 JDPrice 监听的京东商品图文详情接口。规则按数字商品编号匹配，不绑定 `100209773777`，查询参数也不会影响匹配；同时支持 `lite-in.m.jd.com`。

慢慢买初始化和京东商品请求是两种不同请求：慢慢买 `/baoliao/center/menu` 用于初始化设备标识；京东 `product/graphext/<编号>.html` 在打开商品的图文详情时触发。仅看到慢慢买请求表示初始化已经过 Surge，不代表京东详情脚本已经触发。

## 触发范围

- 慢慢买初始化：`apapia-sqk-weblogic.manmanbuy.com/baoliao/center/menu`
- 京东商品：`in.m.jd.com/product/graphext/<商品编号>.html`
- 轻量版京东：`lite-in.m.jd.com/product/graphext/<商品编号>.html`
- 模块追加 MITM：`in.m.jd.com`、`lite-in.m.jd.com`、`apapia-sqk-weblogic.manmanbuy.com`

初始化脚本只提取 `c_mmbDevId`，转换后写入 Surge 本机持久化存储。它不会保存完整请求正文、账号密码或京东 Cookie，也不会把设备标识写入仓库。价格信息由所选上游脚本请求慢慢买接口；商品未收录或上游接口不可用时可能没有结果。折线图还需加载 Chart.js CDN。

## 没有价格结果时

1. 确认主模块和 `JDPrice-Chart` 响应脚本都已启用。
2. 进入商品并明确打开「图文详情」。商品列表和普通主图页不会触发。
3. 在 Surge 请求记录中搜索 `graphext`。目标 URL 应含 `in.m.jd.com` 或 `lite-in.m.jd.com`，路径为 `product/graphext/<商品编号>.html`。
4. 如果没有该请求，当前客户端没有请求此图文详情接口，脚本无响应可供处理。若有请求仍无结果，检查 `JDPrice-Chart` 日志、MITM 状态以及慢慢买返回内容。
5. 如果只看到慢慢买初始化请求，返回京东商品页并打开图文详情；初始化地址本身不触发京东比价。

## 兼容性与来源

要求 Surge iOS 5.11+ 或 Surge Mac 5.7+（Core Version 22）。默认折线图依赖慢慢买数据接口与 Chart.js CDN；原始版和通知版使用 WebView 引擎。

- 原 Loon 插件：<https://raw.githubusercontent.com/mw418/Loon/main/plugin/jd_price.plugin>
- 折线脚本：本地 `jd_price1.js`（助手版样式，基于上游 <https://github.com/githubdulong/Script/blob/703861a605bde7f54a060b0f6e2aaab7f7f320ba/jd_price1.js>，京推推返利及通知已关闭）。原 `jd_price2.js`（mw418 折线脚本，2026-12-16 曾打补丁处理 `trendData.info` / `priceRemark.ListPriceDetail` 为 null 的问题）仍保留在仓库中，当前主模块未使用。
- 助手脚本：<https://github.com/githubdulong/Script/blob/703861a605bde7f54a060b0f6e2aaab7f7f320ba/jd_price1.js>
- 原始脚本：<https://github.com/wf021325/qx/blob/cfcf6365f7bc9bc0cdae2538594ca04c96b2c3f0/js/jd_price.js>
- 通知脚本：<https://github.com/mw418/Loon/blob/fd8a70027d4636e07206a8b473a1e93802a61c1e/script/jd_price.js>
