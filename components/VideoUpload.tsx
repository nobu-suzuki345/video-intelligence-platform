'use client';

import { useState, useCallback } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { AnalysisProgress, VideoAnalysisResult } from '@/types';

interface VideoUploadProps {
  onAnalysisComplete: (result: VideoAnalysisResult) => void;
}

export function VideoUpload({ onAnalysisComplete }: VideoUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState<AnalysisProgress | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // ファイルサイズチェック（50MB）
      const maxSize = 50 * 1024 * 1024;
      if (selectedFile.size > maxSize) {
        setError(`ファイルサイズが大きすぎます（最大50MB）`);
        setFile(null);
        return;
      }
      
      setFile(selectedFile);
      setError(null);
    }
  }, []);

  const handleUpload = async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setError(null);
    setProgress({ stage: 'uploading', progress: 0, message: 'アップロード準備中...' });

    try {
      // 1. ビデオIDを取得
      const uploadFormData = new FormData();
      uploadFormData.append('video', file);

      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData,
      });

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json();
        throw new Error(errorData.error || 'アップロードに失敗しました');
      }

      const { videoId } = await uploadResponse.json();

      // 2. 分析を実行
      setProgress({ stage: 'analyzing_frames', progress: 10, message: '分析を開始しています...' });

      const analyzeFormData = new FormData();
      analyzeFormData.append('video', file);
      analyzeFormData.append('videoId', videoId);

      const analyzeResponse = await fetch('/api/analyze', {
        method: 'POST',
        body: analyzeFormData,
      });

      if (!analyzeResponse.ok) {
        const errorData = await analyzeResponse.json();
        const errorMsg = errorData.isFFmpegError 
          ? `${errorData.error}\n\n${errorData.details}`
          : errorData.error || '分析に失敗しました';
        throw new Error(errorMsg);
      }

      const { result } = await analyzeResponse.json();

      setProgress({ stage: 'complete', progress: 100, message: '分析完了！' });
      onAnalysisComplete(result);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err instanceof Error ? err.message : '不明なエラーが発生しました');
      setProgress(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl">動画インテリジェンス・プラットフォーム</CardTitle>
        <CardDescription>
          動画をアップロードして、AI による自動分析を実行します
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <label htmlFor="video-upload" className="cursor-pointer">
            <span className="text-sm text-gray-600">
              クリックして動画を選択、またはドラッグ&ドロップ
            </span>
            <input
              id="video-upload"
              type="file"
              accept="video/mp4"
              onChange={handleFileChange}
              className="hidden"
              disabled={isAnalyzing}
            />
          </label>
          {file && (
            <div className="mt-4 text-sm text-gray-700">
              選択したファイル: <span className="font-medium">{file.name}</span>
              <br />
              サイズ: {(file.size / 1024 / 1024).toFixed(2)} MB
            </div>
          )}
        </div>

        {progress && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>{progress.message}</span>
              <span>{progress.progress}%</span>
            </div>
            <Progress value={progress.progress} />
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <Button
          onClick={handleUpload}
          disabled={!file || isAnalyzing}
          className="w-full"
          size="lg"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              分析中...
            </>
          ) : (
            <>
              <Upload className="mr-2 h-4 w-4" />
              分析を開始
            </>
          )}
        </Button>

        <p className="text-xs text-gray-500 text-center">
          対応形式: MP4（最大50MB、1分まで）
        </p>
      </CardContent>
    </Card>
  );
}


