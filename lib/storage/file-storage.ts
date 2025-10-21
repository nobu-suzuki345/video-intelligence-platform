import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import crypto from 'crypto';
import type { VideoAnalysisResult } from '@/types';

const mkdir = promisify(fs.mkdir);
const writeFile = promisify(fs.writeFile);
const readFile = promisify(fs.readFile);
const exists = promisify(fs.exists);
const rm = promisify(fs.rm);

/**
 * ファイルベースストレージ管理
 * 
 * データベース不要のシンプルなファイルストレージ
 */

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

export interface StorageStructure {
  videoId: string;
  basePath: string;
  videoPa: string;
  audioPath: string;
  framesDir: string;
  metadataPath: string;
  analysisPath: string;
}

/**
 * ビデオIDを生成
 */
export function generateVideoId(): string {
  return `video_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
}

/**
 * ストレージ構造を初期化
 */
export async function initializeStorage(videoId: string): Promise<StorageStructure> {
  const basePath = path.join(UPLOAD_DIR, videoId);
  
  // ディレクトリ構造を作成
  await mkdir(basePath, { recursive: true });
  await mkdir(path.join(basePath, 'frames'), { recursive: true });

  const structure: StorageStructure = {
    videoId,
    basePath,
    videoPa: path.join(basePath, 'video'),
    audioPath: path.join(basePath, 'audio.wav'),
    framesDir: path.join(basePath, 'frames'),
    metadataPath: path.join(basePath, 'metadata.json'),
    analysisPath: path.join(basePath, 'analysis.json'),
  };

  console.log(`[Storage] Initialized storage for video: ${videoId}`);
  return structure;
}

/**
 * 動画ファイルを保存
 */
export async function saveVideoFile(
  buffer: Buffer,
  videoId: string,
  originalName: string
): Promise<string> {
  const storage = await initializeStorage(videoId);
  const ext = path.extname(originalName);
  const videoPath = `${storage.videoPa}${ext}`;

  await writeFile(videoPath, buffer);
  console.log(`[Storage] Saved video file: ${videoPath}`);

  return videoPath;
}

/**
 * メタデータを保存
 */
export async function saveMetadata(videoId: string, metadata: any): Promise<void> {
  const storage = await initializeStorage(videoId);
  await writeFile(storage.metadataPath, JSON.stringify(metadata, null, 2));
  console.log(`[Storage] Saved metadata: ${storage.metadataPath}`);
}

/**
 * 分析結果を保存
 */
export async function saveAnalysisResult(
  videoId: string,
  result: VideoAnalysisResult
): Promise<void> {
  const storage = await initializeStorage(videoId);
  await writeFile(storage.analysisPath, JSON.stringify(result, null, 2));
  console.log(`[Storage] Saved analysis result: ${storage.analysisPath}`);
}

/**
 * 分析結果を読み込み
 */
export async function loadAnalysisResult(videoId: string): Promise<VideoAnalysisResult | null> {
  const storage = await initializeStorage(videoId);
  
  if (!(await exists(storage.analysisPath))) {
    return null;
  }

  const data = await readFile(storage.analysisPath, 'utf-8');
  return JSON.parse(data);
}

/**
 * ストレージをクリーンアップ
 */
export async function cleanupStorage(videoId: string): Promise<void> {
  const basePath = path.join(UPLOAD_DIR, videoId);
  
  if (await exists(basePath)) {
    await rm(basePath, { recursive: true, force: true });
    console.log(`[Storage] Cleaned up storage: ${videoId}`);
  }
}

/**
 * アップロードディレクトリを初期化
 */
export async function ensureUploadDir(): Promise<void> {
  if (!(await exists(UPLOAD_DIR))) {
    await mkdir(UPLOAD_DIR, { recursive: true });
    console.log(`[Storage] Created upload directory: ${UPLOAD_DIR}`);
  }
}


