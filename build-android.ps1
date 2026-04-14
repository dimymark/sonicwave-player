<#
.SYNOPSIS
    Script de build automatizado para SonicWave (Android via CLI).
    
.DESCRIPTION
    Realiza o build completo, desde a limpeza até a geração do APK assinado.
    Requisitos: JDK 17 e Android SDK instalados e no PATH.
#>

# 1. Configurações
$ProjectRoot = Get-Location
$AndroidDir = Join-Path $ProjectRoot "android"
$OutputApk = Join-Path $AndroidDir "app/build/outputs/apk/release/app-release-unsigned.apk"

Write-Host "--- Iniciando Build CLI do SonicWave ---" -ForegroundColor Cyan

# 2. Verificação de Dependências
if (-not (Get-Command java -ErrorAction SilentlyContinue)) {
    Write-Error "JAVA_HOME não configurado ou Java não encontrado no PATH."
    exit 1
}

# 3. Build Web e Sync Capacitor
Write-Host "[1/4] Buildando ativos Web..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "[2/4] Sincronizando com Capacitor..." -ForegroundColor Yellow
npx cap sync android
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

# 4. Compilação Gradle
Write-Host "[3/4] Compilando APK via Gradle..." -ForegroundColor Yellow
Set-Location $AndroidDir
.\gradlew.bat assembleRelease
if ($LASTEXITCODE -ne 0) { 
    Set-Location $ProjectRoot
    exit $LASTEXITCODE 
}

# 5. Finalização
Set-Location $ProjectRoot
Write-Host "`n--- Sucesso! ---" -ForegroundColor Green
Write-Host "O APK foi gerado em: $OutputApk"
Write-Host "Consulte 'android_cli_build_guide.md' para instruções de assinatura."
