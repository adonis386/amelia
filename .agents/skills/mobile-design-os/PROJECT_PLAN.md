# Mobile Design OS 项目方案

> 暂定名：Mobile Design OS / Mobile Product Design Intelligence Skills  
> 版本：v0.1 方案稿  
> 日期：2026-08-05

## 当前实施状态

首个纵向能力 `analyze-mobile-ui` 已完成 v0.1 实现，包含：

- 证据驱动的截图与参考产品分析流程。
- Observation、Inference、Recommendation 分离规则。
- Product Mechanics、UX、iOS、Android 与 Design DNA 参考规范。
- `design.md` 和 `design-dna.json` 模板。
- Design DNA 自动校验脚本。
- Finch 与 Locket 的反复刻迁移 Benchmark 和独立验收标准。
- Finch 与 Locket 共 15 张官方 App Store 高分辨率截图、版本元数据、来源和哈希证据包。
- Finch 第一轮作者执行 smoke test：Design DNA 校验 0 错误、0 警告，Rubric 94/100，无阻断项。
- Locket 第一轮作者执行 smoke test：补充 7 张 Google Play 官方截图，Design DNA 校验 0 错误、0 警告，Rubric 98/100，无阻断项。
- Token 来源已细分为 `observed`、`estimated`、`specified`，防止目标设计值被误认为参考图测量值。
- 新增设备表面新鲜度契约，覆盖 Widget 等系统表面的激活、刷新中、过期、隐私、深链与非 Widget 兜底。

第二个核心能力 `mobile-product-brief` 已完成 v0.1 实现，包含：

- 从模糊想法到 Problem、Audience、JTBD、Value Proposition、Activation 和 MVP Scope 的工作流。
- `fact`、`assumption`、`hypothesis`、`decision` 四类来源纪律，避免把用户愿望写成市场事实。
- 产品 Brief Markdown/JSON 模板、v0.1 交换契约、100 分 Rubric 和自动校验器。
- 面向 UX Architect 的场景、对象、状态、设备集成、验收信号与阻断问题交接。
- HomeSignal 第一轮作者执行 smoke test：JSON 校验 0 错误、0 警告，Rubric 98/100，无阻断项。

第三个核心能力 `mobile-ux-architect` 已完成 v0.1 实现，包含：

- 从 `product-brief.json` 到 Requirement Ledger、Actor/Object Model、Journey、Task Flow 和 Information Architecture 的完整工作流。
- `ux-flow.md`、`screen-map.md` 与 `ux-architecture.json` 三项标准产物。
- 稳定的 Requirement、Scenario、Flow、Screen、State ID 与全链路 Traceability 规则。
- 覆盖权限拒绝、离线、局部失败、深链失效、Widget 新鲜度、破坏性操作、中断恢复和平台差异。
- 自动检查 JSON 结构、跨对象引用、Must Requirement 覆盖、孤立 Screen 和空 Traceability。
- HomeSignal 第一轮作者执行 smoke test：12 个 Must Requirement、7 个场景、7 条 Flow、12 个 Screen、21 类 State；补齐 Initial Loading、Background Revalidation 和 Offline Cached Data 后，校验 0 错误、0 警告，Rubric 98/100，无阻断项。

第四个核心能力 `mobile-ui-design` 已完成 v0.1 实现，包含：

- 将 `ux-architecture.json` 与 `design-dna.json` 合并为 UI Thesis、Foundation、Token、Component、Screen 和 State 规格。
- `ui-spec.md`、`component-spec.md` 与 `ui-design.json` 三项标准产物。
- Token `inherited`、`specified`、`estimated` 来源纪律，避免把目标值伪装成参考 App 测量值。
- 每个 Screen 的视觉优先级、布局区域、组件、真实文案、状态变化、交互、无障碍、平台差异和验收信号。
- 自动检查上游 Screen 完整性、逐 Screen State 分配、实际 `stateSpecs`、Component 引用与 Coverage 声明一致性。
- HomeSignal 第一轮作者执行 smoke test：12/12 Screen、14 个 Component 和全部上游 State 覆盖；校验 0 错误、0 警告，Rubric 98/100，无阻断项。

第五个核心能力 `mobile-design-review` 已完成 v0.1 实现，MVP 计划中的 5 个核心 Skills 已全部建立：

