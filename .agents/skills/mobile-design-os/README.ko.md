<p align="center">
  <a href="README.md">English</a> | <a href="README.zh-CN.md">简体中文</a> | <a href="README.ja.md">日本語</a> | 한국어 | <a href="README.es.md">Español</a>
</p>

<h1 align="center">Mobile Design OS</h1>

<p align="center">
  <strong>하나의 제품 아이디어를 선택하고, 다듬고, 전달할 수 있는 모바일 UI로.</strong>
</p>

<p align="center">
  Codex를 위한 조합형 모바일 제품 디자인 Skill 세트.
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-111111.svg">
  <img alt="Tests: 57 passing" src="https://img.shields.io/badge/tests-57%20passing-1f7a4d.svg">
  <img alt="Status: public preview" src="https://img.shields.io/badge/status-public%20preview-c56a32.svg">
</p>

Mobile Design OS는 보기 좋은 화면 한 장만 생성하는 프롬프트가 아닙니다. 여러 Agent Skills를 조합해 Codex가 모호한 아이디어에서 시작하여 제품을 이해하고, 시각적 방향을 탐색하고, 핵심 화면을 완성하고, 프로토타입과 개발 핸드오프까지 이어가도록 돕습니다.

## 이 프로젝트가 필요한 이유

범용 AI가 UI를 바로 생성할 때 문제는 "만들 수 있느냐"가 아닙니다. 익숙한 템플릿으로 너무 빨리 수렴해 정보 계층과 시각 언어가 비슷해지고, 쓸 수는 있지만 제품에 맞는 미감과 개성이 부족해지기 쉽습니다.

> Mobile Design OS는 결과물의 수가 아니라 디자인 판단의 질을 개선하려는 프로젝트입니다. 레퍼런스 리서치, 제품 구조, 시각적 방향, 디자인 시스템, 프로토타입, 검토를 하나의 반복 가능한 흐름으로 연결합니다.

Codex에서 한 문장으로 시작할 수 있습니다.

```text
$mobile-design-os 오늘 가장 중요한 세 가지 일, 각 프로젝트의 다음 행동,
하루 마무리 회고를 관리하는 개인 워크스페이스 App을 만들어 주세요.
매일 쓰기 좋은 간결하고 집중도 높은 디자인으로 해주세요.
```

## 만들 수 있는 것

| 일기 · Shiguang | 커머스 · MORI |
| --- | --- |
| ![Shiguang 일기 앱](website/public/cases/diary-shiguang.webp) | ![MORI 커머스 앱](website/public/cases/commerce-mori.webp) |
| 중국어 콘텐츠, 감정 기록, 일상의 추억. | 상품 탐색, 구매 판단, 결제 흐름. |

| 운동 기록 · FORM | 개인 워크스페이스 · ATLAS |
| --- | --- |
| ![FORM 운동 기록 앱](website/public/cases/fitness-form.webp) | ![ATLAS 개인 워크스페이스 앱](website/public/cases/workspace-atlas.webp) |
| 운동 계획, 세트 기록, 완료 피드백. | 오늘의 우선순위, 프로젝트의 다음 행동, 하루 회고. |

## 설치

Codex에 전체 Skill 세트를 설치합니다.

```bash
npx skills add Xinvtech/mobile-design-os --skill '*'
```

설치할 Skill을 직접 선택하려면 인터랙티브 모드를 사용하세요.

```bash
npx skills add Xinvtech/mobile-design-os
```

설치 후 Codex에서 다음과 같이 요청할 수 있습니다.

```text
$mobile-design-os 여행 중 발견한 장소, 사진, 짧은 감상을 기록하는
개인 여행 일기 App을 만들어 주세요. 차분한 편집 디자인과 따뜻한 색감을 원합니다.
```

## 제공되는 결과

- 제품 목표, 사용자, 핵심 흐름을 정리한 간결한 브리프
- 제품에 맞는 레퍼런스와 시각적 방향 제안
- 주요 화면, 상태, 전환을 포함한 UX 구조
- 일관된 토큰과 컴포넌트가 적용된 고품질 UI
- 검토 가능한 인터랙티브 프로토타입
- 디자인 검토 결과와 개발 핸드오프 자료

