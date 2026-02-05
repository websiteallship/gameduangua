@echo off
cd /d "%~dp0"
echo ========================================
echo   Horse Race Lucky Draw - Starting...
echo ========================================
echo.
echo Starting local server on http://localhost:8080
echo Press Ctrl+C to stop the server.
echo.

powershell -ExecutionPolicy Bypass -Command ^
  "Start-Process 'http://localhost:8080';" ^
  "$http = [System.Net.HttpListener]::new();" ^
  "$http.Prefixes.Add('http://localhost:8080/');" ^
  "$http.Start();" ^
  "Write-Host 'Server running at http://localhost:8080';" ^
  "while ($http.IsListening) {" ^
  "  $ctx = $http.GetContext();" ^
  "  $path = $ctx.Request.Url.LocalPath;" ^
  "  if ($path -eq '/') { $path = '/index.html' };" ^
  "  $file = Join-Path $PWD $path.Replace('/','\');" ^
  "  if (Test-Path $file) {" ^
  "    $ext = [IO.Path]::GetExtension($file);" ^
  "    $mime = @{'.html'='text/html';'.js'='application/javascript';'.css'='text/css';'.mp3'='audio/mpeg';'.png'='image/png';'.jpg'='image/jpeg';'.svg'='image/svg+xml';'.json'='application/json';'.csv'='text/csv';'.woff'='font/woff';'.woff2'='font/woff2'};" ^
  "    $ctx.Response.ContentType = if($mime[$ext]){$mime[$ext]}else{'application/octet-stream'};" ^
  "    $bytes = [IO.File]::ReadAllBytes($file);" ^
  "    $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)" ^
  "  } else { $ctx.Response.StatusCode = 404 };" ^
  "  $ctx.Response.Close()" ^
  "}"
