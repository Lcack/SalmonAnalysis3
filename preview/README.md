# 本地预览

## 直接打开

完整解压项目后，用 Chrome 或 Edge 双击打开根目录的 `index.html`，即可离线使用。手动修改 JSON 后运行 `node build_offline.js` 刷新离线数据。

## 本地服务器预览

双击 `start-preview.bat`，会在本机启动只读静态服务器并自动打开整个网站（首页、历史记录、活动统计、武器评分）。

也可以直接运行：

```powershell
python preview/serve_local.py
```

- 端口从 8765 开始自动找空闲端口；
- 关闭命令行窗口即停止服务器；
- 通过 HTTP 访问时直接读取 `data/` 下的 JSON，适合预览尚未生成离线快照的更改；
- 图片、图表和武器原始数据都会按线上同样的方式加载，适合检查界面改动。

## 武器原始数据单页

`weapon-raw-viewer.html` 是一个自包含的单文件页面，数据全部内嵌，双击即可打开，不需要服务器。用于快速查看某把武器在全部版本中的原始参数与参数变化。

重新生成：

```powershell
python data/build_all_versions.py      # 合并各版本 PVP + PVE 参数
python data/build_weapon_history.py    # 生成跨版本变化索引
python data/build_raw_viewer.py        # 生成原始数据单页
```

- 版本号显示规则：`1200 → 12.0`、`1110 → 11.10`、`099 → 0.99`、`300 → 3.00`；
- 原始参数两列表格支持按参数名或值筛选；
- 随版本变化的参数只显示发生变化的参数与变化点，新增/删除的字段显示 `（无）`。

数据来源为 `data/weapon_data_{version}/`（`data/weapon_versions.json` 记录各版本可用武器），由解包仓库 `data/parameter/{version}/weapon` 的普通参数与 Coop 覆盖合并而成，Coop 参数优先。
