#!/usr/bin/env node

/**
 * セットアップ確認スクリプト
 * 
 * 必要な依存関係とツールがインストールされているかチェックします
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔍 セットアップを確認しています...\n');

let hasError = false;

// 1. FFmpeg のチェック
console.log('1. FFmpeg をチェック中...');
try {
  execSync('ffmpeg -version', { stdio: 'ignore' });
  console.log('   ✅ FFmpeg がインストールされています\n');
} catch (error) {
  console.log('   ❌ FFmpeg が見つかりません');
  console.log('      インストール方法:');
  console.log('      - macOS: brew install ffmpeg');
  console.log('      - Windows: choco install ffmpeg');
  console.log('      - Linux: sudo apt install ffmpeg\n');
  hasError = true;
}

// 2. Node.js バージョンのチェック
console.log('2. Node.js バージョンをチェック中...');
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
if (majorVersion >= 18) {
  console.log(`   ✅ Node.js ${nodeVersion} (要件: v18 以上)\n`);
} else {
  console.log(`   ❌ Node.js ${nodeVersion} は古すぎます（要件: v18 以上）\n`);
  hasError = true;
}

// 3. .env ファイルのチェック
console.log('3. 環境変数ファイルをチェック中...');
const envPath = path.join(process.cwd(), '.env');
const envLocalPath = path.join(process.cwd(), '.env.local');

if (fs.existsSync(envPath) || fs.existsSync(envLocalPath)) {
  console.log('   ✅ 環境変数ファイルが存在します\n');
  
  // OpenAI API Key のチェック
  const envContent = fs.existsSync(envPath) 
    ? fs.readFileSync(envPath, 'utf-8') 
    : fs.readFileSync(envLocalPath, 'utf-8');
  
  if (envContent.includes('OPENAI_API_KEY=sk-')) {
    console.log('   ✅ OpenAI API Key が設定されています\n');
  } else {
    console.log('   ⚠️  OpenAI API Key が設定されていません');
    console.log('      .env ファイルに以下を追加してください:');
    console.log('      OPENAI_API_KEY=sk-proj-your-api-key-here\n');
    hasError = true;
  }
} else {
  console.log('   ❌ .env ファイルが見つかりません');
  console.log('      以下のコマンドを実行してください:');
  console.log('      cp .env.local.example .env\n');
  hasError = true;
}

// 4. node_modules のチェック
console.log('4. 依存関係をチェック中...');
if (fs.existsSync(path.join(process.cwd(), 'node_modules'))) {
  console.log('   ✅ 依存関係がインストールされています\n');
} else {
  console.log('   ❌ 依存関係がインストールされていません');
  console.log('      以下のコマンドを実行してください:');
  console.log('      npm install\n');
  hasError = true;
}

// 5. uploads ディレクトリのチェック
console.log('5. アップロードディレクトリをチェック中...');
const uploadsPath = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
  console.log('   ✅ uploads ディレクトリを作成しました\n');
} else {
  console.log('   ✅ uploads ディレクトリが存在します\n');
}

// 結果
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
if (hasError) {
  console.log('❌ セットアップに問題があります');
  console.log('   上記のエラーを修正してから再度実行してください');
  process.exit(1);
} else {
  console.log('✅ すべてのセットアップが完了しています！');
  console.log('   次のコマンドで開発サーバーを起動できます:');
  console.log('   npm run dev');
}
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');


