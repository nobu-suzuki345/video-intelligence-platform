import { NextRequest, NextResponse } from 'next/server';
import { generateVideoId } from '@/lib/storage/file-storage';
import { VIDEO_PROCESSING_CONFIG } from '@/lib/ai/config';

/**
 * 動画アップロードAPI
 * 
 * POST /api/upload
 */

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('video') as File;

    if (!file) {
      return NextResponse.json(
        { error: '動画ファイルが見つかりません' },
        { status: 400 }
      );
    }

    // ファイルサイズチェック（50MB）
    if (file.size > VIDEO_PROCESSING_CONFIG.upload.maxSize) {
      return NextResponse.json(
        { error: `ファイルサイズが大きすぎます（最大50MB）` },
        { status: 400 }
      );
    }

    // ファイル形式チェック（MP4のみ）
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'mp4') {
      return NextResponse.json(
        { error: 'MP4形式の動画のみ対応しています' },
        { status: 400 }
      );
    }

    // ビデオIDを生成
    const videoId = generateVideoId();

    return NextResponse.json({
      success: true,
      videoId,
      filename: file.name,
      size: file.size,
    });
  } catch (error) {
    console.error('[Upload API] Error:', error);
    return NextResponse.json(
      { error: 'アップロード中にエラーが発生しました' },
      { status: 500 }
    );
  }
}


