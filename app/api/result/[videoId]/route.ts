import { NextRequest, NextResponse } from 'next/server';
import { loadAnalysisResult } from '@/lib/storage/file-storage';

/**
 * 分析結果取得API
 * 
 * GET /api/result/[videoId]
 */

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ videoId: string }> }
) {
  try {
    const { videoId } = await params;

    const result = await loadAnalysisResult(videoId);

    if (!result) {
      return NextResponse.json(
        { error: '分析結果が見つかりません' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error('[Result API] Error:', error);
    return NextResponse.json(
      { error: '結果の取得中にエラーが発生しました' },
      { status: 500 }
    );
  }
}