- 支持对 Product Brief、Design DNA、UX Architecture、UI Spec、截图、原型或实现执行 Package、Visual、Implementation 与 Regression Review。
- 固定的 100 分模型：产品任务 20、IA/UX 20、视觉系统 20、平台 15、状态 10、无障碍/隐私/伦理 10、品牌差异 5。
- P0–P3 严重度、独立 Blocker、`pass` / `conditional-pass` / `fail` 决策和下一阶段条件。
- 每条问题必须包含位置、证据类型、受影响用户、影响、具体修复、验证方法、置信度和状态。
- 自动检查 Score 求和、Dimension 上限、Finding 引用、P0 Blocker、开放 P1 与决策一致性。
- HomeSignal 完整包回归审查：85/100、0 Blocker、4 个开放 P1，结论为 Conditional Pass；Loading/Revalidation 已在 UX 与 UI 规格中修复，Delivery 语义、Expiry、Identity 和未执行无障碍/设备测试仍是实施前条件。

跨 Skill 的 v0.1 交付契约与回归基础设施已完成：

- 新增统一 `design-package.json` Schema、构建器和校验器，将五类 JSON 产物、来源哈希、依赖图、稳定索引和质量门禁封装成可机器消费的设计包。
- HomeSignal Design Package 已构建并通过校验：5 个嵌入式产物、12 个 Requirement、12 个 Screen、21 个 State、12 个 Token、14 个 Component、8 条 Finding。
- 固化 38 项自动回归测试，覆盖两条完整链路的产物正向校验、故障注入、两个 Design Package 重建、一致性工具、评测目录、Skill 格式、证据哈希、Markdown 链接、未完成标记、移动端视觉探索正反例、确定性发布重建和危险压缩路径拒绝；当前结果为 38/38 通过。

第二条 Finch 迁移的 Margin 端到端链路已完成作者执行 smoke test：

- Product Brief：97/100，校验 0 错误、0 警告；明确五分钟创作、非惩罚性回归、私密本地写作和反复刻边界。
- UX Architecture：98/100，覆盖 10 个 Must Requirement、6 个场景、6 条 Flow、5 个 Screen 和 23 类 State；校验 0 错误、0 警告。
- UI Design：97/100，覆盖 5/5 Screen、所有上游状态、14 个 Token、13 个 Component、4 个 Overlay 和 3 个 System Surface；校验 0 错误、0 警告。
- Design Review：90/100、0 Blocker、3 个开放 P1，结论为 Conditional Pass；开放条件是存储耐久性决策、持久化/幂等故障测试和 iOS 真机无障碍/隐私验证。
- Margin Design Package 已构建并通过校验，包含 5 个嵌入式产物、来源哈希、依赖图、稳定索引和质量门禁。

Margin 第一轮真实视觉原型与 Visual Review 已完成：

- 从现有 UI Design Package 生成 5 个核心 iOS 页面：Today、Editor、Volume、Page Detail、Reminder & Settings。
- 补充 3 个高风险状态：保存失败且文字保留、Volume 索引失败且已验证页面保留、原生删除确认。
- 8 张独立页面均已保存为高分辨率 PNG，并建立尺寸、状态、SHA-256 和证据限制清单。
- Visual Review 为 91/100、0 Blocker、1 个 `not-tested` P1，结论为 Conditional Pass，可进入交互式 iOS Prototype。
- 视觉证据确认页面不像移动网页、用户文字保持主角、错误不会抹除内容、可选权限不阻塞写作，并与 Finch 的宠物、奖励、连续打卡和游戏化表达明显区分。
- 剩余视觉工作是修正通知拒绝时的 Reminder Time 可用性表达、统一 Today Tab 图标，并补齐 Empty、Loading/Reindex、Offline、Saved Sheet、Discard Draft 和 Large Text 六类页面。
- 静态生成图不被当作对比度、触控尺寸、Dynamic Type、VoiceOver、键盘、持久化、生命周期或系统权限的真机测试证据。

Impeccable 启发的移动视觉方向层已融入 `mobile-ui-design`：

- 明确识别当前 Margin 命中的 AI 收敛簇：暖米色、编辑式衬线体与陶土红强调色；后续重设计不得默认沿用该组合。
- 新增 `refine`、`amplify`、`replace` 三种变化模式，以及品类俗套、移动优先参考场、体验候选、表达预算和 delight thesis。
- Native Mobile 与 Platform Surface 参考必须占至少 60%，且至少包含一个真实移动产品；海报、出版、包装和空间等非 UI 参考只能影响材质与细节，不能决定页面骨架。
- Replacement 必须探索 5 个体验候选并跨至少 4 个 Interaction Archetype；每个候选必须描述 Before、During、After 同一核心任务，禁止只做五套平面风格。
- 评分改为 Task Clarity 25%、Native Behavior 20%、Interaction Delight 20%、Repeated-use Comfort 15%、Visual Identity 10%、Feasibility 10%；Task、Native、Repeated-use 低于 4/5 的方向不能入选，高海报风险不能入选。
- 新增 App-likeness、Thumb-reach、Hundredth-use、State-continuity、Native-task、Accessibility-pressure 六项移动产品测试；单张 Hero 图只能淘汰候选，不能批准候选。
- `ui-design.json`、Schema、模板和校验器已同步新契约；`mobile-design-review` 同步检查参考配比、操作连续性、重复使用舒适度和海报化风险。

