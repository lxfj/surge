# JDPrice｜Surge 京东历史价格模块

将 [Loon 专属京东比价插件](https://raw.githubusercontent.com/mw418/Loon/main/plugin/jd_price.plugin) 转为 Surge 模块。进入京东商品详情后，模块会向慢慢买查询价格记录，并把结果插入商品图文详情页；也可选择通知式摘要。

## 文件

- `JDPrice.sgmodule`：Surge 模块，包含模式参数、请求匹配、MITM 主机和表格显示规则。
- `JDPrice.js`：初始化脚本，从慢慢买应用请求中提取比价所需的设备标识，并保存到 Surge 本机持久化存储。

安装链接：<https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/JDPrice/JDPrice.sgmodule>

## 功能

- **折线图**：商品页内插入价格趋势图和历史价格表；默认模式。
- **京东助手**：使用京东购物助手脚本，显示价格信息，并关闭脚本中的返利及相关通知功能。
- **原始版**：使用早期京东比价脚本，在商品页内显示历史比价结果。
- **独立弹窗**：在页内展示之外，为商品详情请求增加比价通知；可与其中一种页内模式同时开启。
- **隐藏价格表**：只在折线图模式下生效，保留图表并隐藏图表下方的表格。
- **初始化开关**：控制是否从慢慢买请求中获取设备标识。完成一次初始化后可关闭；换设备或需重新初始化时再打开。

页内模式为互斥选择：同一时间选择 `chart`、`helper`、`original` 或 `off` 之一。

## 安装

1. 在 Surge 中打开「模块」并选择从 URL 安装。
2. 添加模块链接：

   ```text
   https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/JDPrice/JDPrice.sgmodule
   ```

3. 启用此模块。
4. 在 Surge 设置中启用脚本运行与 MITM，安装并信任 Surge 的根证书。
5. 保持模块参数 `setup=true`，打开慢慢买 App 的「我的」页面。无需登录。
6. 收到「初始化成功」通知后，打开京东商品详情页查看比价结果。
7. 初始化成功后可将 `setup` 改成 `false`，避免重复检查初始化请求。

首次初始化时，慢慢买请求必须经过 Surge，且请求中包含 `c_mmbDevId` 字段。支持主机已写入模块的 MITM 列表：`in.m.jd.com` 和 `apapia-sqk-weblogic.manmanbuy.com`。

## 参数

| 参数 | 默认值 | 可选值 | 说明 |
| --- | --- | --- | --- |
| `mode` | `chart` | `chart`、`helper`、`original`、`off` | 页内展示方式。`off` 关闭页内模式；独立弹窗由 `popup` 单独控制。 |
| `popup` | `false` | `true`、`false` | 开启独立通知式比价。 |
| `hide_table` | `false` | `true`、`false` | 折线图模式下隐藏价格表；其他模式不受影响。 |
| `setup` | `true` | `true`、`false` | 开启慢慢买设备标识初始化。首次使用保持开启。 |

### 建议组合

| 用途 | `mode` | `popup` | `hide_table` | `setup` |
| --- | --- | --- | --- | --- |
| 折线图和表格（默认） | `chart` | `false` | `false` | 初始化后可改 `false` |
| 只看折线图 | `chart` | `false` | `true` | 初始化后可改 `false` |
| 京东助手 | `helper` | `false` | `false` | 初始化后可改 `false` |
| 原始页内比价 | `original` | `false` | `false` | 初始化后可改 `false` |
| 折线图并显示通知 | `chart` | `true` | 按需 | 初始化后可改 `false` |
| 不显示页内内容，只发通知 | `off` | `true` | `false` | 初始化后可改 `false` |

## 触发范围和数据流程

模块只匹配以下请求：

- 慢慢买初始化：`apapia-sqk-weblogic.manmanbuy.com/baoliao/center/menu`
- 京东商品图文详情：`in.m.jd.com/product/graphext/<商品编号>.html`

初始化脚本从慢慢买请求正文中读取 `c_mmbDevId`，并在本机写入 Surge 持久化存储的 `慢慢买CK`、`manmanbuy_val` 两个字段。它不会保存完整请求正文、账号密码或京东 Cookie，也不会把设备标识写入本仓库。通知只报告初始化状态，不包含该标识。

价格数据由所选上游脚本向慢慢买接口查询。折线图由上游脚本生成，图表使用 ECharts；设备需要能加载图表脚本引用的 CDN 资源。价格数据由慢慢买提供，查询失败、未收录的商品或平台接口变动都可能导致无结果。

## 常见问题

### 打开商品页没有结果

1. 确认 Surge 正在运行，模块已启用。
2. 确认 `mode` 不是 `off`，且脚本与 MITM 已开启。
3. 确认已安装并信任 Surge 根证书，MITM 包含京东和慢慢买主机。
4. 确认打开的是京东 App 的商品图文详情，且请求路径匹配 `product/graphext/<商品编号>.html`。列表页或不经过该接口的商品页面不会触发。
5. 检查 Surge 的脚本日志与通知；慢慢买可能暂未收录此商品，或当前接口不可用。

### 初始化通知没有出现

保持 `setup=true`，确认慢慢买 App 请求经过 Surge，并重新打开慢慢买「我的」页面。若通知提示缺少设备标识，更新慢慢买 App 后再触发一次初始化。

### 已关闭初始化后更换了设备

将 `setup` 改回 `true`，在新设备上打开慢慢买「我的」完成初始化，然后再关闭该参数。

### 折线图不显示或下方表格仍然可见

`hide_table` 只影响 `mode=chart`。折线图依赖商品详情响应正文及 ECharts CDN；确认 MITM、网络连接和页面是否命中。隐藏表格时设置 `hide_table=true`，保留图表。

### 改了参数但行为未变

确认已保存模块参数并重新启用模块。`mode` 一次只能选一个值；需要独立通知时另将 `popup=true`。

## 版本与兼容性

模块使用 Surge 参数表及条件行，要求 **Surge iOS 5.11+ 或 Surge Mac 5.7+**（Core Version 22）。`original` 和 `popup` 模式使用 WebView JavaScript 引擎。默认 `chart` 模式使用慢慢买折线图脚本及 ECharts。

模块引用的上游脚本固定到经过检查的 Git 提交，避免上游 `main` / `master` 更新后静默改变行为。上游接口、京东页面结构及慢慢买数据服务仍可能发生变化。

## 来源

- 原 Loon 插件：<https://raw.githubusercontent.com/mw418/Loon/main/plugin/jd_price.plugin>
- 折线脚本：<https://github.com/mw418/Loon/blob/056068ea8f2c474ac93778b4b4cea72bfee09b14/script/jd_price2.js>
- 京东助手脚本：<https://github.com/githubdulong/Script/blob/703861a605bde7f54a060b0f6e2aaab7f7f320ba/jd_price1.js>
- 原始脚本：<https://github.com/wf021325/qx/blob/cfcf6365f7bc9bc0cdae2538594ca04c96b2c3f0/js/jd_price.js>
- 弹窗脚本：<https://github.com/mw418/Loon/blob/fd8a70027d4636e07206a8b473a1e93802a61c1e/script/jd_price.js>
