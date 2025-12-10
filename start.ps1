# 서버와 브릿지를 동시에 실행하는 PowerShell 스크립트

# 스크립트 위치로 이동
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptPath

Write-Host "[INFO] 작업 디렉토리: $PWD" -ForegroundColor Cyan
Write-Host "[1/2] HTTP 서버를 시작합니다..." -ForegroundColor Green

# 서버를 백그라운드 작업으로 시작
$serverJob = Start-Job -ScriptBlock {
    param($workDir)
    Set-Location $workDir
    python -m http.server 8080
} -ArgumentList $scriptPath

Write-Host "[OK] HTTP 서버가 백그라운드에서 시작되었습니다 (포트 8080)" -ForegroundColor Yellow
Write-Host "[WAIT] 서버가 완전히 시작될 때까지 3초 대기 중..." -ForegroundColor Yellow

# 서버가 시작될 때까지 대기
Start-Sleep -Seconds 3

Write-Host ""
Write-Host "[2/2] 브릿지를 시작합니다..." -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# 브릿지 실행 (포그라운드)
try {
    python bridge.py
} catch {
    Write-Host "[ERROR] 브릿지 실행 중 오류 발생: $_" -ForegroundColor Red
} finally {
    # 브릿지가 종료되면 서버도 종료
    Write-Host ""
    Write-Host "[STOP] 브릿지가 종료되었습니다. 서버를 종료합니다..." -ForegroundColor Yellow
    Stop-Job $serverJob -ErrorAction SilentlyContinue
    Remove-Job $serverJob -ErrorAction SilentlyContinue
}
