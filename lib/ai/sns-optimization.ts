import { openai } from './openai';
import { AI_CONFIG } from './config';
import type { Transcription, VisualEntity, AudioEntity } from '@/types';

/**
 * GPT-5 nano を使用したSNS最適化アドバイス生成
 * 
 * LinkedIn, X/Twitter, YouTube, TikTok, Instagram向けの最適化提案
 */

export interface PlatformScore {
  platform: string;
  score: number;
  reasons: string[];
  isRecommended: boolean;
}

export interface TweetSuggestion {
  type: 'empathy' | 'question' | 'story';
  text: string;
  hashtags: string[];
}

export interface SnsOptimization {
  platformScores: PlatformScore[];
  twitter: {
    score: number;
    viralPotential: number;
    tweetSuggestions: TweetSuggestion[];
    bestPostingTimes: string[];
    engagementPrediction: {
      impressions: string;
      likes: string;
      retweets: string;
      replies: string;
    };
  };
  linkedin: {
    score: number;
    captionSuggestion: string;
    hashtags: string[];
  };
  youtube: {
    score: number;
    titleSuggestion: string;
    descriptionSuggestion: string;
  };
  tiktok: {
    score: number;
    captionSuggestion: string;
    trendingHashtags: string[];
  };
  instagram: {
    score: number;
    captionSuggestion: string;
    hashtags: string[];
  };
}

interface OptimizationInput {
  transcription: Transcription;
  visualEntities: VisualEntity[];
  audioEntities: AudioEntity[];
  duration: number;
}

export async function generateSnsOptimization(
  input: OptimizationInput
): Promise<SnsOptimization> {
  try {
    console.log('[SnsOptimization] Generating SNS optimization advice...');

    const prompt = buildOptimizationPrompt(input);

    const response = await openai.chat.completions.create({
      model: AI_CONFIG.evaluation.model,
      messages: [
        {
          role: 'user',
          content: `動画長さ: ${Math.floor(input.duration)}秒
音声内容: ${input.transcription.fullText.substring(0, 100)}

各SNSの適合スコア(0-100)を評価してください。

評価基準:
- X/Twitter: 短尺動画適合、感情訴求、バズり可能性
- LinkedIn: ビジネス価値、プロフェッショナル度
- YouTube Shorts: エンタメ性
- TikTok: トレンド性、若年層向け
- Instagram Reels: ビジュアル美

JSONのみ返す（説明不要）:
{"twitter_score":75,"linkedin_score":40,"youtube_score":80,"tiktok_score":85,"instagram_score":82}`,
        },
      ],
      max_completion_tokens: AI_CONFIG.evaluation.maxCompletionTokens,
      // response_format: gpt-5-nano では動作が不安定なため削除
    });

    const content = response.choices[0]?.message?.content;

    // デバッグ: レスポンスを確認
    console.log('[SnsOptimization Debug] Response:', {
      hasContent: !!content,
      contentLength: content?.length || 0,
      contentPreview: content?.substring(0, 300) || 'NO CONTENT',
    });

    if (!content) {
      console.warn('[SnsOptimization] Empty response');
      throw new Error('SNS最適化の生成に失敗しました（空のレスポンス）');
    }

    // スコアを抽出（モックデータなし）
    let twitterScore: number | null = null;
    let linkedinScore: number | null = null;
    let youtubeScore: number | null = null;
    let tiktokScore: number | null = null;
    let instagramScore: number | null = null;

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('レスポンスにJSONが含まれていません');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    twitterScore = parsed.twitter_score || parsed.twitter?.score;
    linkedinScore = parsed.linkedin_score || parsed.linkedin?.score;
    youtubeScore = parsed.youtube_score || parsed.youtube?.score;
    tiktokScore = parsed.tiktok_score || parsed.tiktok?.score;
    instagramScore = parsed.instagram_score || parsed.instagram?.score;

    // スコアが取得できなかった場合はエラー
    if (twitterScore === null || linkedinScore === null || youtubeScore === null || 
        tiktokScore === null || instagramScore === null) {
      throw new Error(`スコアの取得に失敗しました: ${JSON.stringify({twitterScore, linkedinScore, youtubeScore, tiktokScore, instagramScore})}`);
    }

    console.log('[SnsOptimization] Successfully extracted scores from AI response');

    // AIから取得したスコアのみを使用
    const optimization: SnsOptimization = {
      platformScores: [
        {
          platform: 'X (Twitter)',
          score: twitterScore,
          reasons: [`短尺動画適合度`],
          isRecommended: twitterScore >= 85,
        },
        {
          platform: 'YouTube Shorts',
          score: youtubeScore,
          reasons: [`Shorts適合度`],
          isRecommended: youtubeScore >= 85,
        },
        {
          platform: 'TikTok',
          score: tiktokScore,
          reasons: [`トレンド適合度`],
          isRecommended: tiktokScore >= 85,
        },
        {
          platform: 'Instagram Reels',
          score: instagramScore,
          reasons: [`Reels適合度`],
          isRecommended: instagramScore >= 85,
        },
        {
          platform: 'LinkedIn',
          score: linkedinScore,
          reasons: [`ビジネス適合度`],
          isRecommended: linkedinScore >= 85,
        },
      ],
      twitter: {
        score: twitterScore,
        viralPotential: Math.min(twitterScore + 10, 100),
        tweetSuggestions: [],
        bestPostingTimes: ['平日 20:00-22:00', '平日 7:00-8:00', '週末 14:00-16:00'],
        engagementPrediction: {
          impressions: calculateEngagement(twitterScore, 'impressions'),
          likes: calculateEngagement(twitterScore, 'likes'),
          retweets: calculateEngagement(twitterScore, 'retweets'),
          replies: calculateEngagement(twitterScore, 'replies'),
        },
      },
      linkedin: {
        score: linkedinScore,
        captionSuggestion: '',
        hashtags: [],
      },
      youtube: {
        score: youtubeScore,
        titleSuggestion: '',
        descriptionSuggestion: '',
      },
      tiktok: {
        score: tiktokScore,
        captionSuggestion: '',
        trendingHashtags: [],
      },
      instagram: {
        score: instagramScore,
        captionSuggestion: '',
        hashtags: [],
      },
    };
    
    console.log('[SnsOptimization] Final scores (AI generated):', { twitterScore, linkedinScore, youtubeScore, tiktokScore, instagramScore });
    return optimization;
  } catch (error) {
    console.error('[SnsOptimization] Error:', error);
    // エラー時はモックデータではなくnullを返す
    throw error;
  }
}

