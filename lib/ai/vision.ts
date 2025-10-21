import { openai } from './openai';
import { AI_CONFIG } from './config';
import type { VisualEntity } from '@/types';
import fs from 'fs';

/**
 * GPT-5 nano を使用した画像分析
 * 
 * 動画フレームから視覚エンティティ（人物、オブジェクト、テキストなど）を抽出
 */

export async function analyzeFrame(
  framePath: string,
  frameIndex: number,
  timestamp: number
): Promise<VisualEntity[]> {
  try {
    console.log(`[Vision] Analyzing frame ${frameIndex}: ${framePath}`);

    // 画像をBase64エンコード
    const imageBuffer = fs.readFileSync(framePath);
    const base64Image = imageBuffer.toString('base64');
    const dataUrl = `data:image/jpeg;base64,${base64Image}`;

    // GPT-5 mini で画像分析
    console.log(`[Vision] Using model: ${AI_CONFIG.vision.model}`);
    
    const response = await openai.chat.completions.create({
      model: AI_CONFIG.vision.model,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `この画像から見えるエンティティを抽出してJSON形式で返してください。

【抽出対象】
- PERSON: 人物
- OBJECT: 物体・オブジェクト（服、帽子、家具など）
- LOCATION: 場所・環境（建物、景色、空など）
- TEXT: 画面上のテキスト
- BRAND: ロゴ・ブランド

【JSON形式】
{
  "entities": [
    {"type": "PERSON", "name": "女性", "confidence": 0.95},
    {"type": "OBJECT", "name": "帽子", "confidence": 0.9}
  ]
}

信頼度が高いもの（0.7以上）だけを含めてください。`,
            },
            {
              type: 'image_url',
              image_url: {
                url: dataUrl,
              },
            },
          ],
        },
      ],
      max_completion_tokens: AI_CONFIG.vision.maxCompletionTokens,
      // temperature: gpt-5-nano はデフォルト値のみサポート
      // response_format: gpt-5-nano では動作が不安定なため削除
    });

    // デバッグ: レスポンス全体を詳細確認
    console.log(`[Vision Debug] Frame ${frameIndex} - Full Response:`, {
      hasChoices: !!response.choices,
      choicesLength: response.choices?.length || 0,
      hasMessage: !!response.choices?.[0]?.message,
      messageRole: response.choices?.[0]?.message?.role,
      hasContent: !!response.choices?.[0]?.message?.content,
      finishReason: response.choices?.[0]?.finish_reason,
      refusal: response.choices?.[0]?.message?.refusal,
    });
    
    const content = response.choices[0]?.message?.content;
    
    console.log(`[Vision Debug] Frame ${frameIndex} - Content:`, {
      hasContent: !!content,
      contentLength: content?.length || 0,
      contentPreview: content?.substring(0, 200) || 'NO CONTENT',
    });
    
    if (!content) {
      console.warn(`[Vision] No content returned for frame ${frameIndex}`);
      return [];
    }

    // JSONをパース（複数のフォーマットに対応）
    let result;
    try {
      // まずそのままパース
      result = JSON.parse(content);
    } catch (e) {
      // JSON形式でない場合は、JSONブロックを抽出
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        console.warn(`[Vision] Could not parse JSON from frame ${frameIndex}`);
        return [];
      }
    }
    
    const entities = result.entities || [];

    // VisualEntityに変換（信頼度フィルタリングのみ）
    const visualEntities: VisualEntity[] = entities
      .filter((entity: any) => {
        // 信頼度が低すぎるものだけを除外
        if ((entity.confidence || 0) < 0.7) {
          console.log(`[Vision] Filtered out: "${entity.name}" (low confidence: ${entity.confidence})`);
          return false;
        }
        return true;
      })
      .map((entity: any) => ({
        type: normalizeEntityType(entity.type),
        name: entity.name,
        confidence: entity.confidence || 0.5,
        source: 'visual' as const,
        frameIndex,
        timestamps: [timestamp],
      }));

    console.log(`[Vision] Found ${visualEntities.length} entities in frame ${frameIndex}`);
    return visualEntities;
  } catch (error) {
    console.error(`[Vision] Error analyzing frame ${frameIndex}:`, error);
    return [];
  }
}

/**
 * 複数フレームを分析（直列または並列）
 */
export async function analyzeFrames(
  framePaths: Array<{ path: string; index: number; timestamp: number }>,
  sequential: boolean = true
): Promise<VisualEntity[]> {
  console.log(`[Vision] Analyzing ${framePaths.length} frames (${sequential ? '直列処理' : '並列処理'})...`);

  let results: VisualEntity[][];

  if (sequential) {
    // 直列処理: 1つずつ順番に実行（安定）
    results = [];
    for (const frame of framePaths) {
      const entities = await analyzeFrame(frame.path, frame.index, frame.timestamp);
      results.push(entities);
      
      // レート制限を避けるため、少し待つ
      if (entities.length > 0) {
        await new Promise(resolve => setTimeout(resolve, 500)); // 0.5秒待機
      }
    }
  } else {
    // 並列処理: 全て同時に実行（速いが不安定）
    results = await Promise.all(
      framePaths.map((frame) => analyzeFrame(frame.path, frame.index, frame.timestamp))
    );
  }

  // 全フレームの結果を統合
  const allEntities = results.flat();

  // 重複するエンティティをマージ
  const mergedEntities = mergeVisualEntities(allEntities);

  console.log(`[Vision] Total unique entities: ${mergedEntities.length}`);
  return mergedEntities;
}

/**
 * 重複エンティティを統合
 */
function mergeVisualEntities(entities: VisualEntity[]): VisualEntity[] {
  const entityMap = new Map<string, VisualEntity>();

  for (const entity of entities) {
    const key = `${entity.type}-${entity.name.toLowerCase()}`;
    
    if (entityMap.has(key)) {
      const existing = entityMap.get(key)!;
      // タイムスタンプを追加
      if (entity.timestamps) {
        existing.timestamps = [...(existing.timestamps || []), ...entity.timestamps];
      }
      // 信頼度を平均化
      existing.confidence = (existing.confidence + entity.confidence) / 2;
    } else {
      entityMap.set(key, { ...entity });
    }
  }

  return Array.from(entityMap.values());
}

/**
 * エンティティタイプを正規化
 */
function normalizeEntityType(type: string): VisualEntity['type'] {
  const typeMap: Record<string, VisualEntity['type']> = {
    PERSON: 'PERSON',
    OBJECT: 'OBJECT',
    TEXT: 'TEXT',
    BRAND: 'BRAND',
    LOGO: 'BRAND',
    PRODUCT: 'PRODUCT',
    LOCATION: 'LOCATION',
    PLACE: 'LOCATION',
  };

  return typeMap[type.toUpperCase()] || 'OTHER';
}


