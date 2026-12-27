# Surge 分流规则

各软件的规则按目录分别维护。此 `rule/` 目录与仓库根目录的 `sgmodule/` 同级。

| 软件 | 规则与说明 |
| --- | --- |
| 8 Ball Pool | [8ballpool](./8ballpool/) |

## 目录结构

```text
surge/
├── sgmodule/           # Surge 模块
└── rule/               # 各软件分流规则
    ├── README.md       # 规则总索引
    └── 8ballpool/      # 8 Ball Pool
```

后续新增软件时，在 `rule/` 下创建与 `8ballpool/` 同级的目录，放入对应规则集和使用说明，并在上面的表格中添加入口。
