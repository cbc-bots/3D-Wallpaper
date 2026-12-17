$ErrorActionPreference = "Stop"
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$csc = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if (-not (Test-Path $csc)) { throw "csc.exe not found at $csc" }

$outExe = Join-Path $dir "Wallpaper3D.exe"
$src = Join-Path $dir "Program.cs"
$ico = Join-Path $dir "app.ico"
$wvCore = Join-Path $dir "Microsoft.Web.WebView2.Core.dll"
$wvWin = Join-Path $dir "Microsoft.Web.WebView2.WinForms.dll"

& $csc /nologo /target:winexe /platform:x64 /optimize+ `
  "/out:$outExe" `
  "/win32icon:$ico" `
  "/r:$wvCore" `
  "/r:$wvWin" `
  /r:System.dll `
  /r:System.Drawing.dll `
  /r:System.Windows.Forms.dll `
  $src

if ($LASTEXITCODE -ne 0) { throw "Compilation failed with exit code $LASTEXITCODE" }
Write-Host "BUILT OK:" $outExe "($((Get-Item $outExe).Length) bytes)"
