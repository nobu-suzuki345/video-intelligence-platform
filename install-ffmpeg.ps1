# FFmpeg 自動インストールスクリプト (Windows)

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "  FFmpeg インストーラー" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# インストール先
$installDir = "C:\ffmpeg"
$binDir = "$installDir\bin"

# 既にインストールされているか確認
if (Test-Path $binDir) {
    Write-Host "[OK] FFmpeg は既にインストールされています: $binDir" -ForegroundColor Green
    
    # パスを確認
    $envPath = [Environment]::GetEnvironmentVariable("Path", "User")
    if ($envPath -like "*$binDir*") {
        Write-Host "[OK] 環境変数 PATH に既に追加されています" -ForegroundColor Green
        Write-Host ""
        Write-Host "ffmpeg が使えるか確認してください:" -ForegroundColor Yellow
        Write-Host "  PowerShell を再起動してから:" -ForegroundColor Yellow
        Write-Host "  ffmpeg -version" -ForegroundColor Cyan
    } else {
        Write-Host "[追加] 環境変数 PATH に追加します..." -ForegroundColor Yellow
        $newPath = "$envPath;$binDir"
        [Environment]::SetEnvironmentVariable("Path", $newPath, "User")
        Write-Host "[OK] PATH に追加しました" -ForegroundColor Green
        Write-Host ""
        Write-Host "PowerShell を再起動してから ffmpeg -version で確認してください" -ForegroundColor Yellow
    }
    exit
}

Write-Host "[1/4] FFmpeg をダウンロード中..." -ForegroundColor Yellow

# ダウンロードURL（FFmpeg公式ビルド）
$url = "https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip"
$zipFile = "$env:TEMP\ffmpeg.zip"

try {
    # ダウンロード
    Invoke-WebRequest -Uri $url -OutFile $zipFile -UseBasicParsing
    Write-Host "[OK] ダウンロード完了" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] ダウンロードに失敗しました: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "手動でダウンロードしてください:" -ForegroundColor Yellow
    Write-Host "  1. https://www.gyan.dev/ffmpeg/builds/ を開く" -ForegroundColor Cyan
    Write-Host "  2. 'ffmpeg-release-essentials.zip' をダウンロード" -ForegroundColor Cyan
    Write-Host "  3. C:\ffmpeg に解凍" -ForegroundColor Cyan
    Write-Host "  4. 環境変数PATHに C:\ffmpeg\bin を追加" -ForegroundColor Cyan
    exit 1
}

Write-Host "[2/4] 解凍中..." -ForegroundColor Yellow

try {
    # 解凍
    Expand-Archive -Path $zipFile -DestinationPath $env:TEMP -Force
    
    # 解凍されたフォルダを探す
    $extractedFolder = Get-ChildItem -Path $env:TEMP -Filter "ffmpeg-*" -Directory | Select-Object -First 1
    
    if (-not $extractedFolder) {
        throw "解凍されたフォルダが見つかりません"
    }
    
    # C:\ffmpeg に移動
    if (Test-Path $installDir) {
        Remove-Item $installDir -Recurse -Force
    }
    Move-Item $extractedFolder.FullName $installDir
    
    Write-Host "[OK] 解凍完了: $installDir" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] 解凍に失敗しました: $_" -ForegroundColor Red
    exit 1
}

Write-Host "[3/4] 環境変数 PATH に追加中..." -ForegroundColor Yellow

try {
    # ユーザー環境変数のPATHに追加
    $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
    $newPath = "$userPath;$binDir"
    [Environment]::SetEnvironmentVariable("Path", $newPath, "User")
    
    Write-Host "[OK] PATH に追加しました: $binDir" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] PATH の追加に失敗しました: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "手動で PATH を追加してください:" -ForegroundColor Yellow
    Write-Host "  1. [システムのプロパティ] → [環境変数]" -ForegroundColor Cyan
    Write-Host "  2. ユーザー環境変数の [Path] を編集" -ForegroundColor Cyan
    Write-Host "  3. [新規] をクリックして '$binDir' を追加" -ForegroundColor Cyan
}

Write-Host "[4/4] クリーンアップ中..." -ForegroundColor Yellow
Remove-Item $zipFile -Force -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "==================================" -ForegroundColor Green
Write-Host "  インストール完了！" -ForegroundColor Green
Write-Host "==================================" -ForegroundColor Green
Write-Host ""
Write-Host "次の手順:" -ForegroundColor Yellow
Write-Host "  1. PowerShell を再起動してください" -ForegroundColor Cyan
Write-Host "  2. 以下のコマンドで確認:" -ForegroundColor Cyan
Write-Host "     ffmpeg -version" -ForegroundColor White
Write-Host ""
Write-Host "  3. Next.js サーバーも再起動してください:" -ForegroundColor Cyan
Write-Host "     Ctrl+C でサーバーを停止" -ForegroundColor White
Write-Host "     npm run dev で再起動" -ForegroundColor White
Write-Host ""

