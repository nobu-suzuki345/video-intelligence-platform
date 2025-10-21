import { openai } from './openai';
import type { VideoAnalysisResult } from '@/types';

/**
 * text-embedding-3-small を使用したベクトル化
 * 
 * 動画コンテンツをベクトル化して、将来的な類似検索に活用
 */

export interface VideoEmbedding {
  model: string;
  dimensions: number;
  vector: number[];
  textSummary: string;
  generatedAt: string;
}

/**
 * 動画コンテンツをベクトル化
 */
export async function generateVideoEmbedding(
  result: VideoAnalysisResult
): Promise<VideoEmbedding> {
  try {
    console.log('[Embeddings] Generating video embedding...');

    // 動画の内容を要約テキストに変換
    const textSummary = buildVideoSummary(result);

    // text-embedding-3-small でベクトル化
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: textSummary,
      encoding_format: 'float',
    });

    const embedding = response.data[0].embedding;

    console.log(`[Embeddings] Generated ${embedding.length}-dimensional vector`);

    return {
      model: 'text-embedding-3-small',
      dimensions: embedding.length,
      vector: embedding,
      textSummary,
      generatedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('[Embeddings] Error:', error);
    throw new Error(`ベクトル化に失敗しました: ${error}`);
  }
}

/**
 * 複数の動画ベクトル間のコサイン類似度を計算
 */
export function calculateCosineSimilarity(vector1: number[], vector2: number[]): number {
  if (vector1.length !== vector2.length) {
    throw new Error('ベクトルの次元数が一致しません');
  }

  let dotProduct = 0;
  let norm1 = 0;
  let norm2 = 0;

  for (let i = 0; i < vector1.length; i++) {
    dotProduct += vector1[i] * vector2[i];
    norm1 += vector1[i] * vector1[i];
    norm2 += vector2[i] * vector2[i];
  }

  norm1 = Math.sqrt(norm1);
  norm2 = Math.sqrt(norm2);

  if (norm1 === 0 || norm2 === 0) {
    return 0;
  }

  return dotProduct / (norm1 * norm2);
}

/**
 * 動画内容を要約テキストに変換
 */
function buildVideoSummary(result: VideoAnalysisResult): string {
  const { metadata, transcription, visualEntities, audioEntities, qualityScore } = result;

  // 書き起こしテキスト（最大2000文字）
  const transcriptText = transcription.fullText.substring(0, 2000);

  // 視覚エンティティ
  const visualEntitiesText = visualEntities
    .slice(0, 20)
    .map((e) => `${e.name} (${e.type})`)
    .join(', ');

  // 音声エンティティ
  const audioEntitiesText = audioEntities
    .slice(0, 20)
    .map((e) => `${e.name} (${e.type})`)
    .join(', ');

  // 要約テキストを構築
  const summary = `
タイトル: ${metadata.filename}
長さ: ${Math.floor(metadata.duration)}秒
品質スコア: ${qualityScore.overall}/100

音声内容:
${transcriptText}

視覚要素:
${visualEntitiesText || 'なし'}

登場エンティティ:
${audioEntitiesText || 'なし'}
`.trim();

  return summary;
}

/**
 * ベクトルの統計情報を取得
 */
export function getVectorStats(vector: number[]): {
  min: number;
  max: number;
  mean: number;
  std: number;
} {
  const min = Math.min(...vector);
  const max = Math.max(...vector);
  const mean = vector.reduce((sum, val) => sum + val, 0) / vector.length;
  
  const variance = vector.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / vector.length;
  const std = Math.sqrt(variance);

  return { min, max, mean, std };
}

/**
 * ベクトルを圧縮（保存サイズ削減用）
 */
export function compressVector(vector: number[], precision: number = 6): number[] {
  return vector.map((v) => parseFloat(v.toFixed(precision)));
}