Margin 第二轮视觉探索已完成，用于验证新的反模板规则能否真实改变输出：

- 在保持私密写作、非惩罚性回归和 iOS 任务清晰度的前提下，以 `replace` 模式探索 Spectral Aperture、Riso Volume、Kinetic Manuscript、Lacquer Folio 和 Daylight Archive 五个方向。
- 其中三个方向完成独立页面生成；旧规则曾以 23/25 选择 Kinetic Manuscript，但移动优先复盘认定其超大排版、静态首屏评选和重复使用证据不足，现已撤销原型批准并保留为负面回归样本。
- 已扩展 Today、Editor、Volume、Page Detail、Settings 五个核心页面；检查中移除了 Today 顶部与底部重复导航，并重做存在提示文字乱码的 Editor 页面。
- 视觉候选、SHA-256 清单、选择依据、表达预算、动效方向和未验证边界已记录在 `benchmark-results/margin-visual-exploration-run-2/`。
- 该结果证明“明显不同”不等于“优秀移动 UI”，并直接促成上述契约修正；下一轮必须以真实移动参考和三态交互候选重新开始，而不是继续扩展 Kinetic Manuscript。

重复运行与跨产品评测基础设施已补齐：

- 新增 Design Package 一致性评分器，按 Artifact Contract、稳定 ID、数量、语义和 Review 决策五个维度计算 100 分结果，并支持 85 分门槛与 JSON/Markdown 报告。
- 自比较基线为 100/100，仅证明工具确定性，不计作独立重复运行。
- Design Package 校验器现会验证内嵌 JSON 与当前源 JSON 的语义一致性，可拒绝重新计算哈希后的内容替换。
- 新增 Cash App、Strava、Too Good To Go、Notion、Duolingo 五类热门产品迁移案例，分别压力测试金融交易、传感器隐私、限时商业、离线密集内容和非惩罚性教育游戏化；案例均已通过结构校验，但执行状态仍为 `not-run`。

内部 Alpha 分发已具备可验证产物：

- 生成最新 `mobile-design-os-skills-0.1.0-alpha.3.zip`，包含 5 个 Skill、54 个声明载荷文件和 1 个内嵌 Release Manifest；旧版本保留用于回溯。
- 发布验证器检查路径穿越、绝对路径、反斜杠、符号链接、重复/未声明文件、逐文件大小与 SHA-256、聚合哈希、必需 Skill 文件和解压后的 Skill 格式。
- 相同版本、日期和源码重复构建得到字节完全一致的 ZIP；当前 `alpha.3` SHA-256 为 `b59eb949fb16b455dbfba9a4d5084a4dc6747713f04f49f04a46098e608a684b`。
- 当前包明确标记 `unlicensed-internal-evaluation`，不会在用户未选择许可证时假设公开分发权利。

作者执行的 Validator 对抗测试已完成：首轮注入 13 个应拒绝的错误，旧校验器全部误放行；现已补齐 Claim 来源、Core Loop、UX 枚举/生命周期/Owner、UI 类型、Review 状态/Decision、评测依赖闭包等检查，13 个场景全部转为永久回归并正确拒绝。该结果证明校验边界增强，不等同于独立生成质量测试。

实现位置：[`skills/`](skills/)

当前验证边界：5 个核心 Skills、HomeSignal 与 Margin 两条端到端链路、统一 Design Package、Margin 的 8 视图视觉原型与持久化回归测试均已建立，但当前运行和视觉评审仍是作者执行，不是独立盲测。第二轮视觉探索暴露并修复了“独特性高分可掩盖海报化”的校验缺口，但新契约尚未完成独立前向运行。当前优先级收敛为“移动 UI 设计 → 状态完整原型 → 浏览器原型验证 → 外部验证”：先生成三态体验候选和用户选择的视觉系统，再把每个 UI State/Interaction 映射成原型节点、转场、失败恢复和验收用例，并用独立 Runner 验证核心路径；生产代码交接暂缓。

### 2026-08-07 扩展链路实施状态

为补齐最初设想中的完整移动端设计链路，新增六个可独立触发的 Skills：

