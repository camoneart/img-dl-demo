# Image Download Demo

Next.js (App Router) を使用した、シンプルな画像ダウンロードデモアプリケーションです。
クライアントサイド（ブラウザ）での画像フォーマット変換機能を実装しています。

## 機能

- **画像のプレビュー表示**: `next/image` を使用した最適化された表示
- **フォーマット変換ダウンロード**:
  - PNG (オリジナル)
  - JPEG (軽量化)
  - WebP (高圧縮)
  - SVG (ラスター画像の埋め込みコンテナ)
- **クライアントサイド処理**: サーバー負荷を抑えるため、Canvas APIを使用してブラウザ内で変換処理を実行

## 技術スタック

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Logic**: Canvas API (Client-side Image Processing)

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## プロジェクト構造

- `src/app/page.tsx`: メインのロジック（画像表示、変換、ダウンロード）
- `public/image/`: デモ用画像ファイル
- `_docs/`: 実装ログ (Local only)

## 注意点

- SVG変換機能は、ラスター画像（PNG）をSVGタグ内に埋め込む形式です。ベクタートレース（パス化）は行われません。
- 全ての変換処理はクライアントサイドで行われるため、端末のスペックによって処理速度が異なる場合があります。