## 사용 방법

1. **한 문장으로 제품을 설명하세요.** 사용 대상, 핵심 작업, 원하는 분위기가 있으면 함께 적습니다.
2. **Codex가 디자인 흐름을 진행합니다.** 리서치부터 브리프, 구조, UI, 프로토타입, 검토까지 필요한 Skill을 조합합니다.
3. **방향을 선택하고 반복하세요.** 결과를 보고 밀도, 색상, 플랫폼, 화면 범위, 브랜드 성격을 조정합니다.

## 포함된 Skill

<details>
<summary>전체 Skill 목록 보기</summary>

| Skill | 역할 |
| --- | --- |
| [`mobile-design-os`](skills/mobile-design-os/) | 전체 모바일 제품 디자인 흐름을 오케스트레이션합니다. |
| [`mobile-reference-research`](skills/mobile-reference-research/) | 제품과 시각적 레퍼런스를 조사합니다. |
| [`analyze-mobile-ui`](skills/analyze-mobile-ui/) | 기존 모바일 UI의 구조와 시각 언어를 분석합니다. |
| [`mobile-product-brief`](skills/mobile-product-brief/) | 모호한 아이디어를 명확한 제품 브리프로 바꿉니다. |
| [`mobile-ux-architect`](skills/mobile-ux-architect/) | 정보 구조, 핵심 흐름, 화면 상태를 설계합니다. |
| [`mobile-wireframe`](skills/mobile-wireframe/) | 화면 계층과 레이아웃을 와이어프레임으로 검증합니다. |
| [`mobile-ui-design`](skills/mobile-ui-design/) | 완성도 높은 핵심 모바일 화면을 디자인합니다. |
| [`mobile-design-system`](skills/mobile-design-system/) | 토큰, 컴포넌트, 상태 규칙을 정리합니다. |
| [`mobile-prototype`](skills/mobile-prototype/) | 주요 흐름을 인터랙티브 프로토타입으로 연결합니다. |
| [`mobile-platform-guidelines`](skills/mobile-platform-guidelines/) | iOS와 Android의 플랫폼 규칙을 적용합니다. |
| [`mobile-design-review`](skills/mobile-design-review/) | 사용성, 접근성, 시각적 완성도를 검토합니다. |
| [`mobile-design-to-code`](skills/mobile-design-to-code/) | 디자인 결과를 개발 가능한 명세와 코드 구조로 전달합니다. |

</details>

## 예제 프로젝트

- [`Shiguang Diary`](concepts/diary-app-v2/) — 일기 제품의 개념부터 UI 방향까지
- [`FORM Fitness Check-in`](benchmark-results/fitness-checkin-skill-test-run-1/) — 운동 기록 흐름과 완성 화면
- [`Extended Margin`](benchmark-results/extended-margin-run-1/) — 경계 조건과 확장성 검증
- [`HomeSignal`](benchmark-results/homesignal-design-package/) — 다중 화면 디자인 패키지

## 소개 웹사이트 실행

```bash
cd website
npm install
npm run dev
```

프로덕션 빌드를 확인하려면 다음을 실행하세요.

```bash
cd website
npm run build
```

## 저장소 검증

```bash
python3 -m unittest discover -s tests -q
```

현재 검증 항목에는 Skill 구조, 링크, 설치 경로, 벤치마크 산출물의 일관성이 포함됩니다. 배포 범위와 점검 목록은 [`DISTRIBUTION.md`](DISTRIBUTION.md)와 [`RELEASE_READINESS.md`](RELEASE_READINESS.md)에서 확인할 수 있습니다.

## 프로젝트 상태

Mobile Design OS는 현재 **public preview** 단계입니다. 저장소의 자동 검증은 통과하고 있으며, 블라인드 실행, 실제 기기 검증, 접근성 커버리지는 계속 확장하고 있습니다.

이 프로젝트는 [MIT License](LICENSE)로 오픈소스 공개됩니다.

<p align="center">
  <img src="logo.png" alt="Xinvtech" width="160">
</p>

<p align="center">
  Xinvtech가 만들고 유지합니다.
</p>
