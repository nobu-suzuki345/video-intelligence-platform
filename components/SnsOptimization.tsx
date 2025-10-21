'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { SnsOptimization } from '@/types';
import { TrendingUp } from 'lucide-react';

interface SnsOptimizationProps {
  optimization: SnsOptimization;
}

export function SnsOptimizationComponent({ optimization }: SnsOptimizationProps) {
  const { platformScores } = optimization;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          各SNS投稿 適合度スコア
        </CardTitle>
        <CardDescription>AI が動画内容を分析して各SNSの適合度を評価（スコアのみ）</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {platformScores.map((platform) => {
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
              <div
                key={platform.platform}
                className={`border rounded-lg p-6 text-center ${
                  platform.isRecommended ? 'border-green-500 bg-green-50' : 'border-gray-200'
                }`}
              >
                <div className="text-sm font-medium mb-3">{platform.platform}</div>
                <div
                  className={`text-6xl font-bold mb-3 ${
                    platform.score >= 85 ? 'text-green-600' : platform.score >= 70 ? 'text-blue-600' : 'text-gray-600'
                  }`}
                >
                  {platform.score}
                </div>
                <span className={`text-xs px-3 py-1 rounded ${badge.className}`}>
                  {badge.label}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
