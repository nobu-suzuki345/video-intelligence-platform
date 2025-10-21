'use client';

import { useState } from 'react';
import { VideoUpload } from '@/components/VideoUpload';
import { AnalysisResult } from '@/components/AnalysisResult';
import type { VideoAnalysisResult } from '@/types';
import { Sparkles } from 'lucide-react';

export default function Home() {
  const [analysisResult, setAnalysisResult] = useState<VideoAnalysisResult | null>(null);

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-8">
        {/* ヘッダー */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkles className="h-10 w-10 text-primary" />
            <h1 className="text-4xl font-bold text-gray-900">
              動画インテリジェンス・プラットフォーム
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            次世代 AI（GPT-4o mini Transcribe + GPT-5 nano）を活用した
            <br />
            動画分析・エンティティ抽出・SNS最適化システム
          </p>
        </div>

        {/* コンテンツ */}
        {!analysisResult ? (
          <VideoUpload onAnalysisComplete={setAnalysisResult} />
        ) : (
          <div className="space-y-6">
            <div className="flex justify-center">
              <button
                onClick={() => setAnalysisResult(null)}
                className="text-sm text-primary hover:underline"
              >
                ← 新しい動画を分析
              </button>
            </div>
            <AnalysisResult result={analysisResult} />
          </div>
        )}

        {/* フッター */}
        <footer className="mt-16 text-center text-sm text-gray-500">
          <div className="space-y-2">
            <p>
              Powered by{' '}
              <span className="font-medium">GPT-4o mini Transcribe</span> &{' '}
              <span className="font-medium">GPT-5 nano</span>
            </p>
            <p>Next.js 15 • TypeScript • OpenAI API</p>
          </div>
        </footer>
      </div>
    </main>
  );
}


