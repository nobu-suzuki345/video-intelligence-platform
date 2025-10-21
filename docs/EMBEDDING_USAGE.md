# 🧬 ベクトル埋め込み活用ガイド

このドキュメントでは、動画インテリジェンス・プラットフォームで生成されるベクトル埋め込みの活用方法を解説します。

## 📊 ベクトル埋め込みとは？

ベクトル埋め込み（Embedding）は、動画の内容を**数値ベクトル**（1536次元の配列）として表現したものです。

### 生成に使用する情報

以下の情報を統合してベクトル化します：

1. **音声書き起こしテキスト**（最大2000文字）
2. **視覚エンティティ**（最大20個）
3. **音声エンティティ**（最大20個）
4. **メタデータ**（ファイル名、長さ、品質スコア）

### 使用モデル

- **text-embedding-3-small**
- 次元数: 1536
- コスト: 約¥0.003/動画

---

## 🎯 活用例

### 1. 類似動画検索

コサイン類似度を使って、似た内容の動画を検索できます。

```typescript
import { calculateCosineSimilarity } from '@/lib/ai/embeddings';

// 2つの動画のベクトルを比較
const similarity = calculateCosineSimilarity(video1.embedding.vector, video2.embedding.vector);

console.log(`類似度: ${(similarity * 100).toFixed(1)}%`);

// 類似度が高い（>0.8）場合、内容が似ている
if (similarity > 0.8) {
  console.log('この2つの動画は内容が似ています');
}
```

### 2. 動画クラスタリング

複数の動画をグループ化して分類できます。

```typescript
// K-means クラスタリングの実装例
function clusterVideos(videos: VideoAnalysisResult[], k: number) {
  const vectors = videos.map(v => v.embedding!.vector);
  
  // K-meansアルゴリズムでクラスタリング
  const clusters = kMeans(vectors, k);
  
  return clusters;
}

// 例: 動画を3つのグループに分類
const clusters = clusterVideos(allVideos, 3);
console.log('クラスター1:', clusters[0].length, '本');
console.log('クラスター2:', clusters[1].length, '本');
console.log('クラスター3:', clusters[2].length, '本');
```

### 3. セマンティック検索

テキストクエリで動画を検索できます。

```typescript
import { openai } from '@/lib/ai/openai';
import { calculateCosineSimilarity } from '@/lib/ai/embeddings';

async function searchVideos(query: string, videos: VideoAnalysisResult[]) {
  // クエリをベクトル化
  const queryEmbedding = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: query,
  });
  
  const queryVector = queryEmbedding.data[0].embedding;
  
  // 各動画との類似度を計算
  const results = videos.map(video => ({
    video,
    similarity: calculateCosineSimilarity(queryVector, video.embedding!.vector),
  }));
  
  // 類似度順にソート
  results.sort((a, b) => b.similarity - a.similarity);
  
  return results;
}

// 使用例
const results = await searchVideos('プログラミング チュートリアル', allVideos);
console.log('最も関連する動画:', results[0].video.metadata.filename);
```

### 4. レコメンデーションシステム

視聴した動画に基づいて、おすすめの動画を提案できます。

```typescript
function recommendSimilarVideos(
  watchedVideo: VideoAnalysisResult,
  allVideos: VideoAnalysisResult[],
  topN: number = 5
) {
  const watchedVector = watchedVideo.embedding!.vector;
  
  // 類似度を計算
  const similarities = allVideos
    .filter(v => v.metadata.id !== watchedVideo.metadata.id) // 自分自身を除外
    .map(video => ({
      video,
      similarity: calculateCosineSimilarity(watchedVector, video.embedding!.vector),
    }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topN);
  
  return similarities;
}

// 使用例
const recommendations = recommendSimilarVideos(currentVideo, allVideos, 5);
console.log('おすすめの動画:');
recommendations.forEach((rec, idx) => {
  console.log(`${idx + 1}. ${rec.video.metadata.filename} (類似度: ${(rec.similarity * 100).toFixed(1)}%)`);
});
```

---

