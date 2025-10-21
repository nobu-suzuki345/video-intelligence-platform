import { openai } from './openai';
import { AI_CONFIG } from './config';
import type { AudioEntity, Transcription } from '@/types';

/**
 * GPT-5 nano を使用したエンティティ抽出
 * 
 * 音声テキストから固有表現（人名、組織名、地名など）を抽出
 */

export async function extractEntitiesFromTranscription(
  transcription: Transcription
): Promise<AudioEntity[]> {
  try {
    console.log('[EntityExtraction] Extracting entities from transcription...');

    const response = await openai.chat.completions.create({
      model: AI_CONFIG.entityExtraction.model,
      messages: [
        {
          role: 'system',
          content: `あなたは固有表現抽出（NER）の専門家です。テキストから以下のエンティティを抽出し、JSON配列で返してください：

エンティティタイプ:
- PERSON: 人名
- ORGANIZATION: 組織名・企業名
- LOCATION: 地名
- PRODUCT: 製品名
- TECHNOLOGY: 技術名・プログラミング言語・フレームワーク
- BRAND: ブランド名

各エンティティの形式:
{
  "type": "エンティティタイプ",
  "name": "エンティティ名",
  "confidence": 0.0-1.0の信頼度スコア,
  "context": "エンティティが登場した文脈（短い引用）"
}

重要:
- 同じエンティティが複数回登場する場合は1つにまとめる
- 略称と正式名称は統一する（例: OpenAI と OpenAI社 → OpenAI）
- 信頼度が低いものは除外する（confidence < 0.5）`,
        },
        {
          role: 'user',
          content: `以下のテキストからエンティティを抽出してJSON形式で返してください：

${transcription.fullText}`,
        },
      ],
      max_completion_tokens: AI_CONFIG.entityExtraction.maxCompletionTokens,
      // temperature: gpt-5-nano はデフォルト値のみサポート
      // response_format: gpt-5-nano では動作が不安定なため削除
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      console.warn('[EntityExtraction] No content returned');
      return [];
    }

    // JSONをパース（複数のフォーマットに対応）
    let result;
    try {
      result = JSON.parse(content);
    } catch (e) {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        console.warn('[EntityExtraction] Could not parse JSON');
        return [];
      }
    }
    
    const entities = result.entities || [];

    // タイムスタンプを付与
    const audioEntities: AudioEntity[] = entities.map((entity: any) => {
      const timestamps = findEntityTimestamps(entity.name, transcription);
      
      return {
        type: normalizeEntityType(entity.type),
        name: entity.name,
        confidence: entity.confidence || 0.5,
        context: entity.context,
        source: 'audio' as const,
        timestamps,
      };
    });

    console.log(`[EntityExtraction] Found ${audioEntities.length} entities`);
    return audioEntities;
  } catch (error) {
    console.error('[EntityExtraction] Error:', error);
    return [];
  }
}

/**
 * エンティティが登場するタイムスタンプを検索
 */
function findEntityTimestamps(entityName: string, transcription: Transcription): number[] {
  const timestamps: number[] = [];
  const lowerEntityName = entityName.toLowerCase();

  for (const segment of transcription.segments) {
    if (segment.text.toLowerCase().includes(lowerEntityName)) {
      timestamps.push(segment.start);
    }
  }

  return timestamps;
}

/**
 * エンティティタイプを正規化
 */
function normalizeEntityType(type: string): AudioEntity['type'] {
  const typeMap: Record<string, AudioEntity['type']> = {
    PERSON: 'PERSON',
    ORGANIZATION: 'ORGANIZATION',
    ORG: 'ORGANIZATION',
    LOCATION: 'LOCATION',
    LOC: 'LOCATION',
    PRODUCT: 'PRODUCT',
    TECHNOLOGY: 'TECHNOLOGY',
    TECH: 'TECHNOLOGY',
    BRAND: 'BRAND',
  };

  return typeMap[type.toUpperCase()] || 'OTHER';
}


