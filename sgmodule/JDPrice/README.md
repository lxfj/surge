# 京东比价（Surge 模块）

原版 Loon 插件 `mw418/Loon` 的 `jd_price.plugin` 1:1 转换的 Surge 模块，一个功能没加、一个功能没删。

在京东商品的「图文详情」页展示历史价格，帮你判断现在是不是好价。

## 使用方法

1. 先打开**慢慢买 App →「我的」**页面（不用登录），提示「取 ck 成功」就表示设备标识已经存好了。
2. 再打开**京东商品详情 →「图文详情」**，页面顶部就会出现比价结果。

## 开关说明

在 Surge 里点开这个模块，参数表里有 6 个开关（默认开获取 token 和折线版）：

| 参数 | 作用 | 默认 |
| --- | --- | --- |
| get_token | 获取 token：打开慢慢买「我的」时保存设备标识 | 开 |
| jd_helper | 京东助手（禁用通知）：助手版比价，红色汇总表 + 折线图 | 关 |
| original | 原始版：原始版价格展示 | 关 |
| popup | 弹窗版：弹窗通知版比价 | 关 |
| line_chart | 折线版：折线图版比价 | 开 |
| hide_table | 折线不展示表格：折线版不展示下方表格 | 关 |

注意：原始版、助手版、折线版是三种页面内展示方式，**不要同时开**。Surge 对同一个响应只会执行第一个匹配到的 `http-response` 脚本，同时开也只生效一个。获取 token（get_token）是请求脚本，可以和任意一个页面版同时开。

**重要：上面这 6 个开关在 Surge 里只是用来辨认的，拨动它们并不能真正打开或关闭脚本。**这是因为 Surge 的脚本行没有 `enable` 这个参数（Loon 里有，Surge 里没有），模块里的 `enable=...` 会被 Surge 忽略。想真正开关某个脚本，请在 Surge 的**脚本**列表里找到对应的脚本（比如「京东比价获取token」）直接打开或关闭。

## 包含的脚本

| 脚本 | 类型 | 触发地址 | 来源 |
| --- | --- | --- | --- |
| 京东比价获取token | http-request | `apapia-sqk-weblogic.manmanbuy.com/baoliao/center/menu` | [mw418/Loon](https://raw.githubusercontent.com/mw418/Loon/main/script/jd_price.js) |
| 京东助手 | http-response | `in.m.jd.com/product/*.html` | [githubdulong/Script](https://raw.githubusercontent.com/githubdulong/Script/master/jd_price1.js) |
| 京东比价原始版 | http-response | `in.m.jd.com/product/graphext/*.html` | [wf021325/qx](https://raw.githubusercontent.com/wf021325/qx/master/js/jd_price.js) |
| 京东比价弹窗版 | http-request | `in.m.jd.com/product/graphext/*.html` | [mw418/Loon](https://raw.githubusercontent.com/mw418/Loon/main/script/jd_price.js) |
| 京东比价折线版 | http-response | `in.m.jd.com/product/graphext/*.html` | [mw418/Loon](https://raw.githubusercontent.com/mw418/Loon/main/script/jd_price2.js) |

脚本没有固定到某个提交，用的是各仓库 `main` / `master` 分支的最新版。

## MITM 主机名

`in.m.jd.com`、`apapia-sqk-weblogic.manmanbuy.com`。首次使用前需要在 Surge 里开启 MITM 并信任 Surge 的根证书。

## 没反应时先查这些

1. 确认模块和对应脚本已启用，先打开慢慢买 App「我的」拿到 token。
2. 一定要点进「图文详情」，只看商品主图是不会触发的。
3. 在 Surge 的请求记录里搜 `graphext`，看请求有没有走、脚本有没有报错；再检查 MITM 是否正常。
4. 慢慢买的接口偶尔会限流（比如返回“访问人数过多，需登录验证”），过一会儿再试，或者换个版本（助手版 / 折线版）试试。

## 兼容

Surge iOS 5.9+ / Mac 5.5+（参数表功能需要这个版本以上）。
