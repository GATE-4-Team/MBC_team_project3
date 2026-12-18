# 백업: 프로젝트 파일을 backup\날짜_시간_메모 폴더에 그대로 복사
#   실행 예)  .\backup.ps1            → backup\2026-12-02_1530
#             .\backup.ps1 채팅추가    → backup\2026-12-02_1530_채팅추가
param([string]$memo = '')
$root = $PSScriptRoot
$name = Get-Date -Format 'yyyy-MM-dd_HHmm'
if ($memo) { $name += "_$memo" }
$dst = Join-Path $root "backup\$name"
New-Item -ItemType Directory -Force $dst | Out-Null
foreach ($p in 'lobby', 'backend', 'frontend', 'README.md', 'backup.ps1', '.gitignore') {
  $src = Join-Path $root $p
  if (Test-Path $src -PathType Container) {   # 다시 설치·생성할 수 있는 폴더는 뺌
    robocopy $src (Join-Path $dst $p) /E /XD node_modules .venv __pycache__ (Join-Path $root 'frontend\dist') /NFL /NDL /NJH /NJS /NP | Out-Null
    if ($LASTEXITCODE -ge 8) { throw "백업 실패: $p" }
  } elseif (Test-Path $src) { Copy-Item $src $dst -Force }
}
New-Item -ItemType Directory -Force (Join-Path $dst '.claude') | Out-Null
Copy-Item (Join-Path $root '.claude\launch.json') (Join-Path $dst '.claude') -ErrorAction SilentlyContinue
Write-Host "백업 완료 → $dst"
