import { NextRequest, NextResponse } from 'next/server';
import { VideoAnalyzer } from '@/lib/video/analyzer';

/**
 * 動画分析API
 * 
 * POST /api/analyze
 */

export const maxDuration = 300; // 5分のタイムアウト

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('video') as File;
    const videoId = formData.get('videoId') as string;

    if (!file) {
      return NextResponse.json(
        { error: '動画ファイルが見つかりません' },
        { status: 400 }
      );
    }

    if (!videoId) {
      return NextResponse.json(
        { error: 'ビデオIDが見つかりません' },
        { status: 400 }
      );
    }

    // ファイルをバッファに変換
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 分析を実行
    const analyzer = new VideoAnalyzer(videoId);
    const result = await analyzer.analyze(buffer, file.name);

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error('[Analyze API] Error:', error);
    
    const errorMessage = error instanceof Error ? error.message : '不明なエラー';
    const isFFmpegError = errorMessage.includes('FFmpeg') || errorMessage.includes('ffprobe');
    
    return NextResponse.json(
      { 
        error: isFFmpegError ? 'FFmpegがインストールされていません' : '分析中にエラーが発生しました',
        details: errorMessage,
        isFFmpegError,
      },
      { status: 500 }
    );
  }
}


