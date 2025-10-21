import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import fs from 'fs';
import { promisify } from 'util';

const mkdir = promisify(fs.mkdir);
const exists = promisify(fs.exists);

/**
 * FFmpeg ユーティリティ
 * 
 * 動画からフレームと音声を抽出
 */

export interface VideoMetadata {
  duration: number;
  format: string;
  size: number;
  width: number;
  height: number;
  fps: number;
}

/**
 * 動画のメタデータを取得
 */
export async function getVideoMetadata(videoPath: string): Promise<VideoMetadata> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(videoPath, (err, metadata) => {
      if (err) {
        if (err.message && err.message.includes('ffprobe')) {
          reject(new Error(
            'FFmpegがインストールされていません。\n' +
            'Windowsの場合:\n' +
            '1. Chocolateyがある場合: choco install ffmpeg\n' +
            '2. 手動インストール: https://www.gyan.dev/ffmpeg/builds/ からダウンロード\n' +
            '   - ffmpeg-release-essentials.zip をダウンロード\n' +
            '   - 解凍して C:\\ffmpeg に配置\n' +
            '   - 環境変数PATHに C:\\ffmpeg\\bin を追加\n' +
            '3. PowerShellを再起動してください'
          ));
        } else {
          reject(err);
        }
        return;
      }

      const videoStream = metadata.streams.find((s) => s.codec_type === 'video');
      const formatData = metadata.format;

      if (!videoStream || !formatData) {
        reject(new Error('動画ストリームが見つかりません'));
        return;
      }

      resolve({
        duration: formatData.duration || 0,
        format: formatData.format_name || 'unknown',
        size: formatData.size || 0,
        width: videoStream.width || 0,
        height: videoStream.height || 0,
        fps: eval(videoStream.r_frame_rate || '0') || 0,
      });
    });
  });
}

/**
 * 動画からフレームを抽出
 */
export async function extractFrames(
  videoPath: string,
  outputDir: string,
  options: {
    fps?: number;
    maxFrames?: number;
    quality?: number;
  } = {}
): Promise<string[]> {
  const { fps = 1 / 3, maxFrames = 30, quality = 90 } = options;

  // 出力ディレクトリを作成
  if (!(await exists(outputDir))) {
    await mkdir(outputDir, { recursive: true });
  }

  console.log(`[FFmpeg] Extracting frames from: ${videoPath}`);
  console.log(`[FFmpeg] FPS: ${fps}, Max frames: ${maxFrames}, Quality: ${quality}`);

  return new Promise((resolve, reject) => {
    const outputPattern = path.join(outputDir, 'frame_%04d.jpg');
    const framePaths: string[] = [];

    ffmpeg(videoPath)
      .outputOptions([
        `-vf fps=${fps}`,
        `-frames:v ${maxFrames}`,
        `-q:v ${Math.floor((100 - quality) / 10)}`, // 品質を0-10のスケールに変換
      ])
      .output(outputPattern)
      .on('end', () => {
        // 生成されたフレームのパスを取得
        const files = fs.readdirSync(outputDir);
        const frameFiles = files
          .filter((f) => f.startsWith('frame_') && f.endsWith('.jpg'))
          .sort();

        frameFiles.forEach((file) => {
          framePaths.push(path.join(outputDir, file));
        });

        console.log(`[FFmpeg] Extracted ${framePaths.length} frames`);
        resolve(framePaths);
      })
      .on('error', (err) => {
        console.error('[FFmpeg] Frame extraction error:', err);
        reject(err);
      })
      .run();
  });
}

/**
 * 動画から音声を抽出
 */
export async function extractAudio(
  videoPath: string,
  outputPath: string,
  options: {
    format?: 'wav' | 'mp3';
    sampleRate?: number;
    channels?: number;
  } = {}
): Promise<string> {
  const { format = 'wav', sampleRate = 16000, channels = 1 } = options;

  console.log(`[FFmpeg] Extracting audio from: ${videoPath}`);
  console.log(`[FFmpeg] Format: ${format}, Sample rate: ${sampleRate}, Channels: ${channels}`);

  // 出力ディレクトリを作成
  const outputDir = path.dirname(outputPath);
  if (!(await exists(outputDir))) {
    await mkdir(outputDir, { recursive: true });
  }

  return new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .outputOptions([
        `-vn`, // 映像を無効化
        `-acodec pcm_s16le`, // WAV用のコーデック
        `-ar ${sampleRate}`, // サンプルレート
        `-ac ${channels}`, // チャンネル数
      ])
      .output(outputPath)
      .on('end', () => {
        console.log(`[FFmpeg] Audio extracted: ${outputPath}`);
        resolve(outputPath);
      })
      .on('error', (err) => {
        console.error('[FFmpeg] Audio extraction error:', err);
        reject(err);
      })
      .run();
  });
}

/**
 * FFmpegの動作確認
 */
export async function checkFFmpeg(): Promise<boolean> {
  return new Promise((resolve) => {
    ffmpeg.getAvailableFormats((err) => {
      if (err) {
        console.error('[FFmpeg] Not available:', err);
        console.error('[FFmpeg] Please install FFmpeg:');
        console.error('  Windows: choco install ffmpeg');
        console.error('  macOS: brew install ffmpeg');
        console.error('  Linux: sudo apt install ffmpeg');
        resolve(false);
      } else {
        console.log('[FFmpeg] Available');
        resolve(true);
      }
    });
  });
}

/**
 * FFmpegが利用可能か確認し、エラーをスロー
 */
export async function ensureFFmpeg(): Promise<void> {
  const isAvailable = await checkFFmpeg();
  if (!isAvailable) {
    throw new Error(
      'FFmpegがインストールされていません。\n' +
      'インストール方法:\n' +
      '- Windows: choco install ffmpeg または https://ffmpeg.org/download.html からダウンロード\n' +
      '- macOS: brew install ffmpeg\n' +
      '- Linux: sudo apt install ffmpeg'
    );
  }
}


