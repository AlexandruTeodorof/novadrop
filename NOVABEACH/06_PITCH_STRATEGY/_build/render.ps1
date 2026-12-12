param([string]$Pptx, [string]$PngDir, [string]$Pdf)
# Re-save with embedded fonts, export PNG previews and PDF via PowerPoint.
$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force $PngDir | Out-Null
Get-ChildItem $PngDir -Filter *.png -ErrorAction SilentlyContinue | Remove-Item -Force
$app = New-Object -ComObject PowerPoint.Application
try {
  $p = $app.Presentations.Open($Pptx, $true, $false, $false)  # ReadOnly, Untitled, NoWindow
  # 24 = ppSaveAsOpenXMLPresentation; last arg EmbedTrueTypeFonts = -1
  $tmp = [IO.Path]::ChangeExtension($Pptx, '.embed.pptx')
  $p.SaveAs($tmp, 24, -1)
  $i = 1
  foreach ($s in $p.Slides) { $s.Export((Join-Path $PngDir ("s{0:D2}.png" -f $i)), 'PNG', 1600, 900); $i++ }
  $p.SaveAs($Pdf, 32)  # ppSaveAsPDF
  $p.Close()
  Move-Item -Force $tmp $Pptx
  "ok: $($i-1) slides"
} finally { $app.Quit(); [void][Runtime.InteropServices.Marshal]::ReleaseComObject($app) }
