# Downloads all listing photos used on the site into the "images" folder
# and switches index.html to the local copies (so the site does not depend on OLX).
# Run: double-click download-photos.bat (or: powershell -ExecutionPolicy Bypass -File download-photos.ps1)

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$html = Join-Path $root 'index.html'
$img  = Join-Path $root 'images'
if (-not (Test-Path $img)) { New-Item -ItemType Directory -Path $img | Out-Null }

$utf8 = New-Object System.Text.UTF8Encoding($false)
$text = [IO.File]::ReadAllText($html, $utf8)
$pattern = 'https://ireland\.apollo\.olxcdn\.com/v1/files/([A-Za-z0-9]+)-UA/image;s=(\d+)x(\d+)|https://market-images\.lunstatic\.net/lun-ua/(\d+)/(\d+)/images/(\d+)\.webp'
function LocalName($m) {
    if ($m.Groups[1].Success) { return $m.Groups[1].Value + '_' + $m.Groups[2].Value + 'x' + $m.Groups[3].Value + '.jpg' }
    return 'lun_' + $m.Groups[6].Value + '_' + $m.Groups[4].Value + 'x' + $m.Groups[5].Value + '.webp'
}
$found = [regex]::Matches($text, $pattern) | ForEach-Object { $_.Value } | Sort-Object -Unique

Write-Host ("Photos to download: " + $found.Count)
$ok = 0
foreach ($url in $found) {
    $m = [regex]::Match($url, $pattern)
    $name = LocalName $m
    $dest = Join-Path $img $name
    if (-not (Test-Path $dest)) {
        try {
            Invoke-WebRequest -Uri $url -OutFile $dest -UseBasicParsing -Headers @{ 'Accept' = 'image/webp,image/jpeg,*/*' }
            Write-Host ("  OK  " + $name)
        } catch {
            Write-Host ("  FAIL " + $url) -ForegroundColor Red
            continue
        }
    }
    $ok++
}

if ($ok -eq $found.Count) {
    Copy-Item $html (Join-Path $root 'index.olx-backup.html') -Force
    $new = [regex]::Replace($text, $pattern, { param($m) 'images/' + (LocalName $m) })
    [IO.File]::WriteAllText($html, $new, $utf8)
    Write-Host "Done. index.html now uses local photos from the images folder." -ForegroundColor Green
} else {
    Write-Host "Some photos failed. index.html was NOT changed. Run the script again." -ForegroundColor Yellow
}
Read-Host "Press Enter to close"