- `mobile-reference-research`：把参考发现、来源矩阵、可借鉴/不可复制边界从 UI 设计中拆出。
- `mobile-wireframe`：把 UX Architecture 转成低保真页面骨架、内容压力、状态和交互结构。
- `mobile-design-system`：把 Design DNA 与 UI 产物转成可复用的 Foundation、Token、Component、Theme 和治理契约。
- `mobile-prototype`：把 Screen/State/Flow 和 UI State/Interaction 转成状态完整的行为原型、显式转场、失败注入、运行时检查和测试矩阵，并提供 UI→Prototype 对齐校验与由 `prototype.json` 驱动的可点击 HTML Runner。
- `mobile-platform-guidelines`：把 iOS/Android 规则、结果一致性、系统面和设备测试整理成独立评审契约。
- `mobile-design-to-code`：保留为后续实现层；默认 Flutter 的约定已写入交接契约，但当前阶段不以生产代码为验收目标。

这些扩展 Skills 均包含 `SKILL.md`、`agents/openai.yaml`、模板、参考规则和无第三方依赖的 JSON 校验器；它们扩大了可交付契约，但不伪造真机、可访问性、交互或生产代码验证。Margin 已生成一套 [扩展交付样例](benchmark-results/extended-margin-run-1/)，覆盖 5 个 Screen、35 个 Prototype State、72 条显式转场、14 个 Token 和 13 个 Component；UI→Prototype 对齐校验通过，并额外生成了由 UI/Design System tokens 驱动的 [干净产品预览](benchmark-results/extended-margin-run-1/prototype-runner/index.html)，追加 `?inspect=1` 才进入行为检查台。Runner 已完成本地浏览器核心路径 smoke test，但 Prototype、Platform 和 Code Handoff 的设备/辅助功能运行时状态仍为未测试。当前发布包由 5 个核心 Skill 扩展为 11 个专业 Skill，并新增第 12 个 `mobile-design-os` 总控 Skill；Design Package 仍保持 5 个核心嵌入产物，以保持现有 benchmark 兼容。

### 2026-08-07 总控与可靠性交付修复

- 新增 `mobile-design-os` 总控 Skill：按请求路由专业 Skill、维护 `design-run.json`、保留跨阶段稳定 ID，并在视觉选择、授权、外部评估、真机证据和许可证处执行停止门禁。
- 修复全部 Skill 的 `agents/openai.yaml` 默认提示；每个提示现在显式包含完整 `$skill-name`，并有回归测试防止 `$` 被命令行展开吞掉。
- 修复 Flutter 脚手架的 `runApp` 导入和 Navigator 所有权；新生成 Margin 项目 `flutter analyze` 为 0 问题，两个 Widget Test 均通过。
- 恢复最初的 Digital Passport 与 Bamboo Cicada benchmark，分别补齐干净输入、来源边界、隔离评分标准和运行手册；两者仍为 `not-run`，不计作已验证结果。
- 为 motion、audio 和 haptics 增加专门平台规则，Bamboo Cicada 必须通过真机 false-trigger、音频中断/路由、触觉回退、Reduce Motion 和单手舒适度检查才能通过。

## 1. 项目摘要

Mobile Design OS 是一套面向 AI Coding Agent 的移动产品设计 Skills。它不只负责“生成好看的 App 页面”，而是把移动产品设计团队的工作方式拆成可组合、可验证的能力，让 AI 能从产品想法出发，完成参考研究、设计语言提炼、用户体验规划、完整 UI 设计、原型说明和设计验收。

项目的核心判断是：当前 AI UI 工具擅长从 Prompt 直接生成 Screen，但普遍缺少中间的设计推理层，因而容易出现页面像网页、只设计首页、交互不符合平台习惯、视觉一致性差、无法解释设计决策等问题。

Mobile Design OS 的核心价值主张是：

> 让 AI 拥有移动产品设计能力，而不是只会画屏幕。

第一阶段以 Skills 仓库的形式交付，优先服务 Codex、Claude Code、Cursor 等 AI Agent；后续再接入截图分析、Figma、SwiftUI 和 React Native 等工具链。

## 2. 项目目标

### 2.1 核心目标

- 将移动产品设计流程沉淀为可复用、可组合的 Skills。
- 建立移动端专属的设计知识库，覆盖 iOS、Android、交互模式、视觉风格、组件和可访问性。
- 让 Agent 在输出 UI 前先完成产品、用户、场景和体验推理。
- 让 Agent 输出完整页面集和关键状态，而不是单个展示页。
- 建立可量化的设计审查机制，形成项目差异化能力。

### 2.2 非目标

v0.1 不追求：

- 替代 Figma 或成为完整设计软件。
- 一次覆盖所有移动平台、设备类型与业务行业。
- 直接生成生产级 SwiftUI、React Native 或 Flutter 代码。
- 训练自有视觉模型或建设大规模截图数据平台。
- 仅靠 Prompt 复刻某个现有 App。

## 3. 目标用户与典型场景

### 3.1 目标用户