/**
 * 最適化プロンプトを構築
 */
function buildOptimizationPrompt(input: OptimizationInput): string {
  const { transcription, visualEntities, audioEntities, duration } = input;

  return `
動画情報:
- 長さ: ${Math.floor(duration)}秒
- 音声内容: ${transcription.fullText}
- 視覚要素 (${visualEntities.length}個): ${visualEntities.map(e => e.name).join(', ')}
- 登場エンティティ (${audioEntities.length}個): ${audioEntities.map(e => e.name).join(', ')}

この動画を各SNSプラットフォーム（LinkedIn, X/Twitter, YouTube Shorts, TikTok, Instagram Reels）で投稿する場合の最適化アドバイスを提供してください。

特にX/Twitterでのバズり可能性を詳しく分析してください。
`.trim();
}

/**
 * ハッシュタグを抽出
 */
function extractHashtags(text: string): string[] {
  if (!text) return ['#動画'];
  
  const hashtagMatches = text.match(/#[^\s#]+/g);
  if (hashtagMatches && hashtagMatches.length > 0) {
    return hashtagMatches.slice(0, 5); // 最大5個
  }
  return ['#動画'];
}

/**
 * エンゲージメント予測を計算
 */
function calculateEngagement(score: number, type: 'impressions' | 'likes' | 'retweets' | 'replies'): string {
  const multiplier = score / 100;
  
  switch (type) {
    case 'impressions':
      const min = Math.floor(1000 * multiplier);
      const max = Math.floor(3000 * multiplier);
      return `${min.toLocaleString()}-${max.toLocaleString()}`;
    case 'likes':
      const likesMin = Math.floor(40 * multiplier);
      const likesMax = Math.floor(150 * multiplier);
      return `${likesMin}-${likesMax}`;
    case 'retweets':
      const rtMin = Math.floor(10 * multiplier);
      const rtMax = Math.floor(40 * multiplier);
      return `${rtMin}-${rtMax}`;
    case 'replies':
      const replyMin = Math.floor(3 * multiplier);
      const replyMax = Math.floor(15 * multiplier);
      return `${replyMin}-${replyMax}`;
    default:
      return '0';
  }
}

/**
 * 【削除予定】デフォルトの最適化データ - 現在は使用していません
 */
function getDefaultOptimization_DEPRECATED(input: OptimizationInput): SnsOptimization {
  const { duration, visualEntities, transcription } = input;
  
  // 動画の長さに基づいた基本スコア
  const durationScore = duration <= 60 ? 90 : duration <= 120 ? 85 : 75;
  
  // エンティティ数に基づいたスコア調整
  const entityBonus = Math.min(visualEntities.length * 2, 10);

  return {
    platformScores: [
      {
        platform: 'X (Twitter)',
        score: Math.min(durationScore + entityBonus, 95),
        reasons: ['短尺動画', 'モバイル向き'],
        isRecommended: durationScore >= 85,
      },
      {
        platform: 'YouTube Shorts',
        score: Math.min(durationScore + entityBonus - 5, 90),
        reasons: ['縦型動画', '適切な長さ'],
        isRecommended: durationScore >= 80,
      },
      {
        platform: 'TikTok',
        score: Math.min(durationScore + entityBonus, 95),
        reasons: ['トレンド性'],
        isRecommended: durationScore >= 85,
      },
      {
        platform: 'Instagram Reels',
        score: Math.min(durationScore + entityBonus - 8, 85),
        reasons: ['ビジュアル重視'],
        isRecommended: durationScore >= 80,
      },
      {
        platform: 'LinkedIn',
        score: Math.max(50, durationScore - 25),
        reasons: ['ビジネス向けではない可能性'],
        isRecommended: false,
      },
    ],
    twitter: {
      score: Math.min(durationScore + entityBonus, 95),
      viralPotential: Math.min(durationScore + 5, 90),
      tweetSuggestions: [
        {
          type: 'empathy',
          text: `この${Math.floor(duration)}秒の動画、心に響きました。\n\nあなたはどう感じますか？`,
          hashtags: ['#動画', '#AI分析'],
        },
        {
          type: 'question',
          text: `${Math.floor(duration)}秒の動画を分析しました。\n\nAIの評価は？👇`,
          hashtags: ['#AI', '#動画分析'],
        },
        {
          type: 'story',
          text: `${Math.floor(duration)}秒の物語。`,
          hashtags: ['#動画', '#ストーリー'],
        },
      ],
      bestPostingTimes: [
        '平日 20:00-22:00',
        '平日 7:00-8:00',
        '週末 14:00-16:00',
      ],
      engagementPrediction: {
        impressions: '1,500-3,000',
        likes: '60-120（4-5%）',
        retweets: '15-30（1-2%）',
        replies: '5-10',
      },
    },
    linkedin: {
      score: Math.max(50, durationScore - 25),
      captionSuggestion: `${Math.floor(duration)}秒の動画から学んだこと。\n\n#自己啓発`,
      hashtags: ['#自己啓発', '#学び'],
    },
    youtube: {
      score: Math.min(durationScore + entityBonus - 5, 90),
      titleSuggestion: `【${Math.floor(duration)}秒】動画タイトル`,
      descriptionSuggestion: `${Math.floor(duration)}秒の動画です。\n\n#Shorts`,
    },
    tiktok: {
      score: Math.min(durationScore + entityBonus, 95),
      captionSuggestion: `${Math.floor(duration)}秒の動画 #fyp`,
      trendingHashtags: ['#fyp', '#動画'],
    },
    instagram: {
      score: Math.min(durationScore + entityBonus - 8, 85),
      captionSuggestion: `✨ ${Math.floor(duration)}秒`,
      hashtags: ['#動画', '#インスタ'],
    },
  };
}

