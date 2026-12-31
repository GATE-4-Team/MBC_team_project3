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
# 공간 절약: 최근 10개보다 오래된 백업에서 room2 assets(큰 그림·모델, 대부분 지금 것과 똑같음)를 지움.
#   지금 프로젝트에 없는(또는 크기가 다른) 파일만 backup\_assets_archive\<백업이름>\ 에 한 벌 남김.
$curA = Join-Path $root 'lobby\rooms\room2\assets'
$arc = Join-Path $root 'backup\_assets_archive'
Get-ChildItem (Join-Path $root 'backup') -Directory | Where-Object { $_.Name -notlike '_*' } |
  Sort-Object Name -Descending | Select-Object -Skip 10 | ForEach-Object {
    $a = Join-Path $_.FullName 'lobby\rooms\room2\assets'
    if (Test-Path $a) {
      $bn = $_.Name
      Get-ChildItem $a -Recurse -File | ForEach-Object {
        $rel = $_.FullName.Substring($a.Length + 1)
        $c = Join-Path $curA $rel
        if (-not ((Test-Path $c) -and (Get-Item $c).Length -eq $_.Length)) {
          $d = Join-Path $arc (Join-Path $bn $rel)
          New-Item -ItemType Directory -Force (Split-Path $d) | Out-Null
          Copy-Item $_.FullName $d -Force
        }
      }
      Remove-Item $a -Recurse -Force
    }
  }
Write-Host "백업 완료 → $dst"
