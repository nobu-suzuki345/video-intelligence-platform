import type {
  VideoAnalysisResult,
  VideoMetadata,
  AnalysisProgress,
} from '@/types';
import {
  initializeStorage,
  saveVideoFile,
  saveMetadata,
  saveAnalysisResult,
} from '@/lib/storage/file-storage';
import {
  getVideoMetadata,
  extractFrames,
  extractAudio,
} from './ffmpeg-utils';
import { transcribeAudio } from '@/lib/ai/transcribe';
import { analyzeFrames } from '@/lib/ai/vision';
import { extractEntitiesFromTranscription } from '@/lib/ai/entity-extraction';
import { evaluateVideo } from '@/lib/ai/evaluation';
import { generateSnsOptimization } from '@/lib/ai/sns-optimization';
import { generateVideoEmbedding } from '@/lib/ai/embeddings';
import { VIDEO_PROCESSING_CONFIG } from '@/lib/ai/config';
import path from 'path';

/**
 * 動画分析オーケストレーター
 * 
 * 全ての処理を統合して実行
 */

export class VideoAnalyzer {
  private videoId: string;
  private progressCallback?: (progress: AnalysisProgress) => void;

  constructor(videoId: string, progressCallback?: (progress: AnalysisProgress) => void) {
    this.videoId = videoId;
    this.progressCallback = progressCallback;
  }

  /**
   * 進捗を報告
   */
  private reportProgress(progress: AnalysisProgress) {
    console.log(`[Analyzer] ${progress.stage}: ${progress.message} (${progress.progress}%)`);
    if (this.progressCallback) {
      this.progressCallback(progress);
    }
  }

  /**
   * 動画を分析
   */
  async analyze(videoBuffer: Buffer, originalName: string): Promise<VideoAnalysisResult> {
    const startTime = Date.now();

    try {
      // 1. アップロード
      this.reportProgress({
        stage: 'uploading',
        progress: 5,
        message: '動画をアップロード中...',
      });

      const videoPath = await saveVideoFile(videoBuffer, this.videoId, originalName);
      const storage = await initializeStorage(this.videoId);

      // 2. メタデータ取得
      this.reportProgress({
        stage: 'extracting',
        progress: 10,
        message: 'メタデータを取得中...',
      });

      const ffmpegMetadata = await getVideoMetadata(videoPath);
      
      // 動画の長さチェック（1分以内）
      if (ffmpegMetadata.duration > 60) {
        throw new Error(`動画が長すぎます（最大1分）。この動画は${Math.floor(ffmpegMetadata.duration)}秒です。`);
      }
      
      const metadata: VideoMetadata = {
        id: this.videoId,
        filename: originalName,
        duration: ffmpegMetadata.duration,
        size: videoBuffer.length,
        format: path.extname(originalName).substring(1),
        uploadedAt: new Date().toISOString(),
      };

      await saveMetadata(this.videoId, metadata);

      // 3. フレーム抽出
      this.reportProgress({
        stage: 'extracting',
        progress: 20,
        message: 'フレームを抽出中...',
      });

      const framePaths = await extractFrames(
        videoPath,
        storage.framesDir,
        VIDEO_PROCESSING_CONFIG.frameExtraction
      );

      // 4. 音声抽出
      this.reportProgress({
        stage: 'extracting',
        progress: 30,
        message: '音声を抽出中...',
      });

      let transcription: any;
      
      try {
        await extractAudio(
          videoPath,
          storage.audioPath,
          VIDEO_PROCESSING_CONFIG.audioExtraction
        );

        // 5. 音声書き起こし
        this.reportProgress({
          stage: 'transcribing',
          progress: 40,
          message: '音声を書き起こし中...',
        });

        transcription = await transcribeAudio(storage.audioPath);
      } catch (audioError) {
        console.warn('[Analyzer] Audio extraction/transcription failed, continuing without audio:', audioError);
        
        // 音声処理が失敗した場合はデフォルト値を使用
        transcription = {
          fullText: '（音声なし、または音声抽出に失敗しました）',
          segments: [],
          language: 'ja',
          duration: 0,
        };
      }

      // 6. 視覚エンティティ抽出
      this.reportProgress({
        stage: 'analyzing_frames',
        progress: 55,
        message: 'フレームを分析中...',
      });

      const frameData = framePaths.map((framePath, index) => {
        const timestamp = (index * 10); // 10秒ごと
        return { path: framePath, index, timestamp };
      });

      const sequential = VIDEO_PROCESSING_CONFIG.frameExtraction.sequential || true;
      const visualEntities = await analyzeFrames(frameData, sequential);

      // 7. 音声エンティティ抽出（スキップ - GPT-5 nanoで動作しないため）
      // const audioEntities = await extractEntitiesFromTranscription(transcription);
      const audioEntities: any[] = [];

      // 8. 総合評価（エラー時はスキップ）
      this.reportProgress({
        stage: 'evaluating',
        progress: 85,
        message: '動画を評価中...',
      });

      let evaluation;
      try {
        evaluation = await evaluateVideo({
          transcription,
          visualEntities,
          audioEntities,
          duration: metadata.duration,
        });
      } catch (evalError) {
        console.warn('[Analyzer] Evaluation failed, skipping:', evalError);
        evaluation = null;
      }

      // 8.5. SNS最適化アドバイス生成（エラー時はスキップ）
      this.reportProgress({
        stage: 'evaluating',
        progress: 88,
        message: 'SNS最適化を分析中...',
      });

      let snsOptimization;
      try {
        snsOptimization = await generateSnsOptimization({
          transcription,
          visualEntities,
          audioEntities,
          duration: metadata.duration,
        });
      } catch (snsError) {
        console.warn('[Analyzer] SNS optimization failed, skipping:', snsError);
        snsOptimization = null;
      }

      // 9. ベクトル化
      this.reportProgress({
        stage: 'evaluating',
        progress: 90,
        message: '動画をベクトル化中...',
      });

      // 一時的な結果オブジェクトを作成（embeddingなし）
      const tempResult: VideoAnalysisResult = {
        metadata,
        transcription,
        visualEntities,
        audioEntities,
        qualityScore: evaluation?.qualityScore || {
          overall: 0,
          technical: 0,
          visual: 0,
          audio: 0,
          content: 0,
        },
        improvements: evaluation?.improvements || [],
        processingTime: 0,
      };

      const embedding = await generateVideoEmbedding(tempResult);

      // 10. 結果をまとめる
      this.reportProgress({
        stage: 'complete',
        progress: 95,
        message: '結果を保存中...',
      });

      const processingTime = (Date.now() - startTime) / 1000;

      const result: VideoAnalysisResult = {
        metadata,
        transcription,
        visualEntities,
        audioEntities,
        qualityScore: evaluation?.qualityScore || {
          overall: 0,
          technical: 0,
          visual: 0,
          audio: 0,
          content: 0,
        },
        improvements: evaluation?.improvements || [],
        snsOptimization: snsOptimization || undefined,
        embedding,
        processingTime,
      };

      // 結果を保存
      await saveAnalysisResult(this.videoId, result);

      this.reportProgress({
        stage: 'complete',
        progress: 100,
        message: '分析完了！',
      });

      return result;
    } catch (error) {
      console.error('[Analyzer] Error:', error);
      
      this.reportProgress({
        stage: 'error',
        progress: 0,
        message: '分析中にエラーが発生しました',
        error: error instanceof Error ? error.message : '不明なエラー',
      });

      throw error;
    }
  }
}

