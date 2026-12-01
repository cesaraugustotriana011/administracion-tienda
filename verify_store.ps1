# Verificador estático e integridad local — Sistema de Administración de Tienda
$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot
$failures = [System.Collections.Generic.List[string]]::new()

function Add-Failure([string]$msg) {
    $failures.Add($msg)
    Write-Host "  [FAIL] $msg" -ForegroundColor Red
}

function Add-Pass([string]$msg) {
    Write-Host "  [OK]   $msg" -ForegroundColor Green
}

Write-Host "=== Verificación Local (Capa 1) ===" -ForegroundColor Cyan

# 1. Archivos base obligatorios
$requiredFiles = @("index.html", "css/styles.css", "data/seed-data.js", "servidor_local.ps1")
foreach ($rel in $requiredFiles) {
    $full = Join-Path $Root $rel
    if (-not (Test-Path $full -PathType Leaf)) {
        Add-Failure "Falta archivo obligatorio: $rel"
    } elseif ((Get-Item $full).Length -eq 0) {
        Add-Failure "Archivo vacío: $rel"
    } else {
        Add-Pass "Archivo presente: $rel"
    }
}

# 2. Referencias locales en index.html (<script src> y <link href>)
$indexPath = Join-Path $Root "index.html"
$indexHtml = Get-Content -Path $indexPath -Raw -Encoding UTF8
$assetMatches = [regex]::Matches($indexHtml, '(?:src|href)=["'']([^"'']+)["'']')
$checkedAssets = 0
foreach ($m in $assetMatches) {
    $ref = $m.Groups[1].Value.Trim()
    if ($ref -match '^(https?:)?//|^data:|^#') { continue }
    $assetPath = Join-Path $Root ($ref -replace '/', '\')
    $checkedAssets++
    if (-not (Test-Path $assetPath -PathType Leaf)) {
        Add-Failure "Recurso enlazado en index.html no existe: $ref"
    } elseif ((Get-Item $assetPath).Length -eq 0) {
        Add-Failure "Recurso enlazado en index.html está vacío: $ref"
    }
}
if ($checkedAssets -gt 0) {
    Add-Pass "Recursos locales referenciados en index.html ($checkedAssets verificados)"
}

# 3. Validación de archivos JSON
$jsonFiles = Get-ChildItem -Path $Root -Recurse -Filter "*.json" -File | Where-Object { $_.FullName -notmatch '\\\.git\\' }
foreach ($jf in $jsonFiles) {
    try {
        $null = Get-Content -Path $jf.FullName -Raw -Encoding UTF8 | ConvertFrom-Json
        Add-Pass "JSON válido: $($jf.Name)"
    } catch {
        Add-Failure "JSON inválido en $($jf.FullName): $($_.Exception.Message)"
    }
}

# 4. Verificación de sintaxis PowerShell en todos los .ps1
$psFiles = Get-ChildItem -Path $Root -Recurse -Filter "*.ps1" -File | Where-Object { $_.FullName -notmatch '\\\.git\\' }
foreach ($psf in $psFiles) {
    $tokens = $null
    $parseErrors = $null
    $null = [System.Management.Automation.Language.Parser]::ParseFile($psf.FullName, [ref]$tokens, [ref]$parseErrors)
    if ($parseErrors -and $parseErrors.Count -gt 0) {
        foreach ($pe in $parseErrors) {
            Add-Failure "Error de sintaxis PowerShell en $($psf.Name) línea $($pe.Extent.StartLineNumber): $($pe.Message)"
        }
    } else {
        Add-Pass "Sintaxis PowerShell válida: $($psf.Name)"
    }
}

# 5. Búsqueda de marcas de conflicto de merge en código fuente
$sourceFiles = Get-ChildItem -Path $Root -Recurse -File | Where-Object {
    $_.Extension -in @(".html", ".css", ".js", ".ps1", ".json") -and $_.FullName -notmatch '\\\.git\\'
}
$conflictFound = $false
foreach ($sf in $sourceFiles) {
    $lines = Get-Content -Path $sf.FullName -Encoding UTF8
    for ($i = 0; $i -lt $lines.Count; $i++) {
        if ($lines[$i] -match '^(<<<<<<<|=======|>>>>>>>)(\s|$)') {
            Add-Failure "Marca de conflicto Git en $($sf.Name):$($i + 1)"
            $conflictFound = $true
        }
    }
}
if (-not $conflictFound) {
    Add-Pass "Sin marcas de conflicto Git en archivos fuente ($($sourceFiles.Count) revisados)"
}

# 6. Seed data básica
$seedContent = Get-Content -Path (Join-Path $Root "data/seed-data.js") -Raw -Encoding UTF8
if ($seedContent -match '\bSEED_DATA\b') {
    Add-Pass "Símbolo SEED_DATA presente en data/seed-data.js"
} else {
    Add-Failure "No se encontró SEED_DATA en data/seed-data.js"
}

# 7. Integridad de IDs del DOM (getElementById estáticos en js/*.js vs id= en HTML/JS)
$jsFiles = Get-ChildItem -Path (Join-Path $Root "js") -Filter "*.js" -File
$allUiText = $indexHtml + "`n" + (($jsFiles | ForEach-Object { Get-Content $_.FullName -Raw -Encoding UTF8 }) -join "`n")
$declaredIds = [System.Collections.Generic.HashSet[string]]::new()
foreach ($m in [regex]::Matches($allUiText, '\bid\s*=\s*["'']([A-Za-z0-9_-]+)["'']')) {
    $null = $declaredIds.Add($m.Groups[1].Value)
}
$missingIds = [System.Collections.Generic.HashSet[string]]::new()
foreach ($jsf in $jsFiles) {
    $jsText = Get-Content -Path $jsf.FullName -Raw -Encoding UTF8
    foreach ($m in [regex]::Matches($jsText, 'getElementById\(\s*["'']([A-Za-z0-9_-]+)["'']\s*\)')) {
        $idName = $m.Groups[1].Value
        if (-not $declaredIds.Contains($idName)) {
            $null = $missingIds.Add("$($jsf.Name): #$idName")
        }
    }
}
if ($missingIds.Count -gt 0) {
    foreach ($mid in $missingIds) {
        Write-Host "  [WARN] getElementById sin elemento en HTML/plantillas: $mid" -ForegroundColor Yellow
    }
} else {
    Add-Pass "Todos los getElementById estáticos en js/*.js existen en el DOM/plantillas"
}

Write-Host ""
if ($failures.Count -gt 0) {
    Write-Host "RESULTADO CAPA 1: FALLÓ ($($failures.Count) error(es))" -ForegroundColor Red
    exit 1
} else {
    Write-Host "RESULTADO CAPA 1: APROBADO (0 errores)" -ForegroundColor Green
    exit 0
}