## 💾 ベクトルの保存と読み込み

### JSON形式で保存

```typescript
import fs from 'fs';

// ベクトルをファイルに保存
function saveEmbedding(embedding: VideoEmbedding, filePath: string) {
  fs.writeFileSync(filePath, JSON.stringify(embedding, null, 2));
}

// ベクトルを読み込み
function loadEmbedding(filePath: string): VideoEmbedding {
  const data = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(data);
}
```

### ベクトルDB に保存（将来実装）

より高速な検索のため、専用のベクトルDBに保存することも可能です：

- **Pinecone**: マネージドベクトルDB
- **Qdrant**: オープンソースベクトルDB
- **pgvector**: PostgreSQL 拡張

---

## 📊 ベクトル統計の見方

### 統計情報

```typescript
import { getVectorStats } from '@/lib/ai/embeddings';

const stats = getVectorStats(embedding.vector);

console.log('最小値:', stats.min);     // 例: -0.0234
console.log('最大値:', stats.max);     // 例: 0.0456
console.log('平均値:', stats.mean);    // 例: 0.0012
console.log('標準偏差:', stats.std);   // 例: 0.0089
```

### 解釈

- **平均値が0に近い**: 正規化されたベクトル（正常）
- **標準偏差**: ベクトルの分散度（通常0.005-0.02）
- **最小/最大値**: 異常値がないかチェック

---

## 🔧 高度な使用例

### 1. ベクトルの圧縮

ストレージを節約するため、精度を下げてサイズを削減：

```typescript
import { compressVector } from '@/lib/ai/embeddings';

// 6桁の精度に圧縮（デフォルト）
const compressed = compressVector(embedding.vector, 6);

// 元のサイズ: 1536 × 8バイト = 12KB
// 圧縮後: 約6-8KB（JSON文字列として）
```

### 2. バッチ処理

複数の動画を一度にベクトル化：

```typescript
async function batchGenerateEmbeddings(videos: VideoAnalysisResult[]) {
  const embeddings = await Promise.all(
    videos.map(video => generateVideoEmbedding(video))
  );
  
  return embeddings;
}
```

### 3. 増分更新

新しい動画だけをベクトル化：

```typescript
async function updateEmbeddings(allVideos: VideoAnalysisResult[]) {
  const videosWithoutEmbedding = allVideos.filter(v => !v.embedding);
  
  console.log(`${videosWithoutEmbedding.length}本の動画をベクトル化します`);
  
  for (const video of videosWithoutEmbedding) {
    video.embedding = await generateVideoEmbedding(video);
    // 結果を保存
    await saveAnalysisResult(video.metadata.id, video);
  }
}
```

---

## 🎨 UIでの表示

プラットフォームでは、以下の情報を表示しています：

1. **モデル名**: text-embedding-3-small
2. **次元数**: 1536
3. **ベクトル統計**: 最小/最大/平均/標準偏差
4. **プレビュー**: 最初の10次元
5. **要約テキスト**: ベクトル化に使用した元テキスト
6. **ダウンロード**: JSON形式でエクスポート

---

## 💡 ベストプラクティス

### ✅ 推奨

1. **定期的な再生成**: 分析結果が更新されたらベクトルも更新
2. **圧縮して保存**: ストレージを節約
3. **キャッシュ活用**: 一度生成したベクトルは再利用
4. **バッチ処理**: 複数動画を効率的に処理

### ❌ 避けるべき

1. **頻繁な再生成**: コストがかかる（必要な時だけ）
2. **無圧縮保存**: ストレージを無駄に消費
3. **同期処理**: 遅くなるので非同期で実行

---

## 📚 参考リンク

- [OpenAI Embeddings Guide](https://platform.openai.com/docs/guides/embeddings)
- [text-embedding-3-small ドキュメント](https://platform.openai.com/docs/models/embeddings)
- [コサイン類似度について](https://en.wikipedia.org/wiki/Cosine_similarity)

---

**ベクトル埋め込みを活用して、より高度な動画分析システムを構築してください！** 🚀


