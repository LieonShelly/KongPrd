# 正念身体扫描

原型入口为 `#/prototypes/body-scan`。在 `Scan.tsx` 内用本地状态串联页面。

| 页面 | 进入与操作 | 去向 |
| --- | --- | --- |
| Guide | 默认进入，选择声音节奏 | 开始练习或直接标记，返回来源 |
| Practice | 字幕跟随音轨，支持暂停、继续、开关背景音 | 播完或提前结束进入 AfterPractice，返回引导 |
| AfterPractice | 选择记录或直接结束 | BodyRecord 或 Complete，返回引导 |
| BodyRecord · P04 | 360° 旋转定位 | 新位置进入 P04a，已有点或直接填写进入 P05 |
| BodyRecord · P04a 选择痛感程度 | 选择轻度、中度、重度，联动光晕和刻度 | 选中或跳过后进入 P05 |
| BodyRecord · P05 | 编辑部位、程度、感受词和描述 | 确认后进入 RecordPreview，返回全身保留草稿 |
| RecordPreview 与 P06 | 全身预览、继续添加、点卡修改 | 查看并保存打开确认弹窗，确认保存后进入完成页 |
| Complete | 查看反馈，主动选择是否带入记录 | 对话、电台、主页或结束使用 |

真人录音取自对应的完整 V6，沿用轻量版交互。audio.ts 配置人声、背景音和时长，data.ts 维护字幕文字，timeline.ts 维护两套起始秒数。当前仍为草稿，字幕时间、排版和 UI 适配待核对。
专属媒体在 public/prototypes/body-scan，共用资源在 shared，电台资源在 sound-radio。原版星空、身体标注编辑器及关联流程分别保留在 legacy 各目录，由 pages.ts 组装到隔离的页面环境中。修改原型时请在对应模块内迭代。
