/**
 * AI モデル設定
 * 
 * 使用モデル:
 * - gpt-4o-mini-transcribe: 音声書き起こし（高精度・低コスト）
 * - gpt-5-nano: 画像分析・エンティティ抽出・評価
 */

export const AI_CONFIG = {
  // 音声書き起こし
  transcribe: {
    model: 'gpt-4o-mini-transcribe' as const,
    language: 'ja',
    temperature: 0.3,
  },

  // 画像分析（Vision）
  vision: {
    model: 'gpt-5-nano' as const,
    maxCompletionTokens: 4000, // 画像分析には大きめの値が必要
    // max_completion_tokensを増やすことでVision機能が安定
  },

  // エンティティ抽出
  entityExtraction: {
    model: 'gpt-5-nano' as const,
    maxCompletionTokens: 4000,
    // temperature: gpt-5-nano はデフォルト値（1）のみサポート
  },

  // 総合評価
  evaluation: {
    model: 'gpt-5-nano' as const,
    maxCompletionTokens: 4000,
    // temperature: gpt-5-nano はデフォルト値（1）のみサポート
  },
} as const;

export const VIDEO_PROCESSING_CONFIG = {
  // フレーム抽出設定
  frameExtraction: {
    fps: 1 / 10, // 10秒ごとに1フレーム
    maxFrames: 6, // 最大6フレーム（1分動画対応）
    quality: 90,
    format: 'jpeg' as const,
    sequential: true, // 直列処理（並列ではなく順次実行）
  },

  // 音声抽出設定
  audioExtraction: {
    format: 'wav' as const,
    sampleRate: 16000,
    channels: 1,
  },

  // アップロード制限
  upload: {
    maxSize: 50 * 1024 * 1024, // 50MB
    allowedFormats: ['mp4'], // MP4のみ対応
    maxDuration: 60, // 1分
  },
} as const;


