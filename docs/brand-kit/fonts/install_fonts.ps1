# Instala as fontes de uma pasta (.ttf/.otf) só para o usuário atual do Windows, sem admin.
# Uso: powershell -ExecutionPolicy Bypass -File install_fonts.ps1 -Dir <pasta-das-fontes>   (depois reabrir o app ou rodar "Rescan installed fonts")
param([Parameter(Mandatory = $true)][string]$Dir)
$dst = Join-Path $env:LOCALAPPDATA 'Microsoft\Windows\Fonts'
$reg = 'HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Fonts'
New-Item -ItemType Directory -Force $dst | Out-Null
Get-ChildItem $Dir -Include *.ttf, *.otf -Recurse | ForEach-Object {
  $to = Join-Path $dst $_.Name
  # já instalada: o Windows trava o arquivo em uso, então não copia de novo
  if (-not (Test-Path $to)) { Copy-Item $_.FullName $to }
  $kind = if ($_.Extension -eq '.otf') { 'OpenType' } else { 'TrueType' }
  # o nome do valor só precisa ser único; a família vem de dentro do arquivo
  New-ItemProperty -Path $reg -Name "kit $($_.BaseName) ($kind)" -Value $to -PropertyType String -Force | Out-Null
  Write-Output "ok: $($_.Name)"
}
