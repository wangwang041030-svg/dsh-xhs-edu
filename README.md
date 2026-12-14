# DSH Studio 3.2 · 项目图文工作台

## 独立 Skill

复制整个 [skills/xhs-edu](skills/xhs-edu/SKILL.md) 目录到客户端技能目录，保留 assets 和 export.mjs。支持斜杠调用时试试：

    /xhs-edu 用落马之后项目做五页小红书图文，区分公开资料和模拟对话，输出可编辑草稿。

独立 Skill 包含编辑器与总统肖像示例。用 Node.js 22+ 导出纯文字版示例：

    node skills/xhs-edu/export.mjs skills/xhs-edu/assets/example.json example.pptx

图片版仍在编辑器中导出。维护时修改源文件后运行 npm run sync-skill 和 npm test。

## DSH 原生插件

调用示例：请用 xhs_edu 的 wps 模式，打开韩国总统圆桌示例预览。自定义 cards 可选 style 为 cover、chat 或 note。

双击 editor.html 直接使用，默认加载韩国总统圆桌五页。顶部展开导入，选择 GitHub 主页项目、输入任意公开仓库地址读取简介，或粘贴项目说明和脱敏运行结果。只有点击读取才请求 api.github.com 的公开元数据。不会下载和执行仓库。网络、限流或无简介时用手动输入。六个预设的问题属于编辑选题。

预览使用当前页 SVG，修改后立即更新。超长会提示拆页。关闭前保存 JSON，可再次打开。确认后逐页导出 1080 × 1440 PNG 或 SVG。点击「整套导出 WPS · PPTX」生成竖版演示文稿，直接在 WPS 演示打开。网页不调模型，DSH 对话仍按实际服务计费。

在 DSH 中调用 xhs_edu 的 preview，传 repo、text（简介）、question、output（实际输出），或 cards 自定义页面。空参数预览默认剧本。返回的本地地址在浏览器地址栏打开，若客户端禁止链接则双击编辑器手工输入。地址片段含文案，勿分享敏感资料。

圆桌示例来自相邻 dsh-k-president 的 request 函数返回的内置剧本，在相邻仓库存在时执行 node sample.js 可复核 sample.json。不是模型即时生成或人物原话。改写台词后标注改编。用同一问题下的立场分歧推动讨论，避免伪造真人争吵或骗互动。参考 https://school.xiaohongshu.com/rule/detail/10127 的电商场景，作为普通图文的编辑建议。

## 图片和批注

每页可导入一张本地截图，建议先遮盖个人信息。编辑器按比例缩至最长边 1500 像素并转换为 JPEG。只把截图当作一个图片对象，截图里的字不能直接编辑。需要改字时把内容粘到正文。对话摘录中用全角空格分隔发言人和台词。每页可先放一处批注，在 WPS 中可复制、移动或删除。网页中保存 JSON 才能重新加载草稿，PPTX 中的修改不会回写。

导出前检查所有页是否能容纳文字。WPS 字体替换可能改变断行，建议打开后核对。本地预览不耗绘图额度。网页版不执行仓库代码，不自动发布。源码中修改 layout.js、wps.js 或 sample.json 后须同步 editor.html 内嵌副本，再运行 node --test test.js。

## 兼容旧版教育模式

适配本机已有插件的 Cordis 结构，Node 22+。插件提供模型工作指引和本地文本扫描，写作与语义判断由 DSH 模型完成。插件核心无网络请求、无自动发帖、无账户凭据。不会拦截其他工具发布。历史稿只比较传入的全文，忽略大小写、空格和部分字符差异，近似稿仍需人工检查。

## 接入

解压后把含 package.json 的目录作为本地插件添加。已初始化的 desktop 配置也可退出桌面程序后，在本目录运行以下命令，然后重启。链接安装后保留目录。
    
    "/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh" plugin --profile desktop add "link:$PWD"

运行 node --test test.js 做离线测试。进入 DSH 说“调用 xhs_edu，使用 rules 模式，列出教育推广相关来源”，确认工具已注册。未加载时检查本地插件管理中 xhs-edu 是否启用。

## 可直接使用的指令

