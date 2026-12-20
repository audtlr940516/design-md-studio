# Local web server for this site (no install needed, Windows PowerShell 5.1+).
# Started by START-Windows.bat. Serves the folder above this one at http://localhost:8765/
# Close this window to stop.
param([int]$Port = 8765)
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
if (-not $root.EndsWith([IO.Path]::DirectorySeparatorChar)) { $root += [IO.Path]::DirectorySeparatorChar }
$mime = @{
  '.html'='text/html; charset=utf-8'; '.htm'='text/html; charset=utf-8'
  '.js'='text/javascript; charset=utf-8'; '.mjs'='text/javascript; charset=utf-8'
  '.css'='text/css; charset=utf-8'; '.json'='application/json; charset=utf-8'
  '.md'='text/markdown; charset=utf-8'; '.txt'='text/plain; charset=utf-8'
  '.wasm'='application/wasm'; '.onnx'='application/octet-stream'
  '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.gif'='image/gif'
  '.svg'='image/svg+xml'; '.ico'='image/x-icon'; '.webp'='image/webp'
  '.woff'='font/woff'; '.woff2'='font/woff2'; '.ttf'='font/ttf'
}
$listener = $null
for ($p = $Port; $p -lt $Port + 20; $p++) {
  try {
    $l = New-Object System.Net.HttpListener
    $l.Prefixes.Add("http://localhost:$p/")
    $l.Start(); $listener = $l; $Port = $p; break
  } catch { }
}
if (-not $listener) { Write-Host "Could not open a local port ($Port-$($Port+19))."; Read-Host 'Press Enter to close'; exit 1 }
$url = "http://localhost:$Port/"
Write-Host ''
Write-Host "  Site is running: $url"
Write-Host '  Keep this window open while you use the site. Close it to stop.'
Write-Host ''
try { Start-Process $url } catch { }
while ($listener.IsListening) {
  $ctx = $listener.GetContext(); $req = $ctx.Request; $res = $ctx.Response
  try {
    $rel = [Uri]::UnescapeDataString($req.Url.AbsolutePath).TrimStart('/')
    if ($rel -eq '' -or $rel.EndsWith('/')) { $rel += 'index.html' }
    $full = [IO.Path]::GetFullPath((Join-Path $root $rel))
    if (-not $full.StartsWith($root)) { $res.StatusCode = 403 }
    elseif (Test-Path -LiteralPath $full -PathType Container) { $res.Redirect($req.Url.AbsolutePath + '/') }
    elseif (Test-Path -LiteralPath $full -PathType Leaf) {
      $ext = [IO.Path]::GetExtension($full).ToLower()
      $res.ContentType = $(if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' })
      $res.AddHeader('Cache-Control', 'no-cache')
      $fs = [IO.File]::OpenRead($full)
      try { $res.ContentLength64 = $fs.Length; $fs.CopyTo($res.OutputStream) } finally { $fs.Close() }
    }
    else { $res.StatusCode = 404 }
  } catch {
    try { $res.StatusCode = 500 } catch { }
  } finally {
    try { $res.OutputStream.Close() } catch { }
  }
}
