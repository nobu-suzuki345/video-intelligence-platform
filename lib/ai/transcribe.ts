import { openai } from './openai';
import { AI_CONFIG } from './config';
import type { Transcription, TranscriptionSegment } from '@/types';
import fs from 'fs';

/**
 * GPT-4o mini Transcribe を使用した音声書き起こし
 * 
 * 高精度かつ低コストで音声をテキスト化します
 */

export async function transcribeAudio(audioPath: string): Promise<Transcription> {
  try {
    console.log(`[Transcribe] Starting transcription for: ${audioPath}`);

    // 音声ファイルを読み込む
    const audioFile = fs.createReadStream(audioPath);

    // GPT-4o mini Transcribe で書き起こし
    const response = await openai.audio.transcriptions.create({
      file: audioFile,
      model: AI_CONFIG.transcribe.model,
      language: AI_CONFIG.transcribe.language,
      response_format: 'json',
    });

    console.log(`[Transcribe] Completed.`);

    // gpt-4o-mini-transcribe は json フォーマットのみサポート（セグメント情報なし）
    // テキスト全体を1つのセグメントとして扱う
    const segments: TranscriptionSegment[] = [{
      text: response.text,
      start: 0,
      end: 0,
    }];

    return {
      fullText: response.text,
      segments,
      language: AI_CONFIG.transcribe.language,
      duration: 0,
    };
  } catch (error) {
    console.error('[Transcribe] Error:', error);
    throw new Error(`音声書き起こしに失敗しました: ${error}`);
  }
}

/**
 * タイムスタンプ付きテキストを生成
 */
export function formatTranscriptionWithTimestamps(transcription: Transcription): string {
  return transcription.segments
    .map((seg) => {
      const start = formatTimestamp(seg.start);
      const end = formatTimestamp(seg.end);
      return `[${start} - ${end}] ${seg.text}`;
    })
    .join('\n');
}

/**
 * 秒数を "MM:SS" 形式に変換
 */
function formatTimestamp(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}