- 调用 xhs_edu topics，为没有论文的材料大三学生设计5个选题，逐个说明需要什么证据。
- 调用 xhs_edu draft，写《材料保研面试，怎样讲自己的XRD图？》。没有原始图就只给方法，不虚构峰位。写完调用 audit。
- 调用 xhs_edu audit，场景商业推广，审核“报班保证入营，加微信领资料”。逐行说明风险，给出可靠改法。
- 调用 xhs_edu review，复盘两篇发布后7天的笔记。甲浏览100收藏8，乙浏览50收藏6。比较绝对量与比率，说明样本限制。

## 编辑示例

原稿“保研必进985，加微信拿内部名单”应先去掉不可证的承诺、内部资源暗示和站外引导。改成“材料保研择校，先查学院通知里的哪三项？”内页依次展示申请资格、提交材料、截止时点。给出公告年份及核对路径。没有当年公告就写核对方法，不给具体门槛。

## 来源边界

2026-12-14 核对公开检索内容。下表为编辑转述和应用建议。种草学只核对目录，未观看完整课程。创作服务平台 https://creator.xiaohongshu.com/ 公开页面没有返回可读课程，不作为依据。电商规则优先在 https://school.xiaohongshu.com/rule 查询现行版本。个人分享使用编辑建议，不能依据商业细则断言处罚。更新时核对正文、修订日期、适用对象，修改 rules.json 后同步说明并重测。规则不会自动更新。

|编号|范围|应用建议|出处|
|---|---|---|---|
|title|电商内容|核对标题和正文，避免故意隐去关键条件制造误解。|[官方页面](https://school.xiaohongshu.com/rule/detail/2569)|
|bait|电商内容|封面兑现承诺，不用虚假按钮、无关热词或虚假奖励骗互动。|[官方页面](https://school.xiaohongshu.com/rule/detail/10127)|
|promise|商家和买手推广|删去录取承诺和暗示能复制成功案例的说法，列明实际服务和限制。|[官方页面](https://school.xiaohongshu.com/rule/detail/119719)|
|route|交易与推广|核对站外交易、暗示留联系方式和私域引流。直接给出学习材料，交易仅用允许的站内功能。|[官方页面](https://school.xiaohongshu.com/rule/detail/119931)|
|copy|交易笔记|检查旧稿。只换校名、封面、顺序或洗稿不足以构成新内容。补独立解读与新证据。|[官方页面](https://school.xiaohongshu.com/rule/detail/10089)|
|ai|电商内容|核对合成画面是否歪曲实际效果，录取截图不能用生成图冒充。|[官方页面](https://school.xiaohongshu.com/rule/detail/10081)|
|identity|企业号与KOS|逐条核实身份、职务、资质。没有凭据不得自称招生老师或冒充院校。|[官方页面](https://ad.xiaohongshu.com/next_help/docs/69c1a398db68750fe77e40c026386649)|
|label|相应生成服务|保留生成标识，按所用服务协议和发布界面核对声明。|[官方页面](https://agree.xiaohongshu.com/h5/terms/ZXXY20230919004/-1/)|
|jobs|聚光广告|教育培训广告避免承诺职位或薪酬。|[官方页面](https://ad.xiaohongshu.com/next_help/docs/8dc5bd9c45c9a90cb9912f3400d43f92)|
|search|商家热搜活动|借鉴主题相关性。学生问题、封面、证据和话题一致，不移植活动比例。|[官方页面](https://fe.xiaohongshu.com/apps/vincent/barley?fullscreen=true&id=ba0aee82139d40739ee31731406736b6&naviHidden=yes)|
|variant|广告工具|借鉴备选标题方法，在同一事实下比较问题型和清单型标题。|[官方页面](https://ad.xiaohongshu.com/next_help/docs/78d2b6a3896e9d225db5e126e4c4f97f)|
|match|广告创意|借鉴搜索意图与首图、标题、正文的匹配检查，不推断自然推荐权重。|[官方页面](https://ad.xiaohongshu.com/next_help/docs/1662aca60c71ebc1eda69e0482f775da)|
|training|种草学目录|借鉴人群与需求的拆分，课程目录不作规则证据。|[官方页面](https://xue.xiaohongshu.com/home?lessonId=5987)|
|admission|教育入驻征求意见材料|售课前核查最新生效类目、资质与准入，征集稿不能证明已获准。|[官方页面](https://school.xiaohongshu.com/rule/detail/119748)|

## 3.1 韩国总统圆桌

封面显示三位发言人。对话摘录按姓名加全角空格或冒号匹配头像。内置 13 张档案馆图片，可离线用。详见 [肖像来源](PORTRAITS.md)。
