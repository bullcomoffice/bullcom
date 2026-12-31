<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## デザインリニューアル運用メモ

- 2026-07-26の全体刷新は `renewal/site-design` ブランチで進める。見た目の変更は共通コンポーネントと `public/illustrations/` の自作SVGを中心に行い、SEO・本文・構造化データの実装は維持する。
- 2027-01-01から角丸は使わない（ボタン・カード・ラベル・入力欄すべて直角。`--radius` も0）。例外は出張エリア図の距離の輪と、輪郭の見えない背景の光だけ。