| 用户 | 核心需求 | 项目价值 |
| --- | --- | --- |
| 独立开发者 | 从想法快速得到完整 App 设计方案 | 降低产品与设计门槛 |
| AI Coding Agent 用户 | 为代码生成提供可靠的设计上下文 | 减少“边写边猜”的 UI 实现 |
| 产品经理 | 快速验证信息架构和核心流程 | 提高原型与需求沟通效率 |
| UI/UX 设计师 | 提炼参考、生成规范、辅助评审 | 减少重复分析和检查工作 |
| 小型产品团队 | 建立一致的设计流程和质量标准 | 低成本获得设计协作能力 |

### 3.2 典型任务

1. 输入产品想法，生成产品定位、用户目标、核心流程和页面地图。
2. 输入一组 App 截图，提炼 Design DNA 并生成 `design.md`。
3. 输入 UX Flow、Design DNA 和品牌信息，生成完整页面清单与页面规格。
4. 输入设计稿或截图，检查视觉层级、间距、可用性、平台规范和可访问性。
5. 将完整设计上下文交给 Figma 或代码生成工具继续执行。

## 4. 产品定位与差异化

项目不定位为 AI UI Generator，而定位为 Mobile Product Design Intelligence Layer。

| 现有方向 | 擅长解决 | 常见缺口 | 本项目补位 |
| --- | --- | --- | --- |
| Taste 类 Skills | 视觉品味与反模板化 | 缺少完整移动产品流程 | 增加产品、UX 与平台推理 |
| UI/UX 知识库 | 风格、颜色、字体和模式检索 | 偏静态规则库 | 把知识嵌入可执行工作流 |
| GSAP Skills | Web 动效实现 | 非移动原生体验 | 补充手势、触觉、传感器与原生动效 |
| Design.md 工具 | 沉淀设计规范 | 通常从现有页面反推 | 同时支持从需求生成和从截图提炼 |
| Figma/Stitch 类工具 | Prompt 到 Screen/Prototype | 设计理由和验收不足 | 提供前置推理与后置 Design QA |

项目真正的护城河不是页面生成，而是三项能力：

- Design Reasoning：解释为什么这样设计。
- Mobile Native Intelligence：理解平台规范、手势、单手操作、触觉和设备能力。
- Design QA：用一致标准发现问题、排序风险并给出可执行修改方案。

## 5. 端到端工作流

```text
产品想法 / 业务需求
        ↓
Product Brief
        ↓
Reference Research
        ↓
Design DNA
        ↓
UX Architecture
        ↓
Wireframe Specification
        ↓
UI Design Specification
        ↓
Prototype & Interaction
        ↓
Design System
        ↓
Design QA
        ↓
Figma / SwiftUI / React Native / Flutter
```

每一阶段都应产生结构化中间产物。后续阶段读取前一阶段的产物，而不是重新猜测产品意图。所有重要设计决策需要记录“选择、理由、约束和备选方案”。

## 6. Skill 体系设计

### 6.1 完整能力地图

| Skill | 职责 | 主要输入 | 主要输出 |
| --- | --- | --- | --- |
| `mobile-product-brief` | 明确产品价值、用户与约束 | 产品想法、目标用户、平台 | Product Brief |
| `mobile-reference-research` | 寻找和筛选参考 | Brief、关键词、品类 | 参考矩阵、可借鉴/不可复制项 |
| `analyze-mobile-ui` | 从截图或参考提炼产品机制、UX 和设计语言 | 截图、品牌、参考矩阵 | 分析报告、`design.md`、Design DNA JSON |
| `mobile-ux-architect` | 设计信息架构和任务流 | Brief、用户目标 | Journey、Flow、Screen Map |
| `mobile-wireframe` | 定义页面层级和内容骨架 | UX 产物 | 低保真页面规格 |
| `mobile-ui-design` | 形成完整 UI 页面与状态 | Wireframe、Design DNA | 页面集、组件与状态规格 |
| `mobile-prototype` | 定义导航、手势、动效和反馈 | 页面集、核心任务 | Prototype Map、交互说明 |
| `mobile-design-system` | 建立 Token、组件和主题规则 | Design DNA、UI 规格 | Token、组件规范、使用规则 |
| `mobile-platform-guidelines` | 校验 iOS/Android 原生体验 | 平台、页面与交互 | 规范检查与替代建议 |
| `mobile-design-review` | 视觉、UX、平台和无障碍验收 | 截图、设计规格、Brief | 评分、问题、优先级和修复建议 |
| `mobile-design-to-code` | 将设计上下文交给实现层 | 完整设计包 | SwiftUI/RN/Flutter 实现规格 |

### 6.2 设计原则

