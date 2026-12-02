# Local HTTP Preview Server for Desktop & iPhone/Android Wi-Fi Testing
# Double-click index.html anytime for quick local testing, OR run this script
# to test PWA install & view the app from your iPhone/Android on the same Wi-Fi!

$port = 8080
$ip = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {
  $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" -and $_.PrefixOrigin -ne "WellKnown"
} | Select-Object -First 1 -ExpandProperty IPAddress)

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  HARWOOD WHITE MOUNTAIN POWDER HOTLINE // LOCAL PREVIEW  " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  Desktop URL : http://localhost:$port/index.html" -ForegroundColor Green
Write-Host "  Mock Mode   : http://localhost:$port/index.html?mock=1" -ForegroundColor Yellow
if ($ip) {
  Write-Host "  Phone (WiFi): http://${ip}:$port/index.html" -ForegroundColor Magenta
}
Write-Host "  Press Ctrl+C to stop." -ForegroundColor DarkGray
Write-Host ""

python -m http.server $port --bind 0.0.0.0
