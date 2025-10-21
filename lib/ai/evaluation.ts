import { openai } from './openai';
import { AI_CONFIG } from './config';
import type {
  QualityScore,
  ImprovementSuggestion,
  Transcription,
  VisualEntity,
  AudioEntity,
} from '@/types';

/**
 * GPT-5 nano を使用した動画品質評価
 * 
 * 音声・映像・コンテンツを総合的に評価し、改善提案を生成
 */

interface EvaluationInput {
  transcription: Transcription;
  visualEntities: VisualEntity[];
  audioEntities: AudioEntity[];
  duration: number;
}

interface EvaluationResult {
  qualityScore: QualityScore;
  improvements: ImprovementSuggestion[];
}

export async function evaluateVideo(input: EvaluationInput): Promise<EvaluationResult> {
  try {
    console.log('[Evaluation] Starting video evaluation...');

    const prompt = buildEvaluationPrompt(input);

    const response = await openai.chat.completions.create({
      model: AI_CONFIG.evaluation.model,
      messages: [
        {
          role: 'system',
          content: `あなたは動画コンテンツの品質評価エキスパートです。
以下の観点から動画を評価し、スコアと改善提案を提供してください：

評価観点:
1. 技術品質（technical）: 音声品質、映像の安定性
2. 視覚的魅力（visual）: 構図、エンティティの多様性
3. 音声品質（audio）: 明瞭度、内容の充実度
4. コンテンツ（content）: 情報量、構成、分かりやすさ

スコア: 各項目を0-100で評価
改善提案: 具体的で実行可能なアドバイス

JSON形式で返してください:
{
  "qualityScore": {
    "overall": 0-100,
    "technical": 0-100,
    "visual": 0-100,
    "audio": 0-100,
    "content": 0-100
  },
  "improvements": [
    {
      "category": "technical | visual | audio | content",
      "severity": "low | medium | high",
      "description": "改善提案の内容",
      "timestamp": タイムスタンプ（秒、オプション）
    }
  ]
}`,
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_completion_tokens: AI_CONFIG.evaluation.maxCompletionTokens,
      // temperature: gpt-5-nano はデフォルト値のみサポート
      // response_format: gpt-5-nano では動作が不安定なため削除
    });

    const content = response.choices[0]?.message?.content;
    
    console.log('[Evaluation] Response received:', content ? 'Yes' : 'No');
    
    if (!content) {
      console.warn('[Evaluation] Empty response from AI, using default scores');
      // 空のレスポンスの場合はnullを返す（モックデータを使わない）
      console.warn('[Evaluation] Empty response, returning null');
      throw new Error('AI評価が空のレスポンスを返しました');
    }

    // JSONをパース（複数のフォーマットに対応）
    let result;
    try {
      result = JSON.parse(content);
    } catch (e) {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          result = JSON.parse(jsonMatch[0]);
        } catch (parseError) {
          console.warn('[Evaluation] JSON parse failed');
          throw new Error('評価結果のJSONパースに失敗しました');
        }
      } else {
        console.warn('[Evaluation] No JSON found');
        throw new Error('評価結果にJSONが見つかりませんでした');
      }
    }

    // スコアの検証と正規化
    const qualityScore: QualityScore = {
      overall: clampScore(result.qualityScore?.overall || 70),
      technical: clampScore(result.qualityScore?.technical || 70),
      visual: clampScore(result.qualityScore?.visual || 70),
      audio: clampScore(result.qualityScore?.audio || 70),
      content: clampScore(result.qualityScore?.content || 70),
    };

    // 改善提案の正規化
    const improvements: ImprovementSuggestion[] = (result.improvements || []).map(
      (imp: any) => ({
        category: imp.category || 'content',
        severity: imp.severity || 'medium',
        description: imp.description || '改善が推奨されます',
        timestamp: imp.timestamp,
      })
    );

    console.log(`[Evaluation] Overall score: ${qualityScore.overall}/100`);
    console.log(`[Evaluation] Improvements: ${improvements.length} suggestions`);

    return {
      qualityScore,
      improvements,
    };
  } catch (error) {
    console.error('[Evaluation] Error:', error);
    // エラー時はnullを返す（モックデータを使わない）
    throw error;
  }
}

/**
 * 評価用プロンプトを構築
 */
function buildEvaluationPrompt(input: EvaluationInput): string {
  const { transcription, visualEntities, audioEntities, duration } = input;

  return `
動画情報:
- 長さ: ${Math.floor(duration)}秒 (${Math.floor(duration / 60)}分${Math.floor(duration % 60)}秒)
- 書き起こしテキスト長: ${transcription.fullText.length}文字

音声書き起こし:
${transcription.fullText.substring(0, 1000)}${transcription.fullText.length > 1000 ? '...' : ''}

検出された視覚エンティティ (${visualEntities.length}個):
${visualEntities.slice(0, 10).map(e => `- ${e.type}: ${e.name} (信頼度: ${(e.confidence * 100).toFixed(0)}%)`).join('\n')}
${visualEntities.length > 10 ? `... 他 ${visualEntities.length - 10}個` : ''}

検出された音声エンティティ (${audioEntities.length}個):
${audioEntities.slice(0, 10).map(e => `- ${e.type}: ${e.name} (信頼度: ${(e.confidence * 100).toFixed(0)}%)`).join('\n')}
${audioEntities.length > 10 ? `... 他 ${audioEntities.length - 10}個` : ''}

上記の情報を基に、この動画を評価してください。
`.trim();
}

/**
 * スコアを0-100の範囲にクランプ
 */
function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}


