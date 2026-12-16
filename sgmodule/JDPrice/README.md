# 京东比价（Surge 模块）

原版 Loon 插件 `mw418/Loon` 的 `jd_price.plugin` 1:1 转换的 Surge 模块，一个功能没加、一个功能没删。

在京东商品的「图文详情」页展示历史价格，帮你判断现在是不是好价。

## 使用方法

1. 先装好**获取 Token 脚本**（见下面“获取 Token 脚本”一节，二选一：装独立模块，或者手动加到 Surge 的脚本功能里）。
2. 打开**慢慢买 App →「我的」**页面（不用登录），提示「取 ck 成功」就表示设备标识已经存好了。
3. 再打开**京东商品详情 →「图文详情」**，页面顶部就会出现比价结果。

## 获取 Token 脚本（已分离）

获取 token 的脚本已经从主模块里分离出来，单独成一个文件，方便直接在 Surge 的脚本列表里开关。

**方法一：装独立模块**

在 Surge 里安装新模块，粘贴这个链接：

`https://raw.githubusercontent.com/lxfj/surge/main/sgmodule/JDPrice/JDPrice-GetToken.sgmodule`

装好以后它会出现在 Surge 的脚本列表里，名字叫「京东比价获取token」，想开就开、想关就关。

**方法二：手动加到 Surge 的脚本功能里**

在 Surge 的脚本列表里新增一个脚本，按下面这样填：

| 项目 | 填什么 |
| --- | --- |
| 名称 | 京东比价获取token |
| 类型 | http-request |
| 匹配地址（pattern） | `^https?://apapia-sqk-weblogic\.manmanbuy\.com/baoliao/center/menu$` |
| 脚本地址（script-path） | `https://raw.githubusercontent.com/mw418/Loon/main/script/jd_price.js` |
| 需要请求体（requires-body） | 开 |
| 超时（timeout） | 60 秒 |

另外要在 MITM 主机名里加上 `apapia-sqk-weblogic.manmanbuy.com`（方法一的独立模块已经自带了，方法二需要自己加）。

**用法：**装好并启用后，打开慢慢买 App「我的」页面，就会弹出「获取ck成功」的通知，token 就存好了。平时不想让它再获取，就在脚本列表里把它关掉。

## 开关说明

在 Surge 里点开主模块，参数表里有 5 个开关（默认只开折线版）：

| 参数 | 作用 | 默认 |
| --- | --- | --- |
| jd_helper | 京东助手（禁用通知）：助手版比价，红色汇总表 + 折线图 | 关 |
| original | 原始版：原始版价格展示 | 关 |
| popup | 弹窗版：弹窗通知版比价 | 关 |
| line_chart | 折线版：折线图版比价 | 开 |
| hide_table | 折线不展示表格：折线版不展示下方表格 | 关 |

注意：原始版、助手版、折线版是三种页面内展示方式，**不要同时开**。Surge 对同一个响应只会执行第一个匹配到的 `http-response` 脚本，同时开也只生效一个。

**重要：上面这 5 个开关在 Surge 里只是用来辨认的，拨动它们并不能真正打开或关闭脚本。**这是因为 Surge 的脚本行没有 `enable` 这个参数（Loon 里有，Surge 里没有），模块里的 `enable=...` 会被 Surge 忽略。想真正开关某个脚本，请在 Surge 的**脚本**列表里找到对应的脚本直接打开或关闭。

## 主模块包含的脚本

| 脚本 | 类型 | 触发地址 | 来源 |
| --- | --- | --- | --- |
| 京东助手 | http-response | `in.m.jd.com/product/*.html` | [githubdulong/Script](https://raw.githubusercontent.com/githubdulong/Script/master/jd_price1.js) |
| 京东比价原始版 | http-response | `in.m.jd.com/product/graphext/*.html` | [wf021325/qx](https://raw.githubusercontent.com/wf021325/qx/master/js/jd_price.js) |
| 京东比价弹窗版 | http-request | `in.m.jd.com/product/graphext/*.html` | [mw418/Loon](https://raw.githubusercontent.com/mw418/Loon/main/script/jd_price.js) |
| 京东比价折线版 | http-response | `in.m.jd.com/product/graphext/*.html` | [mw418/Loon](https://raw.githubusercontent.com/mw418/Loon/main/script/jd_price2.js) |

脚本没有固定到某个提交，用的是各仓库 `main` / `master` 分支的最新版。

## MITM 主机名

- 主模块：`in.m.jd.com`。
- 获取 Token 脚本：`apapia-sqk-weblogic.manmanbuy.com`（独立模块自带）。

首次使用前需要在 Surge 里开启 MITM 并信任 Surge 的根证书。

## 没反应时先查这些

1. 确认主模块和对应脚本已启用，先打开慢慢买 App「我的」拿到 token。
2. 一定要点进「图文详情」，只看商品主图是不会触发的。
3. 在 Surge 的请求记录里搜 `graphext`，看请求有没有走、脚本有没有报错；再检查 MITM 是否正常。
4. 慢慢买的接口偶尔会限流（比如返回“访问人数过多，需登录验证”），过一会儿再试，或者换个版本（助手版 / 折线版）试试。

## 兼容

Surge iOS 5.9+ / Mac 5.5+（参数表功能需要这个版本以上）。
