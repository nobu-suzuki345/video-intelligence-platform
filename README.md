# 🎬 動画インテリジェンス・プラットフォーム

**次世代 AI を活用した動画分析・エンティティ抽出・品質評価システム**

[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)](https://www.typescriptlang.org/)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o--mini--transcribe-green)](https://platform.openai.com/)

## ✨ 特徴

- 🎤 **高精度音声書き起こし**: GPT-4o mini Transcribe による最新の音声認識
- 👁️ **視覚エンティティ抽出**: GPT-5 nano で動画フレームを分析
- 🎯 **音声エンティティ抽出**: 人名・組織名・技術名などを自動検出
- 📊 **AI 品質評価**: 技術・視覚・音声・コンテンツを多角的に評価
- 📱 **SNS最適化アドバイス**: LinkedIn, X/Twitter, YouTube, TikTok, Instagram向けの投稿案を自動生成
- 🐦 **X/Twitter バズり予測**: エンゲージメント予測とツイート文案（3パターン）
- 🧬 **ベクトル埋め込み**: text-embedding-3-small で動画をベクトル化
- 🔍 **類似動画検索**: コサイン類似度による高精度な検索（将来実装予定）
- 💡 **改善提案**: AI が具体的な改善ポイントを提案
- 🚀 **高速処理**: マルチモーダル AI で効率的に分析
- 💾 **DB 不要**: ファイルベースのシンプルな実装

## 🏗️ 技術スタック

### フロントエンド
- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **shadcn/ui**

### バックエンド
- **OpenAI API**
  - `gpt-4o-mini-transcribe`: 音声書き起こし
  - `gpt-5-nano`: 画像分析・エンティティ抽出・SNS最適化
  - `text-embedding-3-small`: ベクトル埋め込み
- **FFmpeg**: 動画処理（フレーム・音声抽出）

### その他
- **ファイルベースストレージ**: データベース不要
- **REST API**: Next.js API Routes

## 📦 インストール

### 前提条件

- Node.js 18 以上
- npm または yarn
- **FFmpeg** がインストールされていること

#### FFmpeg のインストール

**macOS:**
```bash
brew install ffmpeg
```

**Windows:**
```bash
# Chocolatey を使用
choco install ffmpeg

# または公式サイトからダウンロード
# https://ffmpeg.org/download.html
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install ffmpeg
```

### プロジェクトのセットアップ

1. **リポジトリをクローン**
```bash
git clone <repository-url>
cd video-intelligence-platform
```

2. **依存関係をインストール**
```bash
npm install
```

3. **環境変数を設定**
```bash
cp .env.example .env
```

`.env` ファイルを編集して OpenAI API キーを設定:
```env
OPENAI_API_KEY=sk-proj-your-api-key-here
DEBUG=false
LOG_LEVEL=info
```

4. **開発サーバーを起動**
```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開く

## 🚀 使い方

### 1. 動画をアップロード

- 対応形式: MP4のみ
- 最大サイズ: 50MB
- 最大長: 1分

### 2. 分析を実行

アップロード後、「分析を開始」ボタンをクリックすると自動で以下の処理が実行されます:

1. ✅ 動画メタデータ取得
2. ✅ フレーム抽出（3秒ごと、最大30フレーム）
3. ✅ 音声抽出
4. ✅ 音声書き起こし（GPT-4o mini Transcribe）
5. ✅ 視覚エンティティ抽出（GPT-5 nano）
6. ✅ 音声エンティティ抽出（GPT-5 nano）
7. ✅ 総合品質評価（GPT-5 nano）
8. ✅ SNS最適化アドバイス生成（GPT-5 nano）
9. ✅ ベクトル埋め込み生成（text-embedding-3-small）

### 3. 結果を確認

以下の情報が表示されます:

- **品質スコア**: 総合・技術・視覚・音声・コンテンツ（0-100）
- **エンティティ**: 視覚・音声から抽出されたエンティティ
- **書き起こし**: タイムスタンプ付き音声テキスト
- **ベクトル埋め込み**: 1536次元のベクトル（類似検索用）
- **SNS最適化**: LinkedIn, X/Twitter, YouTube, TikTok, Instagram向けの投稿案
  - プラットフォーム別スコア
  - X/Twitterバズり予測とツイート文案（3パターン）
  - エンゲージメント予測
  - 最適な投稿時間
- **改善提案**: AI による具体的なアドバイス

## 📊 API エンドポイント

### POST `/api/upload`
動画をアップロードして videoId を取得

**リクエスト:**
```typescript
FormData {
  video: File
}
```

**レスポンス:**
```json
{
  "success": true,
  "videoId": "video_1234567890_abc123",
  "filename": "example.mp4",
  "size": 5242880
}
```

### POST `/api/analyze`
動画を分析

**リクエスト:**
```typescript
FormData {
  video: File,
  videoId: string
}
```

**レスポンス:**
```json
{
  "success": true,
  "result": {
    "metadata": { ... },
    "transcription": { ... },
    "visualEntities": [ ... ],
    "audioEntities": [ ... ],
    "qualityScore": { ... },
    "improvements": [ ... ],
    "processingTime": 45.2
  }
}
```

### GET `/api/result/[videoId]`
保存された分析結果を取得

## 💰 コスト試算

### 3分動画の場合

| 処理 | 使用モデル | コスト |
|------|----------|--------|
| 音声書き起こし | gpt-4o-mini-transcribe | ~¥1.5 |
| フレーム分析（30枚） | gpt-5-nano | ~¥3.0 |
| エンティティ抽出 | gpt-5-nano | ~¥1.0 |
| 品質評価 | gpt-5-nano | ~¥2.0 |
| ベクトル埋め込み | text-embedding-3-small | ~¥0.003 |
| **合計** | | **約¥7.5-11円** |

※ 実際のコストは動画内容により変動します

## 📁 プロジェクト構造

```
video-intelligence-platform/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   │   ├── upload/
│   │   ├── analyze/
│   │   └── result/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/            # React コンポーネント
│   ├── ui/               # shadcn/ui
│   ├── VideoUpload.tsx
│   ├── AnalysisResult.tsx
│   └── EmbeddingVisualization.tsx
├── lib/                  # ユーティリティ
│   ├── ai/              # AI 関連
│   │   ├── config.ts
│   │   ├── openai.ts
│   │   ├── transcribe.ts
│   │   ├── vision.ts
│   │   ├── entity-extraction.ts
│   │   ├── evaluation.ts
│   │   └── embeddings.ts
│   ├── video/           # 動画処理
│   │   ├── ffmpeg-utils.ts
│   │   └── analyzer.ts
│   └── storage/         # ストレージ
│       └── file-storage.ts
├── types/               # TypeScript 型定義
│   └── index.ts
├── uploads/             # アップロードファイル（git ignore）
├── package.json
├── tsconfig.json
└── README.md
```

## 🧬 ベクトル埋め込み機能

### 概要

動画の内容を **1536次元のベクトル** に変換して保存します。これにより以下が可能になります：

- 🔍 **類似動画検索**: コサイン類似度で似た動画を発見
- 📊 **クラスタリング**: 動画を自動でグループ化
- 🎯 **セマンティック検索**: テキストクエリで動画を検索
- 💡 **レコメンデーション**: 視聴履歴から関連動画を提案

### 使用例

```typescript
import { calculateCosineSimilarity } from '@/lib/ai/embeddings';

// 2つの動画の類似度を計算
const similarity = calculateCosineSimilarity(
  video1.embedding.vector,
  video2.embedding.vector
);

console.log(`類似度: ${(similarity * 100).toFixed(1)}%`);
```

### 詳細ガイド

ベクトル埋め込みの詳しい活用方法は [docs/EMBEDDING_USAGE.md](./docs/EMBEDDING_USAGE.md) を参照してください。

---

## 🔧 カスタマイズ

### フレーム抽出設定

`lib/ai/config.ts` で設定を変更できます:

```typescript
export const VIDEO_PROCESSING_CONFIG = {
  frameExtraction: {
    fps: 1 / 3,        // 3秒ごとに1フレーム
    maxFrames: 30,     // 最大30フレーム
    quality: 90,       // JPEG品質
  },
  // ...
};
```

### AI モデル設定

```typescript
export const AI_CONFIG = {
  transcribe: {
    model: 'gpt-4o-mini-transcribe',
  },
  vision: {
    model: 'gpt-5-nano',
  },
  // ...
};
```

## 🐛 トラブルシューティング

### FFmpeg が見つからない
```
Error: FFmpeg not found
```
**解決策:** FFmpeg をインストールしてください（上記の「前提条件」を参照）

### OpenAI API エラー
```
Error: OpenAI API Key validation failed
```
**解決策:** `.env` ファイルで正しい API キーを設定してください

### アップロードエラー
```
Error: ファイルサイズが大きすぎます
```
**解決策:** 100MB 以下の動画を使用してください

## 📝 ライセンス

MIT License

## 🤝 コントリビューション

プルリクエスト歓迎！バグ報告や機能リクエストは Issue で受け付けています。

## 📧 お問い合わせ

質問やフィードバックがある場合は、Issue を作成してください。

---

**Built with ❤️ using Next.js 15, TypeScript, and OpenAI API**

