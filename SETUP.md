# 🚀 セットアップガイド

このガイドに従って、動画インテリジェンス・プラットフォームをセットアップしてください。

## 📋 前提条件チェックリスト

以下のツールがインストールされている必要があります：

- [ ] Node.js 18 以上
- [ ] npm または yarn
- [ ] FFmpeg
- [ ] OpenAI API Key

---

## ステップ 1: FFmpeg のインストール

### macOS
```bash
brew install ffmpeg
```

### Windows
```bash
# Chocolatey を使用
choco install ffmpeg

# または Scoop を使用
scoop install ffmpeg
```

公式サイト: https://ffmpeg.org/download.html

### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install ffmpeg
```

### 確認
```bash
ffmpeg -version
```

---

## ステップ 2: プロジェクトのクローン

```bash
git clone <repository-url>
cd video-intelligence-platform
```

---

## ステップ 3: 依存関係のインストール

```bash
npm install
```

または

```bash
yarn install
```

---

## ステップ 4: 環境変数の設定

### 4.1 環境変数ファイルを作成

```bash
cp .env.local.example .env.local
```

または

```bash
cp .env.local.example .env
```

### 4.2 OpenAI API Key を取得

1. https://platform.openai.com/api-keys にアクセス
2. ログインまたはサインアップ
3. 「Create new secret key」をクリック
4. API キーをコピー

### 4.3 環境変数ファイルを編集

`.env.local` または `.env` ファイルを開いて、API キーを設定:

```env
OPENAI_API_KEY=sk-proj-your-actual-api-key-here
DEBUG=false
LOG_LEVEL=info
```

**⚠️ 重要:** API キーは絶対に公開しないでください！

---

## ステップ 5: セットアップの確認

自動チェックスクリプトを実行:

```bash
node scripts/check-setup.js
```

すべての項目に ✅ がついていれば OK です。

---

## ステップ 6: 開発サーバーの起動

```bash
npm run dev
```

ブラウザで http://localhost:3000 を開く

---

## 🎉 セットアップ完了！

次のことができるようになりました：

1. **動画をアップロード**
   - 対応形式: MP4, MOV, AVI, WebM, MKV
   - 最大サイズ: 100MB
   - 最大長: 10分

2. **AI 分析を実行**
   - 音声書き起こし（GPT-4o mini Transcribe）
   - 視覚エンティティ抽出（GPT-5 nano）
   - 音声エンティティ抽出（GPT-5 nano）
   - 品質評価（GPT-5 nano）

3. **結果を確認**
   - 品質スコア（0-100）
   - エンティティリスト
   - タイムスタンプ付き書き起こし
   - 改善提案

---

## 🐛 トラブルシューティング

### FFmpeg が見つからない

**エラー:**
```
Error: FFmpeg not found
```

**解決策:**
1. FFmpeg をインストール（ステップ 1 参照）
2. パスが通っているか確認: `ffmpeg -version`
3. ターミナルを再起動

### OpenAI API エラー

**エラー:**
```
Error: OpenAI API Key validation failed
```

**解決策:**
1. `.env.local` または `.env` ファイルの API キーを確認
2. API キーが `sk-proj-` または `sk-` で始まっているか確認
3. OpenAI アカウントの残高を確認

### ポート 3000 が既に使用されている

**エラー:**
```
Error: Port 3000 is already in use
```

**解決策:**
```bash
# 別のポートで起動
PORT=3001 npm run dev
```

### アップロードエラー

**エラー:**
```
Error: ファイルサイズが大きすぎます
```

**解決策:**
- 100MB 以下の動画を使用
- 動画を圧縮してからアップロード

---

## 📚 次のステップ

- [README.md](./README.md) で詳細なドキュメントを確認
- [API ドキュメント](./README.md#-api-エンドポイント) を確認
- カスタマイズ方法を学ぶ

---

**質問がある場合は Issue を作成してください！**


