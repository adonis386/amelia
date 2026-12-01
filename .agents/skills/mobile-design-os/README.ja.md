<p align="center">
  <a href="README.md">English</a> | <a href="README.zh-CN.md">简体中文</a> | 日本語 | <a href="README.ko.md">한국어</a> | <a href="README.es.md">Español</a>
</p>

<h1 align="center">Mobile Design OS</h1>

<p align="center">
  <strong>ひとつのプロダクトアイデアを、選び、磨き、引き渡せるモバイル UI へ。</strong>
</p>

<p align="center">
  Codex のための、組み合わせ可能なモバイルプロダクトデザイン Skill セット。
</p>

<p align="center">
  <img alt="Skills" src="https://img.shields.io/badge/skills-12-3155e7">
  <img alt="Tests" src="https://img.shields.io/badge/tests-57%20passing-2f855a">
  <img alt="Status" src="https://img.shields.io/badge/status-public%20preview-5b6472">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-3155e7">
</p>

Mobile Design OS は、きれいな画面を 1 枚生成するだけのプロンプトではありません。複数の Agent Skills を組み合わせ、Codex が曖昧なアイデアからプロダクトを理解し、ビジュアルの方向性を探索し、主要画面を完成させ、プロトタイプや開発者向けハンドオフまで進められるよう支援します。

## このプロジェクトを作った理由

汎用 AI が UI を直接生成するとき、問題は「作れないこと」ではありません。似た情報階層や見慣れたビジュアル表現にすぐ収束し、使えるものの、そのプロダクトに合った美しさや個性が不足しやすいことです。

> Mobile Design OS は、この問題を改善する試みです。最初の出力をそのまま答えにせず、まずプロダクトと参考資料を理解し、同じ内容とフローで 3 つのビジュアル方向を作ります。ユーザーが選んだ後に制作を続けることで、Codex から出力される UI の AI テンプレート感を減らし、デザイン判断、プロダクトらしさ、モバイルの細部を増やします。

まず、作りたいものを自然な言葉で説明してください。

```text
$mobile-design-os 今日の重要な 3 つのタスク、各プロジェクトの次のアクション、
一日の振り返りを管理できる個人ワークスペース App を作ってください。
毎日使いやすい、シンプルで集中できるデザインにしてください。
```

## 作成できるもの

<table>
  <tr>
    <td width="50%">
      <img src="website/public/cases/diary-shiguang.webp" alt="拾光日記のモバイル UI">
      <strong>拾光日記</strong><br>
      中国語コンテンツ、気分の記録、生活の思い出。
    </td>
    <td width="50%">
      <img src="website/public/cases/commerce-mori.webp" alt="MORI コマースのモバイル UI">
      <strong>MORI コマース</strong><br>
      商品発見、購入判断、チェックアウト。
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="website/public/cases/fitness-form.webp" alt="FORM フィットネス記録のモバイル UI">
      <strong>FORM フィットネス</strong><br>
      トレーニング計画、セット記録、完了フィードバック。
    </td>
    <td width="50%">
      <img src="website/public/cases/workspace-atlas.webp" alt="ATLAS 個人ワークスペースのモバイル UI">
      <strong>ATLAS ワークスペース</strong><br>
      今日の優先事項、次のアクション、一日の振り返り。
    </td>
  </tr>
</table>

## インストール

オープンな `skills` CLI を使って、Skill 一式を Codex にインストールします。

```bash
npx skills add Xinvtech/mobile-design-os --skill '*'
```

Skill とインストール先を対話形式で選ぶこともできます。

```bash
npx skills add Xinvtech/mobile-design-os
```

インストール後は、Codex で自然にプロダクトを説明してください。

```text
$mobile-design-os を使って、コーヒーの風味と抽出パラメータを記録する App をデザインしてください。
最初に 3 つの異なるビジュアル方向を提示し、私が選んだ後に主要画面を完成させてください。
```

## 得られるもの

