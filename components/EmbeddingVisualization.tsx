'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { VideoEmbedding } from '@/types';
import { Activity, Hash, Calendar, FileText } from 'lucide-react';

interface EmbeddingVisualizationProps {
  embedding: VideoEmbedding;
}

export function EmbeddingVisualization({ embedding }: EmbeddingVisualizationProps) {
  // ベクトルの統計情報を計算
  const stats = calculateVectorStats(embedding.vector);

  // ベクトルの一部を表示用にフォーマット
  const vectorPreview = embedding.vector.slice(0, 10).map((v) => v.toFixed(4)).join(', ');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          ベクトル埋め込み
        </CardTitle>
        <CardDescription>
          text-embedding-3-small による動画コンテンツのベクトル化
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 基本情報 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Hash className="h-4 w-4" />
              <span>モデル</span>
            </div>
            <div className="font-medium">{embedding.model}</div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Activity className="h-4 w-4" />
              <span>次元数</span>
            </div>
            <div className="font-medium">{embedding.dimensions.toLocaleString()}</div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>生成日時</span>
            </div>
            <div className="font-medium text-sm">
              {new Date(embedding.generatedAt).toLocaleString('ja-JP', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <FileText className="h-4 w-4" />
              <span>サイズ</span>
            </div>
            <div className="font-medium">
              {((embedding.vector.length * 4) / 1024).toFixed(1)} KB
            </div>
          </div>
        </div>

        {/* ベクトル統計 */}
        <div>
          <h4 className="font-medium mb-3 text-sm">ベクトル統計</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="border rounded-lg p-3">
              <div className="text-xs text-muted-foreground mb-1">最小値</div>
              <div className="font-mono text-sm">{stats.min.toFixed(4)}</div>
            </div>
            <div className="border rounded-lg p-3">
              <div className="text-xs text-muted-foreground mb-1">最大値</div>
              <div className="font-mono text-sm">{stats.max.toFixed(4)}</div>
            </div>
            <div className="border rounded-lg p-3">
              <div className="text-xs text-muted-foreground mb-1">平均値</div>
              <div className="font-mono text-sm">{stats.mean.toFixed(4)}</div>
            </div>
            <div className="border rounded-lg p-3">
              <div className="text-xs text-muted-foreground mb-1">標準偏差</div>
              <div className="font-mono text-sm">{stats.std.toFixed(4)}</div>
            </div>
          </div>
        </div>

        {/* ベクトルプレビュー */}
        <div>
          <h4 className="font-medium mb-2 text-sm">ベクトルプレビュー（最初の10次元）</h4>
          <div className="bg-muted rounded-lg p-3 overflow-x-auto">
            <code className="text-xs font-mono">[{vectorPreview}, ...]</code>
          </div>
        </div>

        {/* 要約テキスト */}
        <div>
          <h4 className="font-medium mb-2 text-sm">ベクトル化に使用したテキスト</h4>
          <div className="bg-muted rounded-lg p-3 max-h-40 overflow-y-auto">
            <pre className="text-xs whitespace-pre-wrap">{embedding.textSummary}</pre>
          </div>
        </div>

        {/* 使用例 */}
        <div className="border-t pt-4">
          <h4 className="font-medium mb-2 text-sm">💡 活用方法</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• 類似動画の検索（コサイン類似度）</li>
            <li>• 動画コンテンツのクラスタリング</li>
            <li>• セマンティック検索の実装</li>
            <li>• レコメンデーションシステムへの活用</li>
          </ul>
        </div>

        {/* ダウンロードボタン */}
        <button
          onClick={() => downloadEmbedding(embedding)}
          className="w-full py-2 px-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          ベクトルデータをダウンロード (JSON)
        </button>
      </CardContent>
    </Card>
  );
}

/**
 * ベクトル統計を計算
 */
function calculateVectorStats(vector: number[]): {
  min: number;
  max: number;
  mean: number;
  std: number;
} {
  const min = Math.min(...vector);
  const max = Math.max(...vector);
  const mean = vector.reduce((sum, val) => sum + val, 0) / vector.length;

  const variance =
    vector.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / vector.length;
  const std = Math.sqrt(variance);

  return { min, max, mean, std };
}

/**
 * ベクトルをJSON形式でダウンロード
 */
function downloadEmbedding(embedding: VideoEmbedding) {
  const dataStr = JSON.stringify(embedding, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `embedding_${new Date().getTime()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}