- 不构建一个巨型 `SKILL.md`，按职责拆分并通过中间产物组合。
- 每个 Skill 只加载当前任务需要的知识，详细规则放入 `references/`。
- `SKILL.md` 保持短小，核心是流程、判断条件、输入输出和停止条件。
- 平台规则、风格库、组件模式和示例分层存放，避免重复内容。
- 对评分、Token 导出和报告生成等稳定任务，逐步使用脚本保证一致性。
- 禁止无理由的视觉装饰、只生成首页、照搬单一 App、忽略异常状态和平台规范。

## 7. MVP v0.1

### 7.1 MVP 范围

首版只实现最容易展示价值、同时能形成完整闭环的 5 项能力：

1. `mobile-product-brief`：把模糊想法转为明确设计任务。
2. `analyze-mobile-ui`：从截图或参考提炼产品机制、UX 与视觉语言，并生成 `design.md`。
3. `mobile-ux-architect`：生成 User Journey、核心流程和 Screen Map。
4. `mobile-ui-design`：生成覆盖主要状态的完整 UI 规格。
5. `mobile-design-review`：执行视觉、UX、平台与可访问性审查。

参考研究在 MVP 中先作为 `analyze-mobile-ui` 的一个工作步骤，平台规范先作为 `mobile-design-review` 的参考模块；验证成功后再拆成独立 Skills。

### 7.2 MVP 标准产物

每次完整运行至少输出：

```text
outputs/
├── product-brief.md
├── ux-flow.md
├── screen-map.md
├── design.md
├── ui-spec.md
├── review-report.md
└── design-package.json
```

`design-package.json` 是 Skill 之间的稳定交换格式，建议至少包含：

```json
{
  "product": {},
  "users": [],
  "platform": "ios",
  "designDna": {},
  "flows": [],
  "screens": [],
  "components": [],
  "states": [],
  "interactions": [],
  "review": {}
}
```

### 7.3 完整页面要求

UI 生成不能只输出理想状态。每个项目应按需要覆盖：

- 核心首页与详情页。
- 创建、编辑、删除或确认流程。
- 首次使用与权限请求。
- 空状态、加载状态、错误状态和离线状态。
- 系统权限被拒绝后的替代路径。
- 深色模式、动态字体和可访问性要求。

## 8. 知识库设计

```text
references/
├── platforms/
│   ├── ios.md
│   └── android.md
├── patterns/
│   ├── onboarding.md
│   ├── navigation.md
│   ├── creation-flow.md
│   ├── empty-loading-error.md
│   └── permissions.md
├── interactions/
│   ├── gestures.md
│   ├── haptics.md
│   ├── motion.md
│   └── sensors.md
├── visual/
│   ├── editorial.md
│   ├── minimal.md
│   ├── playful.md
│   └── brutalist.md
├── components/
│   ├── navigation.md
│   ├── cards.md
│   ├── forms.md
│   └── feedback.md
└── quality/
    ├── accessibility.md
    ├── visual-consistency.md
    └── review-rubric.md
```

知识库首版坚持“小而可靠”：优先覆盖高频模式和两个 Benchmark 真正需要的规则，不追求一次性收录所有设计知识。每条规则应包含适用场景、反例、检查方式和来源日期。

## 9. Design Review 评分模型

建议采用 100 分制，并同时输出阻断项，避免总分掩盖严重问题。

| 维度 | 权重 | 核心检查项 |
| --- | ---: | --- |
| 产品与任务匹配 | 20 | 核心价值是否清晰、主任务是否突出 |
| 信息架构与 UX | 20 | 路径长度、导航、容错、认知负担 |
| 视觉层级与一致性 | 20 | 字体、颜色、间距、组件、对齐 |
| 平台原生性 | 15 | 导航、手势、系统组件、权限模式 |
| 状态完整性 | 10 | Empty、Loading、Error、Offline 等 |
| 可访问性 | 10 | 对比度、触控面积、动态字体、读屏 |
| 品牌与差异化 | 5 | 视觉语言是否服务产品而非模板化 |

问题等级：

- P0：阻断核心任务、造成数据或隐私风险。
- P1：显著影响任务完成或违反关键平台规范。
- P2：影响理解、效率或视觉一致性。
- P3：优化项，不影响核心任务。

## 10. Benchmark 与验收标准

### 10.1 Benchmark A：Finch（游戏化自我关怀）