- **アイデアから開始**：完全な PRD は不要です。ユーザー、利用場面、目標、プロダクトの境界を整理します。
- **拡張前に選択**：同じフローと内容で作られた 3 つの方向を比較し、プロダクトの個性を自分で選べます。
- **表紙 1 枚で終わらない**：主要フロー、重要画面、空状態、失敗、復旧まで続けます。
- **一貫したデザイン**：選択した方向を色、タイポグラフィ、コンポーネント、UI ルールとして再利用できます。
- **次の工程へ接続**：クリック可能なプロトタイプ、プラットフォームレビュー、デザインレビュー、開発ハンドオフへ進めます。

## 使い方

1. **プロダクトを説明**：アイデア、参考画像、既存の要件、旧 UI のどれからでも始められます。
2. **方向を選択**：同じ内容とフローを使った 3 つのビジュアル案を比較します。
3. **全体を完成**：選んだ方向を画面、インタラクション状態、ハンドオフ成果物へ展開します。

参考 UI の分析、プロダクトブリーフ、UX 設計、モバイル UI 生成だけが必要な場合は、個別の Skill も利用できます。

## 収録 Skill

<details>
<summary>12 個の Skill を表示</summary>

| Skill | 用途 |
| --- | --- |
| [`mobile-design-os`](skills/mobile-design-os/) | タスクに合ったデザインフローを選ぶ統一エントリーポイント |
| [`mobile-reference-research`](skills/mobile-reference-research/) | 実在プロダクト、ガイドライン、参考資料の調査と比較 |
| [`analyze-mobile-ui`](skills/analyze-mobile-ui/) | スクリーンショットと一次資料から Design DNA を抽出 |
| [`mobile-product-brief`](skills/mobile-product-brief/) | アイデアを明確なプロダクトブリーフへ整理 |
| [`mobile-ux-architect`](skills/mobile-ux-architect/) | オブジェクト、フロー、画面、復旧経路を定義 |
| [`mobile-wireframe`](skills/mobile-wireframe/) | 階層、コンテンツ量、低忠実度構造を設計 |
| [`mobile-ui-design`](skills/mobile-ui-design/) | 3 つのビジュアル方向を生成し、選択案を展開 |
| [`mobile-design-system`](skills/mobile-design-system/) | 再利用可能なデザイントークンとコンポーネントルールを作成 |
| [`mobile-prototype`](skills/mobile-prototype/) | 主要フローとクリック可能なブラウザプロトタイプを構築 |
| [`mobile-platform-guidelines`](skills/mobile-platform-guidelines/) | iOS、Android、デバイス挙動をレビュー |
| [`mobile-design-review`](skills/mobile-design-review/) | デザインをレビューし、リスクと改善点を整理 |
| [`mobile-design-to-code`](skills/mobile-design-to-code/) | Flutter を標準対象とした開発ハンドオフを生成 |

</details>

## サンプルプロジェクト

- [拾光日記のビジュアル探索](concepts/diary-app-v2/)
- [FORM フィットネス記録](benchmark-results/fitness-checkin-skill-test-run-1/)
- [Margin の完全ハンドオフ](benchmark-results/extended-margin-run-1/)
- [HomeSignal デザインパッケージ](benchmark-results/homesignal-design-package/)

これらはデザインとワークフローの例であり、公開済みアプリのスクリーンショットではありません。

## 紹介サイトを実行

```bash
cd website
npm install
npm run dev
```

本番ビルド：

```bash
npm run build
```

## リポジトリを検証

```bash
python3 -m pip install -r requirements.txt
python3 -m unittest discover -s tests -q
```

現在の回帰テストは 57 件で、Skill メタデータ、構造化成果物、バリデータ、デザインパッケージ、プロトタイプ Runner、工程間の整合性を対象としています。

技術的な詳細は [Distribution Guide](DISTRIBUTION.md) と [Release Readiness](RELEASE_READINESS.md) を参照してください。

## プロジェクト状況

Mobile Design OS は現在パブリックプレビューです。自動テストは通過していますが、独立したブラインド実行、実機テスト、アクセシビリティ証拠は引き続き拡充中です。

本プロジェクトは [MIT License](LICENSE) のもとで公開されています。

## Xinvtech

<p>
  <img src="logo.png" width="320" alt="Xinvtech">
</p>

Mobile Design OS は **Xinvtech** が設計・保守しています。
