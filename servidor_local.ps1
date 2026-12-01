# Servidor HTTP Local Ligero 100% Nativo en PowerShell (Sin dependencias externas)
param (
    [int]$Port = 8080,
    [switch]$NoBrowser
)

$HostIP = "localhost"
$Url = "http://${HostIP}:${Port}/"
$Folder = $PSScriptRoot

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add($Url)

try {
    $Listener.Start()
} catch {
    $Port = 8081
    $Url = "http://${HostIP}:${Port}/"
    $Listener = New-Object System.Net.HttpListener
    $Listener.Prefixes.Add($Url)
    $Listener.Start()
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  SISTEMA DE ADMINISTRACION TIENDA DE BARRIO EN LINEA" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "Servidor iniciado en: $Url" -ForegroundColor Yellow
Write-Host "Presiona Ctrl+C en esta ventana para detener el servidor." -ForegroundColor Gray
Write-Host ""

if (-not $NoBrowser) {
    Start-Process $Url
}

while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $Request = $Context.Request
    $Response = $Context.Response

    $LocalPath = $Request.Url.LocalPath
    if ($LocalPath -eq "/" -or [string]::IsNullOrEmpty($LocalPath)) {
        $LocalPath = "/index.html"
    }

    $FilePath = Join-Path $Folder ($LocalPath.TrimStart("/").Replace("/", "\"))

    if (Test-Path $FilePath -PathType Leaf) {
        $Extension = [System.IO.Path]::GetExtension($FilePath).ToLower()
        $ContentType = switch ($Extension) {
            ".html" { "text/html; charset=utf-8" }
            ".css"  { "text/css; charset=utf-8" }
            ".js"   { "application/javascript; charset=utf-8" }
            ".json" { "application/json; charset=utf-8" }
            ".png"  { "image/png" }
            ".jpg"  { "image/jpeg" }
            ".svg"  { "image/svg+xml" }
            ".ico"  { "image/x-icon" }
            Default { "application/octet-stream" }
        }

        $Response.ContentType = $ContentType
        $Bytes = [System.IO.File]::ReadAllBytes($FilePath)
        $Response.ContentLength64 = $Bytes.Length
        $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    } else {
        $Response.StatusCode = 404
        $ErrorBytes = [System.Text.Encoding]::UTF8.GetBytes("404 - Archivo no encontrado")
        $Response.OutputStream.Write($ErrorBytes, 0, $ErrorBytes.Length)
    }

    $Response.OutputStream.Close()
}
