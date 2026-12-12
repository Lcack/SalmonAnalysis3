# SalmonAnalysis3
[项目介绍(简体中文)](#项目介绍)  
[Project Introduction(English)](#Project-Introduction)  
[プロジェクト紹介(日本語)](#プロジェクト紹介)

## 项目介绍
这是一个基于自定义武器评分的斯普拉遁3鲑鱼跑模式的分析网页

### 使用方法
- 通过在武器页面的各个武器进行自定义打分，所有打工场次都会基于自定义的武器评分进行计算
- 自定义的打分结果文件可以下载下来，分享给需要的朋鱿
- 在「扭蛋预测」页面导入 nxapi 的 splatoon3-seed gear JSON 后，可按场次预测熊先生奖励进度条每一格的内容，并计算达到金钱、饮料券、碎片目标所需的最少局数。

### 数据来源
- 往期打工数据基于[Splatoon3 Wiki (JP)](https://wikiwiki.jp/splatoon3mix/)
- 最新数据基于[Splatoon3.ink](https://splatoon3.ink/)

### 武器六维分析
基于 12.0.0 打工参数快照，对 71 把武器的击杀、射程、涂墨、整箱伤害、清杂和射击硬直进行数值评估。清杂场景按解包配置的最高危险度 Level 8（333%）设置：30 只同屏目标、按出现权重的 20/8/2 构成、5 列点阵间距 3.16。六维默认采用 0.5–5.0 分，高分更强，可在网页中自定义覆盖；硬直专指弹丸射出后到开始潜墨的等待。63 把普通武器的总分采用三类任务的耦合模型，映射为 1–5 分并定为 C、B、A、S、S+；8 把熊武器保留原总分与等级。

方法、分类横评、中文图表与完整结果见[鲑鱼跑全武器六维数值分析](docs/weapon-analysis.md)。

### 本地运行
需要 Python 3。双击 `start_local.bat`，或在项目目录执行 `python -m http.server 8080`，然后打开 <http://127.0.0.1:8080/index.html>。

不要直接双击 `index.html`：浏览器会拦截 `file://` 下的 JSON 请求，数据无法加载。

扭蛋预测使用 12.0.0 的奖励配置，需要配合 nxapi 的 `splatoon3-seed` 导出的 gear JSON 使用。

### 声明
- 本项目为粉丝自制工具，采用 MIT License 开源，与任天堂没有关联，也未获得其认可或赞助。所有产品名称、标志和品牌均为其各自所有者的财产。
- 项目涉及数据存在错误可联系我进行修正或删除。


## Project Introduction
This is a Splatoon 3 Salmon Run analysis website based on customized weapon ratings.

### How to Use
- By assigning custom scores to various weapons on the weapon page, all Salmon Run shifts will be calculated based on these personalized ratings.
- The custom scoring file can be downloaded and shared with other inklings and octolings who might need it.
- On the "Gacha Forecast" page, import a gear JSON exported by nxapi's splatoon3-seed to predict each slot of the Grizzco reward meter per schedule, and calculate the minimum shifts needed for money, drink ticket and chunk targets.

### Local Preview
Requires Python 3. Double-click `start_local.bat`, or run `python -m http.server 8080` in the project directory, then open <http://127.0.0.1:8080/index.html>.

Do not open `index.html` directly: browsers block JSON requests from `file://`, so the data will not load.

### Data Sources
- Historical Salmon Run data is based on [Splatoon3 Wiki (JP)](https://wikiwiki.jp/splatoon3mix/).
- The latest data is based on [Splatoon3.ink](https://splatoon3.ink/).

### Disclaimer
- This project is a fan-made tool, open-sourced under the MIT License, and is not affiliated with, endorsed, or sponsored by Nintendo. All product names, logos, and brands are property of their respective owners.
- If there are errors in the data involved in the project, please contact me for correction or removal.


## プロジェクト紹介
これはカスタム武器評価に基づいた『スプラトゥーン3』サーモンラン専用の解析ウェブサイトです。

### 使用方法
- 武器ページにて各武器にカスタム評価（スコア）を付けることで、すべてのバイトスケジュールがその評価に基づいて計算されます。
- カスタム評価の結果ファイルはダウンロードして、他のバイターの仲間たちに共有することが可能です。
- 「ガチャ予測」ページで nxapi の splatoon3-seed の gear JSON をインポートすると、シフトごとにクマサン報酬メーターの各マスの内容を予測し、金額・ドリンクチケット・欠片の目標に必要な最小バイト回数を計算できます。

### ローカル実行
Python 3 が必要です。`start_local.bat` をダブルクリックするか、プロジェクトのディレクトリで `python -m http.server 8080` を実行し、<http://127.0.0.1:8080/index.html> を開いてください。

`index.html` を直接開かないでください。`file://` ではブラウザが JSON の読み込みをブロックするため、データが表示されません。

### データソース
- 過去のシフトデータは [Splatoon3 Wiki (JP)](https://wikiwiki.jp/splatoon3mix/) に基づいています。
- 最新データは [Splatoon3.ink](https://splatoon3.ink/) に基づいています。

### 免責事項
- 本プロジェクトはファンによる非公式ツールであり、MITライセンスの下でオープンソースとして公開されています。任天堂株式会社とは一切関係がなく、承認やスポンサーを受けたものでもありません。すべての製品名、ロゴ、ブランドは、それぞれの所有者に帰属します。
- プロジェクト内のデータに誤りがある場合は、修正または削除いたしますのでご連絡ください。