选择理由：Finch 把习惯、情绪记录和自我关怀转化为“照顾虚拟宠物”的每日循环，适合检验 Skill 能否识别爆款产品背后的核心机制，而不是只总结可爱的视觉风格。截至 2026-08-05，其 [Google Play 页面](https://play.google.com/store/apps/details?id=com.finch.finch)显示 1,000 万以上下载、约 59 万条评价；[美国 App Store 页面](https://apps.apple.com/us/app/finch-self-care-pet/id1528595748)显示约 72 万条评分，并获得 Editors’ Choice。

验证重点：

- 是否识别“照顾自己 → 宠物成长”的情感反馈闭环。
- 是否合理设计首次目标设置、每日签到、任务完成、奖励和连续使用路径。
- 是否区分游戏化激励与诱导式设计，避免给心理健康用户造成压力。
- 是否处理目标为空、中断连续记录、低情绪状态、提醒关闭和订阅等状态。
- 是否能提炼角色、动效、文案、奖励和视觉层级共同构成的 Design DNA。

### 10.2 Benchmark B：Locket Widget（亲密社交与桌面 Widget）

选择理由：Locket 把“给亲密朋友发一张即时照片”压缩成相机、好友和桌面 Widget 组成的极短链路，依赖相机、通知、联系人和 Widget 等移动端原生能力。截至 2026-08-05，其 [Google Play 页面](https://play.google.com/store/apps/details?id=com.locket.Locket)显示 1,000 万以上下载；[美国 App Store 页面](https://apps.apple.com/us/app/locket-widget/id1600525061)显示约 53 万条评分，并获得 Editors’ Choice。

验证重点：

- 是否理解“小圈子、低压力、即时照片”而非公共内容社区。
- 是否保持“打开 → 拍摄 → 发送 → 出现在好友桌面”的最短核心路径。
- 是否合理设计相机、相册、联系人、通知和 Widget 的权限请求时机。
- 是否处理无好友、Widget 未安装、发送失败、网络离线和权限拒绝等状态。
- 是否能评估桌面外体验、跨平台差异、隐私边界和亲密关系反馈机制。

### 10.3 Benchmark 使用原则

- Benchmark 用于分析产品机制、体验结构和设计决策，不用于像素级复刻。
- 只提炼可迁移的设计规律，并明确记录“可借鉴项、不可复制项和重新设计理由”。
- 测试任务采用同类新产品 Brief，让 Skill 迁移 Finch 或 Locket 的方法，而不是生成 Finch 或 Locket 的克隆。
- 应固定测试日期、App 版本、平台和截图来源，避免产品更新导致回归结果失真。
- 热度信号只用于证明案例具备足够市场验证，不等同于设计质量结论。

### 10.4 MVP 验收指标

| 指标 | 目标 |
| --- | ---: |
| 两个 Benchmark 端到端成功完成 | 100% |
| 必需页面与关键状态覆盖率 | ≥ 90% |
| 同一输入重复运行的结构一致性 | ≥ 85% |
| 设计审查中 P0/P1 漏检率 | ≤ 10% |
| 专家盲评“明显像网页”的输出占比 | ≤ 15% |
| Design Review 建议可直接执行比例 | ≥ 80% |
| Skill 核心说明长度 | 每个 `SKILL.md` < 500 行 |

MVP 的成功标准不是页面数量，而是两个不同类型的产品都能稳定完成“需求—推理—UI—审查”闭环。

## 11. 技术与仓库架构

```text
mobile-design-os/
├── skills/
│   ├── mobile-product-brief/
│   │   ├── SKILL.md
│   │   ├── agents/openai.yaml
│   │   └── references/
│   ├── analyze-mobile-ui/
│   ├── mobile-ux-architect/
│   ├── mobile-ui-design/
│   └── mobile-design-review/
├── shared/
│   ├── schemas/
│   ├── references/
│   └── rubrics/
├── benchmarks/
│   ├── finch-inspired-self-care/
│   └── locket-inspired-close-friends/
├── evaluations/
│   ├── cases/
│   └── expected-criteria/
├── docs/
└── LICENSE
```

实现注意事项：

- 每个 Skill 目录只保留运行所需内容，不在 Skill 内堆叠 README、安装指南等辅助文件。
- 项目级说明放在仓库根目录或 `docs/`。
- 所有 Skill 使用明确触发条件和统一命名。
- 每个 Skill 都通过格式校验，并使用真实任务进行前向测试。
- 共享 Schema 需要版本号，避免后续 Skill 之间互相破坏。

## 12. 实施路线图

### Phase 0：定义与样本准备（第 1 周）

交付物：

- 项目定位、目标用户、非目标和成功指标。
- 两个 Benchmark 的标准输入与人工验收 Rubric。
- `design-package.json` v0.1 Schema。
- 10–20 张授权或公开可用的移动 UI 参考样本。

退出条件：两个 Benchmark 的“好结果”可以被明确描述和人工判断。

### Phase 1：核心推理 Skills（第 2–3 周）

交付物：

- `mobile-product-brief`。
- `analyze-mobile-ui`。
- `mobile-ux-architect`。
- iOS 优先的基础知识库。

退出条件：两个 Benchmark 都能生成结构稳定、逻辑合理的 Brief、Design DNA 和 UX Flow。

### Phase 2：完整 UI 与 Design QA（第 4–5 周）

交付物：

- `mobile-ui-design`。
- `mobile-design-review`。
- 完整状态检查表与 100 分评审 Rubric。
- 两个 Benchmark 的第一轮完整输出。

退出条件：页面和状态覆盖率达到 90%，高优先级问题能被稳定发现。

### Phase 3：评测与 v0.1 发布（第 6 周）

交付物：

- 自动格式校验与回归用例。
- 至少 5 个额外产品类型的轻量测试。
- 安装说明、演示案例和开源发布材料。
- v0.1 Release。

退出条件：核心指标达标，且外部用户无需作者解释即可完成一次完整运行。

### Phase 4：工具集成（v0.2+）

按验证结果依次考虑：

1. 多截图视觉分析与 Design DNA JSON 提取。
2. Figma Frame、Variables 和 Component 输出。
3. SwiftUI 设计到代码交接。
4. React Native / Flutter 支持。
5. Android Material 3 专项能力。
6. 可视化 Design QA 报告和团队规则扩展。

## 13. 团队与投入建议

最小团队可由 2–3 人组成：

| 角色 | 主要职责 | 建议投入 |
| --- | --- | ---: |
| 产品/设计负责人 | 定位、流程、Benchmark、质量标准 | 1 人全程 |
| Skill/Agent 工程师 | Skill 架构、Schema、工具与评测 | 1 人全程 |
| 移动端设计顾问 | iOS/Android 规则和盲评 | 兼职 |

如果由个人启动，建议先完成 iOS 单平台和两个 Benchmark；Android、Figma 与代码生成均延后，避免分散验证重点。

## 14. 风险与应对

| 风险 | 表现 | 应对方式 |
| --- | --- | --- |
| 项目范围过大 | Skill 数量多但每个都不可靠 | MVP 只做 5 个能力，按退出条件推进 |
| 规则库快速过时 | 平台规范与组件发生变化 | 记录来源和日期，建立季度更新机制 |
| 输出主观且难评估 | “好看”无法形成共识 | 使用 Benchmark、Rubric 和盲评 |
| Skill 上下文过长 | 运行成本高、触发不稳定 | 渐进加载，详细知识放 references |
| 只会模仿参考图 | 视觉相似但产品逻辑错误 | 强制记录设计理由、差异和不可复制项 |
| UI 完整性不足 | 只生成 Happy Path | 用状态覆盖清单作为硬性验收门槛 |
| 审查报告泛化 | 建议正确但无法修改 | 每条问题包含位置、证据、影响、修复方案 |
| 版权与数据风险 | 未授权收集或复刻截图 | 使用授权/公开样本，只提炼通用设计规律 |

## 15. 发布与增长路径

### v0.1：开源验证

- 以 GitHub Skill 仓库发布。
- 用 Finch 和 Locket 两类爆款案例展示“不同产品机制、同一设计推理流程”。
- 重点传播 Screenshot → Design DNA 和 Design Review 两个高感知能力。

### v0.2：生态集成

- 适配主流 AI Coding Agent。
- 支持 Figma 和移动代码框架的结构化交接。
- 提供可扩展的团队 Design Rules。

### 后续商业化方向

- 团队私有设计规范与品牌知识库。
- 批量 Design QA 与设计一致性检查。
- Figma/代码库双向设计系统同步。
- 行业包：金融、健康、旅行、内容、工具类 App。

商业化应建立在开源工作流得到真实采用之后，首版不以收费功能为优先目标。

## 16. 立即执行清单

接下来应按以下顺序开始：

1. 确认项目正式名称和开源许可。
2. 固化两个 Benchmark 的输入、人工标准答案和验收 Rubric。
3. 定义 `design-package.json` v0.1。
4. 先验证已实现的 `analyze-mobile-ui`，再初始化 Product Brief 与 UX Architect。
5. 先跑通 Finch 类游戏化自我关怀案例，再跑 Locket 类原生亲密社交案例；不要同时扩展新能力。
6. 根据失败案例补充 references，而不是不断加长 Prompt。
7. 完成 UI Design 与 Design Review，形成第一个闭环。
8. 达到 MVP 指标后，再决定 Figma、SwiftUI 或 Android 的下一步优先级。

## 17. 项目决策建议

建议立项，并采用“6 周、iOS 优先、两个 Benchmark、5 个核心 Skills”的 MVP 路线。

第一个可公开展示的能力应是 Screenshot → Design DNA；第一个决定项目是否成立的能力应是 UX Architect；第一个形成长期差异化的能力应是 Design Review。UI Generator 是闭环所需能力，但不应成为项目唯一卖点；Design-to-Code 应在设计推理和验收稳定后再投入。
