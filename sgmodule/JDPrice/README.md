# JDPrice｜Surge 京东历史价格模块

从 [Loon 京东比价插件](https://raw.githubusercontent.com/mw418/Loon/main/plugin/jd_price.plugin) 转换而来。先从慢慢买 App 获取设备标识，再在京东商品的「图文详情」请求上显示历史价格。支持折线图、京东助手版、原始版、通知版和隐藏价格表。

## 先看这里：修复京东页面不触发

模块监听的是京东图文详情接口，不是京东首页或商品列表。打开一个商品后，进入或点击 **「图文详情」**，京东才会请求 `in.m.jd.com/product/graphext/<商品编号>.html`。新版规则同时匹配 `in.m.jd.com` 和 `lite-in.m.jd.com`。

如果原来的模块装在仓库旧地址，请移除旧模块，再用下面新的订阅地址重新安装。已存在的安装记录可能仍指向旧路径。

安装链接：

```text
https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/JDPrice/JDPrice.sgmodule
```

## Surge 没有参数下拉框

Surge 官方 `#!arguments` 模块参数只有文本值和默认值，不支持定义选项列表或枚举下拉框。本目录改用独立模块作为开关：在 Surge 的模块列表里启用想要的功能，不需要输入参数。

模块启停就像选择项。**页内展示模式只能启用一个**：折线图、京东助手版、原始版三者选一。通知版可以和一种页内展示一起启用；隐藏价格表只和折线图一起启用。

## 文件与订阅地址

| 模块 | 用途 | 安装地址 |
| --- | --- | --- |
| `JDPrice.sgmodule` | 初始化设备标识及启用所需 MITM 主机；保持开启 | <https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/JDPrice/JDPrice.sgmodule> |
| `JDPrice-Chart.sgmodule` | 折线图和历史价格表；默认推荐 | <https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/JDPrice/JDPrice-Chart.sgmodule> |
| `JDPrice-Helper.sgmodule` | 京东助手价格展示；上游返利和相关通知已关闭 | <https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/JDPrice/JDPrice-Helper.sgmodule> |
| `JDPrice-Original.sgmodule` | 原始版历史价格展示 | <https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/JDPrice/JDPrice-Original.sgmodule> |
| `JDPrice-Notice.sgmodule` | 独立通知式价格摘要，不修改商品页 | <https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/JDPrice/JDPrice-Notice.sgmodule> |
| `JDPrice-HideTable.sgmodule` | 隐藏折线图下方的历史价格表 | <https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/JDPrice/JDPrice-HideTable.sgmodule> |
| `JDPrice.js` | 本机初始化脚本，由初始化模块自动调用 | <https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/JDPrice/JDPrice.js> |

在 Surge 的模块页面选择「从 URL 安装」，粘贴要使用的模块地址。基准初始化模块保持启用，再从折线图、京东助手版、原始版中选一个。其余模块按需开启。

## 首次初始化

1. 安装并启用 `JDPrice.sgmodule`。
2. 在 Surge 中启用 MITM、安装并信任 Surge 根证书，并启用脚本运行。
3. 打开慢慢买 App，进入「我的」页面。无需登录。
4. 等待 JDPrice 的初始化成功通知。
5. 保持初始化模块开启；脚本会在设备标识变化时更新本机存储，值未变化时不重复通知。

初始化请求必须经过 Surge，且请求正文含 `c_mmbDevId` 字段。脚本只提取这个设备标识，并在 Surge 本机持久化存储中写入比价脚本需要的字段；不会保存完整请求正文、慢慢买账号密码或京东 Cookie，也不会将设备标识写入 GitHub。

## 建议配置

### 折线图（推荐）

启用 `JDPrice.sgmodule` 和 `JDPrice-Chart.sgmodule`。进入京东商品，点「图文详情」。如只想看图表，再启用 `JDPrice-HideTable.sgmodule`。

### 其他展示方式

保持 `JDPrice.sgmodule`，并在三个页内模块中只开一个：

- 折线图：`JDPrice-Chart.sgmodule`
- 京东助手：`JDPrice-Helper.sgmodule`
- 原始版：`JDPrice-Original.sgmodule`

如需独立通知，另启用 `JDPrice-Notice.sgmodule`。通知脚本匹配商品详情请求，和页内响应脚本分属不同请求阶段，可以并用。

Surge 对同一响应只运行第一条匹配的 `http-response` 脚本；所以不要同时开启多个页内展示模块，否则模块顺序会决定哪个模式生效。

## 流量匹配与 MITM

- 初始化请求：`https?://apapia-sqk-weblogic.manmanbuy.com/baoliao/center/menu`
- 京东详情请求：`https?://in.m.jd.com/product/graphext/<商品编号>.html`
- 轻量版京东详情请求：`https?://lite-in.m.jd.com/product/graphext/<商品编号>.html`
- MITM 主机：`in.m.jd.com`、`lite-in.m.jd.com`、`apapia-sqk-weblogic.manmanbuy.com`

模块不会把历史价格数据预先下载到本机。启用展示模式后，由相应上游脚本请求慢慢买价格接口；商品未收录、上游接口变化、连接失败或详情接口未触发时，页面不会出现价格结果。折线图页面引用 ECharts CDN，设备需能加载该资源。

## 排查步骤

### 收到初始化成功，但商品详情没有比价

1. 检查旧模块是否已移除，并安装新目录的模块链接。
2. 保持 `JDPrice.sgmodule` 和一个页内展示模块启用。
3. 确认 Surge 的总 MITM 开关打开、证书已信任；所需主机已由模块追加。
4. 进入商品后明确点击或打开「图文详情」，等待该页面完成加载。
5. 在 Surge 请求记录中查找 `in.m.jd.com/product/graphext/` 或 `lite-in.m.jd.com/product/graphext/`。没有这条请求表示当前京东页面没有触发被监控的详情接口。
6. 有请求但页面无结果时，检查对应脚本日志和通知；慢慢买可能没有该商品的价格数据，或接口返回了错误。
7. 如果 Surge 的其他规则拒绝了京东或慢慢买相关请求，将该冲突规则停用后重试。

### 初始化没有通知

确认 `JDPrice.sgmodule` 已启用，慢慢买 App 流量经过 Surge，并重新打开「我的」。检查请求记录中是否有 `apapia-sqk-weblogic.manmanbuy.com/baoliao/center/menu`。若请求正文没有 `c_mmbDevId`，脚本会提示重新打开慢慢买页面。

### 隐藏价格表不起作用

确认同时启用了 `JDPrice-Chart.sgmodule` 与 `JDPrice-HideTable.sgmodule`。隐藏表格模块不隐藏折线图，也不影响京东助手和原始版。

### 新版京东仍无匹配请求

本模块只适用于请求图文详情端点的京东版本。若请求记录中没有上述两个 `graphext` 地址，该客户端版本走了不同的商品详情接口；当前价格展示脚本无法处理那个响应格式。记录实际请求的主机和路径即可定位下一步适配点。

## 兼容性和来源

要求 Surge iOS 5.11+ 或 Surge Mac 5.7+（Core Version 22）。原始版和通知版使用 WebView 引擎。引用的上游脚本固定到已检查的 Git 提交；京东页面结构、慢慢买接口和价格覆盖范围仍由上游服务决定。

- 原 Loon 插件：<https://raw.githubusercontent.com/mw418/Loon/main/plugin/jd_price.plugin>
- 折线脚本：<https://github.com/mw418/Loon/blob/056068ea8f2c474ac93778b4b4cea72bfee09b14/script/jd_price2.js>
- 京东助手脚本：<https://github.com/githubdulong/Script/blob/703861a605bde7f54a060b0f6e2aaab7f7f320ba/jd_price1.js>
- 原始脚本：<https://github.com/wf021325/qx/blob/cfcf6365f7bc9bc0cdae2538594ca04c96b2c3f0/js/jd_price.js>
- 通知脚本：<https://github.com/mw418/Loon/blob/fd8a70027d4636e07206a8b473a1e93802a61c1e/script/jd_price.js>
