'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { EmbeddingVisualization } from '@/components/EmbeddingVisualization';
import { SnsOptimizationComponent } from '@/components/SnsOptimization';
import type { VideoAnalysisResult } from '@/types';
import { 
  Video, 
  FileText, 
  Tag, 
  TrendingUp, 
  Share2,
  Clock,
  CheckCircle,
  XCircle,
  Activity
} from 'lucide-react';

interface AnalysisResultProps {
  result: VideoAnalysisResult;
}

export function AnalysisResult({ result }: AnalysisResultProps) {
  const { metadata, transcription, visualEntities, audioEntities, qualityScore, improvements, snsOptimization } = result;

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* ヘッダー */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="h-6 w-6" />
            {metadata.filename}
          </CardTitle>
          <CardDescription>
            {Math.floor(metadata.duration / 60)}分{Math.floor(metadata.duration % 60)}秒 • 
            {(metadata.size / 1024 / 1024).toFixed(2)} MB • 
            処理時間: {result.processingTime.toFixed(1)}秒
          </CardDescription>
        </CardHeader>
      </Card>

      {/* SNSプラットフォーム別スコア */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            SNS投稿 適合度スコア
          </CardTitle>
          <CardDescription>
            各SNSプラットフォームでの投稿に最適なスコアを分析
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {snsOptimization ? (
            <>
              <div className="text-center">
                <div className="text-5xl font-bold text-primary mb-2">
                  {Math.max(...snsOptimization.platformScores.map(p => p.score))}
                </div>
                <div className="text-sm text-muted-foreground">
                  最高スコア（{snsOptimization.platformScores.find(p => p.score === Math.max(...snsOptimization.platformScores.map(s => s.score)))?.platform}）
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {snsOptimization.platformScores.map((platform) => {
                  const getBadgeInfo = (score: number) => {
                    if (score >= 85) {
                      return { label: 'おすすめ', className: 'bg-green-100 text-green-800' };
                    } else if (score >= 70) {
                      return { label: '標準', className: 'bg-blue-100 text-blue-800' };
                    } else {
                      return { label: '参考', className: 'bg-gray-100 text-gray-600' };
                    }
                  };
                  
                  const badge = getBadgeInfo(platform.score);
                  
                  return (
                    <div key={platform.platform} className="space-y-2">
                      <div className="flex flex-col items-center text-center">
                        <span className="text-sm font-medium mb-1">{platform.platform}</span>
                        <span className={`text-2xl font-bold ${
                          platform.score >= 85 ? 'text-green-600' : 
                          platform.score >= 70 ? 'text-blue-600' : 
                          'text-gray-600'
                        }`}>
                          {platform.score}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded mt-1 ${badge.className}`}>
                          {badge.label}
                        </span>
                      </div>
                      <Progress value={platform.score} />
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="text-center py-4 text-muted-foreground">
              SNS最適化データを生成中...
            </div>
          )}
        </CardContent>
      </Card>

      {/* タブコンテンツ */}
      <Tabs defaultValue="entities" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="entities">
            <Tag className="h-4 w-4 mr-2" />
            エンティティ
          </TabsTrigger>
          <TabsTrigger value="transcription">
            <FileText className="h-4 w-4 mr-2" />
            書き起こし
          </TabsTrigger>
          <TabsTrigger value="embedding">
            <Activity className="h-4 w-4 mr-2" />
            ベクトル
          </TabsTrigger>
          <TabsTrigger value="details">
            <Clock className="h-4 w-4 mr-2" />
            詳細
          </TabsTrigger>
        </TabsList>

        {/* エンティティタブ */}
        <TabsContent value="entities" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>視覚エンティティ（{visualEntities.length}個）</CardTitle>
              <CardDescription>動画から検出されたオブジェクト、人物、テキストなど</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {visualEntities.map((entity, idx) => (
                  <div key={idx} className="border rounded-lg p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{entity.name}</span>
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {entity.type}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      信頼度: {(entity.confidence * 100).toFixed(0)}%
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

        </TabsContent>

        {/* ベクトル埋め込みタブ */}
        <TabsContent value="embedding">
          {result.embedding ? (
            <EmbeddingVisualization embedding={result.embedding} />
          ) : (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                ベクトル埋め込みデータがありません
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* 詳細タブ */}
        <TabsContent value="details">
          <Card>
            <CardHeader>
              <CardTitle>処理詳細</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">ビデオID:</span>
                  <span className="font-mono">{metadata.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">アップロード日時:</span>
                  <span>{new Date(metadata.uploadedAt).toLocaleString('ja-JP')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">形式:</span>
                  <span>{metadata.format.toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">処理時間:</span>
                  <span>{result.processingTime.toFixed(2)}秒</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">検出エンティティ:</span>
                  <span>{visualEntities.length + audioEntities.length}個</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 書き起こしタブ */}
        <TabsContent value="transcription">
          <Card>
            <CardHeader>
              <CardTitle>音声書き起こし</CardTitle>
              <CardDescription>
                言語: {transcription.language} • 長さ: {transcription.fullText.length}文字
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {transcription.fullText}
                </div>

                {transcription.segments.length > 0 && (
                  <div className="border-t pt-4 space-y-2">
                    <h4 className="font-medium text-sm mb-3">タイムスタンプ付きセグメント:</h4>
                    {transcription.segments.map((seg, idx) => (
                      <div key={idx} className="flex gap-3 text-sm">
                        <span className="text-muted-foreground min-w-[80px]">
                          {formatTime(seg.start)} - {formatTime(seg.end)}
                        </span>
                        <span>{seg.text}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

