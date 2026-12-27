# 8 Ball Pool Surge 分流规则

根据 2026-12-27 提供的 Surge 抓包生成。推荐先使用主规则集，再按需添加共享服务规则。

| 文件 | 内容 |
| --- | --- |
| [8ballpool.list](./8ballpool.list) | 5 条规则，覆盖抓包中全部 10 个 Miniclip 域名，包括 TCP 9001 游戏连接、资源、玩家资料、活动及官方统计/广告配置 |
| [8ballpool-services.list](./8ballpool-services.list) | 26 条可选精确域名规则，包括 Facebook、头像、Game Center、StoreKit、广告和统计候选服务；这些域名也可能被其他 App 使用 |

## 使用

在 Surge 配置已有的 `[Rule]` 段中加入下面一行，将 `你的策略组名称` 替换成你已有的节点或策略组名。放在可能先命中游戏的其他规则、地区规则和 `FINAL` 之前。

```ini
RULE-SET,https://raw.githubusercontent.com/lxfj/surge/main/rule/8ballpool/8ballpool.list,你的策略组名称
```

若登录、头像或其他配套服务也需要使用同一出口，再添加：

```ini
RULE-SET,https://raw.githubusercontent.com/lxfj/surge/main/rule/8ballpool/8ballpool-services.list,你的策略组名称
```

两份 `.list` 都是外部 `RULE-SET`，文件内不固定出口策略，不需要启用 MITM。规则格式参照 [Surge 官方规则集文档](https://manual.nssurge.com/rules/ruleset.html)。启用共享服务集时，其他 App 访问同一域名的流量也会跟随所选策略；如需继续拦截其中的广告或统计域名，应保留相应拦截规则在前面。

## 抓包依据

本地输入为 `2026-12-27-230308.surgearchive.zip`（294 条请求、53 个目标）和 `2026-12-27-230307.pcap`（8,417 个数据包）。使用归档中的目标域名、请求 User-Agent，以及 PCAP 的 DNS 和明文 TLS ClientHello SNI 交叉核对。

主规则覆盖的 10 个观测域名如下。动态标签以通配表示，规则使用其稳定后缀。

| 观测域名 | 对应内容 |
| --- | --- |
| `56a-8ballpool-mobile-live.pool.miniclippt.com` | 游戏连接；抓到两条 TCP 9001 连接 |
| `v56-mobile-live-config.pool.miniclippt.com` | 版本配置及资源 |
| `persona-live.pool.miniclippt.com` | 玩家资料、头像框等 |
| `yome-live-avatars.pool.miniclippt.com` | 头像资源 |
| `sereng-prod-bacon-cdn.pool.miniclippt.com` | 用户相关接口 |
| `cm.pool.miniclippt.com` | 客户端指标 |
| `newsfeed.miniclippt.com` | 活动与资讯 |
| `*.goliath.atlas.bi.miniclippt.com` | 统计上报 |
| `cm.antares.miniclip.com` | 客户端指标 |
| `m-ads-configs.miniclip.com` | 广告配置 |

`pool.miniclippt.com` 使用后缀匹配，以覆盖游戏版本号、资源和服务节点的变化。其余官方共享服务尽量使用精确域名或较窄的后缀；没有将整个 `miniclip.com`、`apple.com`、`googleapis.com`、`facebook.com` 或云服务 IP 段全部纳入。

## 范围和验证

- PCAP 中的游戏 DNS 响应是 `198.18.0.0/15` 范围的 Surge 虚拟地址，归档的部分远端地址标为代理出口。因此不生成 IP 规则，也不添加全局 TCP 9001 端口规则。
- `relay.mapixdev.com` 的 User-Agent 为 AyuGram，`sessions.bugsnag.com` 的 User-Agent 为 Surge，均不纳入游戏规则。其他通讯软件 IP、Microsoft Edge、iCloud 同步、定位及系统推送同样排除。
- `kalert.iossq.app` 虽使用了游戏 User-Agent，但无法仅凭此次抓包确认它是官方服务，因此不默认纳入。
- 共享服务集只表示本次抓包中的相关候选服务，不表示全部是游戏必需依赖。部分广告域名只有 DNS 记录，无法仅凭查询确认所属 App；StoreKit/App Attest 也出现了沙盒/开发环境域名。
- 已进行本地格式、重复项及抓包域名覆盖检查。未在 iPhone 上进行实际登录或对局验证；这次抓包未出现的区域节点、后续版本及完整支付流程仍需后续抓包确认。

仓库仅保存规则和使用说明，原始抓包、请求正文、认证信息及用户标识留在本地。
