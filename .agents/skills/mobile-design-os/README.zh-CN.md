<p align="center">
  <a href="README.md">English</a> | 简体中文 | <a href="README.ja.md">日本語</a> | <a href="README.ko.md">한국어</a> | <a href="README.es.md">Español</a>
</p>

<h1 align="center">Mobile Design OS</h1>

<p align="center">
  <strong>一个产品想法，三种视觉方向，由你决定继续做哪一个。</strong>
</p>

<p align="center">
  面向 Codex 的移动产品设计 Skill 系统：把模糊想法变成经过比较和选择的完整设计，而不是又一张通用 AI 界面。
</p>

<p align="center">
  <a href="https://skills.sh/Xinvtech/mobile-design-os"><img alt="skills.sh 安装量" src="https://skills.sh/b/Xinvtech/mobile-design-os"></a>
  <img alt="Skills" src="https://img.shields.io/badge/skills-12-3155e7">
  <img alt="Tests" src="https://img.shields.io/badge/tests-57%20passing-2f855a">
  <img alt="Status" src="https://img.shields.io/badge/status-public%20preview-5b6472">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-3155e7">
</p>

多数 AI UI 工作流会从一句提示直接跳到一个看起来精致的答案。Mobile Design OS 把**选择**放回设计过程：先理解产品，再生成三套使用相同内容和流程的视觉方向；由你选定后，继续扩展流程、页面、状态、设计规则、原型与开发交接。

## 安装 Mobile Design OS

```bash
npx skills add Xinvtech/mobile-design-os --skill '*'
```

然后从一句产品想法开始：

```text
使用 $mobile-design-os，帮我设计一个记录咖啡风味和冲煮参数的 App。
先给我三种不同的视觉方向，我选定后再继续完成核心页面。
```

这条命令会安装完整系统。使用时只需要调用 `$mobile-design-os` 旗舰入口，它会在需要时把工作路由到已经安装的专业 Skill。

## 看看它能做什么

<table>
  <tr>
    <td width="50%">
      <img src="website/public/cases/diary-shiguang.webp" alt="拾光日记移动 UI">
      <strong>拾光日记</strong><br>
      中文内容、情绪记录与生活回忆。
    </td>
    <td width="50%">
      <img src="website/public/cases/commerce-mori.webp" alt="MORI 电商移动 UI">
      <strong>MORI 电商</strong><br>
      商品发现、购买判断与结账路径。
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="website/public/cases/fitness-form.webp" alt="FORM 健身记录移动 UI">
      <strong>FORM 健身记录</strong><br>
      训练计划、组间记录与完成反馈。
    </td>
    <td width="50%">
      <img src="website/public/cases/workspace-atlas.webp" alt="ATLAS 个人工作台移动 UI">
      <strong>ATLAS 个人工作台</strong><br>
      今日重点、项目下一步与日终回顾。
    </td>
  </tr>
</table>

在线案例网站：**[xinvtech.github.io/mobile-design-os](https://xinvtech.github.io/mobile-design-os/)**

## 它如何工作

1. **描述产品**：用一句话、参考图、现有需求或旧版界面开始。
2. **比较三种方向**：在相同内容和流程下，比较三套真正不同的视觉系统。
3. **选择后继续**：锁定喜欢的方向，再扩展页面、交互状态、原型与交付产物。

## 第一张界面之后还能继续什么

- 整理用户、场景、目标、MVP 边界与信任决策。
- 基于真实参考进行视觉探索，而不是随机抽取风格。
- 完成核心流程、空状态、失败状态、恢复路径与平台行为。
- 沉淀颜色、字体、Token、组件和交互规则。
- 继续生成可点击原型、设计评审与默认面向 Flutter 的开发交接。

## 为什么值得相信

- **12 个可组合 Skills** 覆盖从产品简报到设计评审和代码交接的完整路径。
- **57 项回归测试** 覆盖元数据、结构化产物、校验器、设计包、原型与跨阶段一致性。
- **4 个公开案例** 展示不同产品类别与视觉气质。
- **不夸大证据**：截图不会被当成实机、无障碍、持久化或生产环境验证。
- **MIT 开源**，所有规则和实现都可以检查。

## 其他安装方式

交互式选择 Skill 与安装位置：

```bash
npx skills add Xinvtech/mobile-design-os
```

如果不需要端到端流程，也可以只安装某个专业 Skill，例如：

```bash
npx skills add Xinvtech/mobile-design-os --skill analyze-mobile-ui
```

## 包含的 12 个 Skills

<details>
<summary>展开完整列表</summary>

| Skill | 用途 |
| --- | --- |
| [`mobile-design-os`](skills/mobile-design-os/) | 统一入口，根据任务选择需要的设计链路 |
| [`mobile-reference-research`](skills/mobile-reference-research/) | 搜集和比较真实产品、规范与参考来源 |
| [`analyze-mobile-ui`](skills/analyze-mobile-ui/) | 从截图和第一方材料提取 Design DNA |
| [`mobile-product-brief`](skills/mobile-product-brief/) | 把产品想法整理成清晰的产品简报 |
| [`mobile-ux-architect`](skills/mobile-ux-architect/) | 定义对象、流程、页面与恢复路径 |
| [`mobile-wireframe`](skills/mobile-wireframe/) | 建立页面层级、内容压力与低保真结构 |
| [`mobile-ui-design`](skills/mobile-ui-design/) | 生成三套视觉方向并扩展选定方案 |
| [`mobile-design-system`](skills/mobile-design-system/) | 形成可复用的设计 Token 与组件规则 |
| [`mobile-prototype`](skills/mobile-prototype/) | 构建关键流程与可点击浏览器原型 |
| [`mobile-platform-guidelines`](skills/mobile-platform-guidelines/) | 检查 iOS、Android 与设备行为 |
| [`mobile-design-review`](skills/mobile-design-review/) | 进行设计评审并整理风险与改进项 |
| [`mobile-design-to-code`](skills/mobile-design-to-code/) | 生成开发交接，默认支持 Flutter |

</details>

## 项目状态

Mobile Design OS 已开放为公开预览版，仓库测试已经通过。独立盲测、真实设备验证、无障碍测试和生产应用证据仍在继续补充。生成的 UI 与交接材料应当被视为需要评审的设计产物，而不是应用已经上线或通过实机验证的证明。

验证与工程细节见 [Distribution Guide](DISTRIBUTION.md) 和 [Release Readiness](RELEASE_READINESS.md)。

## 开源协议

本项目采用 [MIT License](LICENSE)。

由 **Xinvtech** 设计和维护。
