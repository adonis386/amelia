<p align="center">
  English | <a href="README.zh-CN.md">简体中文</a> | <a href="README.ja.md">日本語</a> | <a href="README.ko.md">한국어</a> | <a href="README.es.md">Español</a>
</p>

<h1 align="center">Mobile Design OS</h1>

<p align="center">
  <strong>One product idea. Three visual directions. You choose what gets built.</strong>
</p>

<p align="center">
  A Codex skill system for turning rough mobile ideas into considered product design—not another generic first screen.
</p>

<p align="center">
  <a href="https://skills.sh/Xinvtech/mobile-design-os"><img alt="skills.sh installs" src="https://skills.sh/b/Xinvtech/mobile-design-os"></a>
  <img alt="Skills" src="https://img.shields.io/badge/skills-12-3155e7">
  <img alt="Tests" src="https://img.shields.io/badge/tests-57%20passing-2f855a">
  <img alt="Status" src="https://img.shields.io/badge/status-public%20preview-5b6472">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-3155e7">
</p>

Most AI UI workflows jump from a prompt to one polished-looking answer. Mobile Design OS makes **choice** part of the design process: it frames the product, creates three like-for-like visual directions, waits for your selection, then carries the chosen direction into flows, screens, states, design rules, prototypes, and implementation handoff.

## Install Mobile Design OS

```bash
npx skills add Xinvtech/mobile-design-os --skill '*'
```

Then start with a product idea:

```text
Use $mobile-design-os to design an app for recording coffee flavors and brewing parameters.
Show me three distinct visual directions first. Continue with the core screens after I choose one.
```

The command installs the complete system. You only need to invoke the `$mobile-design-os` flagship entry point; it routes the work to the installed specialist skills when needed.

## See what it can make

<table>
  <tr>
    <td width="50%">
      <img src="website/public/cases/diary-shiguang.webp" alt="Shiguang Diary mobile UI">
      <strong>Shiguang Diary</strong><br>
      Chinese content, mood logging, and personal memories.
    </td>
    <td width="50%">
      <img src="website/public/cases/commerce-mori.webp" alt="MORI commerce mobile UI">
      <strong>MORI Commerce</strong><br>
      Product discovery, purchase decisions, and checkout.
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="website/public/cases/fitness-form.webp" alt="FORM fitness tracking mobile UI">
      <strong>FORM Fitness</strong><br>
      Workout planning, set tracking, and completion feedback.
    </td>
    <td width="50%">
      <img src="website/public/cases/workspace-atlas.webp" alt="ATLAS personal workspace mobile UI">
      <strong>ATLAS Workspace</strong><br>
      Daily priorities, project actions, and end-of-day review.
    </td>
  </tr>
</table>

Explore the live showcase at **[xinvtech.github.io/mobile-design-os](https://xinvtech.github.io/mobile-design-os/)**.

## How it works

1. **Describe the product** — start with one sentence, reference images, an existing brief, or an old interface.
2. **Compare three directions** — see the same product content and flow expressed through three distinct visual systems.
3. **Choose, then continue** — lock the direction you prefer before expanding it into screens, interaction states, prototypes, and handoff artifacts.

## What continues after the first screen

- Product framing with users, context, goals, MVP boundaries, and trust decisions.
- Reference-led visual exploration instead of an ungrounded style lottery.
- Core flows, empty states, failures, recovery paths, and platform behavior.
- Reusable color, typography, token, component, and interaction rules.
- Clickable prototype, design review, and optional Flutter-oriented developer handoff.

## Why believe it

- **12 composable skills** cover the path from product brief to design review and code handoff.
- **57 regression tests** check metadata, structured artifacts, validators, package integrity, prototype behavior, and cross-stage consistency.
- **Four public case studies** show different product categories and visual personalities.
- **Evidence stays honest**: generated screenshots do not claim device, accessibility, persistence, or production proof that has not been run.
- **MIT licensed** and fully inspectable.

## Install options

Choose skills and an installation target interactively:

```bash
npx skills add Xinvtech/mobile-design-os
```

Install only an individual specialist when you do not need the end-to-end workflow, for example:

```bash
npx skills add Xinvtech/mobile-design-os --skill analyze-mobile-ui
```

## Included skills

<details>
<summary>View all 12 skills</summary>

| Skill | Purpose |
| --- | --- |
| [`mobile-design-os`](skills/mobile-design-os/) | Main entry point that selects the appropriate design workflow |
| [`mobile-reference-research`](skills/mobile-reference-research/) | Research and compare real products, guidelines, and references |
| [`analyze-mobile-ui`](skills/analyze-mobile-ui/) | Extract Design DNA from screenshots and first-party evidence |
| [`mobile-product-brief`](skills/mobile-product-brief/) | Turn a product idea into a clear product brief |
| [`mobile-ux-architect`](skills/mobile-ux-architect/) | Define objects, flows, screens, and recovery paths |
| [`mobile-wireframe`](skills/mobile-wireframe/) | Establish hierarchy, content pressure, and low-fidelity structure |
| [`mobile-ui-design`](skills/mobile-ui-design/) | Generate three visual directions and expand the selected one |
| [`mobile-design-system`](skills/mobile-design-system/) | Create reusable design tokens and component rules |
| [`mobile-prototype`](skills/mobile-prototype/) | Build critical flows and a clickable browser prototype |
| [`mobile-platform-guidelines`](skills/mobile-platform-guidelines/) | Review iOS, Android, and device behavior |
| [`mobile-design-review`](skills/mobile-design-review/) | Critique the design and document risks and improvements |
| [`mobile-design-to-code`](skills/mobile-design-to-code/) | Produce developer handoff, with Flutter as the default target |

</details>

## Example projects

- [Shiguang Diary visual exploration](concepts/diary-app-v2/)
- [FORM fitness tracking](benchmark-results/fitness-checkin-skill-test-run-1/)
- [Margin complete handoff](benchmark-results/extended-margin-run-1/)
- [HomeSignal design package](benchmark-results/homesignal-design-package/)

These are design and workflow examples, not screenshots of released applications.

## Validate the repository

```bash
python3 -m pip install -r requirements.txt
python3 -m unittest discover -s tests -q
```

For detailed engineering notes, see the [Distribution Guide](DISTRIBUTION.md) and [Release Readiness](RELEASE_READINESS.md).

## Public preview boundary

Mobile Design OS is ready to use as an open public preview. Its repository tests pass, but independent blind-run evidence, physical-device validation, accessibility testing, and production-app proof are still being expanded. Treat generated UI and handoff artifacts as design work to review—not as evidence that an application has shipped or passed device testing.

## Showcase website

```bash
cd website
npm install
npm run dev
```

The production build is generated with `npm run build`.

## License

Mobile Design OS is open source under the [MIT License](LICENSE).

Designed and maintained by **Xinvtech**.
