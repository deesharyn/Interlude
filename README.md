# 幕间 Interlude

1.3.0 新增照片墙、幕间模式、自定义分类和场景配图。沿用原有场记板图标、应用标识与数据路径，升级无需迁移素材。

一款给编剧用的本地 Mac 素材库。首页保留索引和快速记录框，进入分类后，卡片与素材详情并排显示。使用 Swift、AppKit、WKWebView 与 SQLite，无需常驻服务。桌面端离线可用。

## 开始使用

1. 首页写下原话或见闻，选择对白、人物、动作、场景、事件或念头。标签以空格分隔。点「收集」或按 ⌘ Return。未提交的草稿不会随退出保存。
2. 从「最近拾取」或分类进入详情，点铅笔补充来源、戏眼分析、试写方向。仅场景卡片可以添加一张配图，支持本地选择、拖放、更换和移除。没有戏眼分析的记录会列入「待整理」。
3. 用 ⌘ F 搜索原文、标签、分析和来源，多个关键词用空格分隔。点击星标收藏。素材仓库支持卡片和列表两种显示。
4. 点「素材分类」或「剧本项目」旁的加号创建分类或项目，在对应页面点「新增卡片」直接归档，从素材详情加入一个或多个项目。「灵感碰撞」随机选出最多三种不同类别的素材。
5. 移除的素材保留在回收站，点对应条目可恢复。正式库第一次启动为空。

6. 鼠标移到首页照片上可预览，点击进入照片墙。点「管理照片」选中位置，换图、修改说明或移动顺序，保存后生效。点「幕间模式」用已收集的对白搭配照片放映。按 Esc 返回。

| 快捷键 | 功能 |
| --- | --- |
| ⌘ N | 聚焦首页记录框 |
| ⌘ Return | 在首页提交记录 |
| ⌘ 1 / ⌘ 2 | 首页 / 全部素材 |
| ⌘ F | 全库搜索 |
| ⌘ , | 偏好设置 |

## 数据与迁移

数据库保存在 `~/Library/Application Support/Shixi/Shixi.sqlite`。项目仓库只管理软件代码。SQLite 中以版本化 JSON 存储个人库，每次修改整体提交，适合个人小型素材库。两个入口同时修改时会拒绝旧版本提交，提示重新加载后重试。

照片在本机转成 JPEG，按比例缩小到最长边 1440 像素（场景）或 950 像素（照片墙），原文件不变。场景支持 JPG、PNG、WebP，照片墙另支持 AVIF，每张最大 20 MB。配图和照片墙随库保存和备份，图片较多时会增加保存时间和备份体积。卡片改为其他分类并保存后会移除配图。旧版预设插画只在场景显示。升级后请使用新版程序和命令行写入，旧版无法识别新增字段。

已有库每天首次修改前自动快照到同目录的 Backups，保留最近 30 份日常快照。恢复已有库前额外生成一份备份。偏好设置可打开库目录、手动导出和恢复 JSON。恢复会替换整个库，导出包括回收站，均为明文。建议定期另存到独立存储设备。切勿把个人数据放进 Git 仓库。

## 对话归档

应用内没有 AI 模型。可由有本机操作权限的 Codex 在对话中完成分析，通过应用自带命令行入口提交。只将愿意分享给对话服务的内容发到对话中。以下命令会实际新增一条虚构示例，按需运行。

```sh
"$HOME/Applications/幕间 Interlude.app/Contents/MacOS/Interlude" --add <<'JSON'
{"raw":"不用送了，楼道灯是好的。","type":"对白","title":"楼道灯","place":"虚构示例","tags":["告别","克制"],"beat":"说灯亮着，给对方一个留下的理由。","scene":"让送行的人在门口听完最后一层脚步声。","request":"example-staircase-01"}
JSON
```

只要求 raw。未指定 type 时默认为对白。同一次提交重试应复用 request，不同见闻用不同标识。成功后输出真实编号。切回应用时会重新读取，编辑弹窗打开时先完成编辑再切换。原始记录与创作设想分开，未给出的现场信息留空。

## 构建与验证

在安装了 Apple Command Line Tools 的 Mac 上运行。目标为 macOS 14 及以上，默认编译为本机架构。无需下载第三方库。

```sh
./build.sh
./test.sh
open "build/幕间 Interlude.app"
```

构建产物为本地临时签名，未做 Apple 公证。测试使用临时目录，覆盖真实 WebKit 界面、写入、收藏、回收站、项目关系、命令行请求去重、冲突保护与备份恢复。界面测试需在图形登录会话运行。

- `Sources/main.swift` 实现窗口、菜单、本地文件交互及命令行入口。
- `Sources/Store.swift` 实现数据库事务、校验与备份。
- `Resources/` 包含本地界面、应用图标与原创矢量插画。
- `Tests/StoreTests.swift` 测试独立数据库及恢复流程。

## 首页台词和外观

首页自带 18 部电影的台词短句，离线可用。每次启动、从其他应用切回首页、从库内返回首页或点片名旁的 ↻ 时随机抽取，一轮内不重复。中文台词统一用简体普通话表达，外语台词保留原文并在片名后附中文译文。片名一律用中文。选句依据公开剧本、片段及对白资料，标点和节选断句可能与不同发行版本有差异。台词进度和外观保存在本机偏好设置中，不进入素材库或导出的备份。

在首页右上角点「外观」，先比较日光、暖纸、夜场、银幕四套预设，再微调配色、标题字体、界面图标线宽和切换动效。点「重播动效」预览，点「应用外观」保存，按 Esc 取消。系统减少动态效果设置优先。楷体不可用时回退宋体。

### 台词参考

- 中文　[一一](https://www.1905.com/mdb/film/46267/) · [春光乍泄](https://hk.thevalue.com/articles/wong-kar-wai-film-director-sothebys-auction-movies-nft) · [霸王别姬](https://www.cuz.edu.cn/info/1481/137231.htm) · [牯岭街少年杀人事件](https://www.mifang.org/yl/cq/p82.html) · [一个都不能少](https://sfj.gz.gov.cn/ztlm/dsxx/content/post_7264989.html)
- 日语　[情书](https://cinemarche.net/drama/loveletter-ayumi/) · [你的名字。](https://nichiako.com/anime/kiminonahaserif/) · [千与千寻](https://eiga-square.jp/title/sen_to_chihiro_no_kamikakushi/quotes/17)
- 法语　[广岛之恋](https://www.allocine.fr/film/fichefilm_gen_cfilm%3D3651.html) · [燃烧女子的肖像](https://www.filmscalpel.com/6416-2/) · [雾码头](https://carlottafilms.com/films/quai-des-brumes-le/)
- 英语　[爱在日落黄昏时](https://www.imdb.com/title/tt0381681/characters/nm0000160/) · [暖暖内含光](https://www.youtube.com/watch?v=xLEva6SCmcw) · [卡萨布兰卡](https://www.afi.com/afis-100-years-100-movie-quotes/) · [迷失东京](https://assets.scriptslug.com/live/pdf/scripts/lost-in-translation-2003.pdf#page=91) · [断背山](https://www.youtube.com/watch?v=nVqgpL3gycU) · [电子情书](https://www.sellingyourscreenplay.com/wp-content/uploads/screenplay/scripts/Youve-Got-Mail.pdf#page=107) · [罗马假日](https://www.italyformovies.com/film-serie-tv-games/detail/6590/roman-holiday)
