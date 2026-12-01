# Script de limpieza y estructuración de datos para Tienda BRIAV32
$ErrorActionPreference = "Stop"

# Leer líneas de datos crudos
$lines = Get-Content -Path "data/datos_crudos_parte1.csv" -Encoding UTF8

$productsMap = @{}
$itemCounter = 1

function Get-Category($name) {
    $n = $name.ToUpper()
    if ($n -match "CHICHARRON|ROSQUILLAS|TAJAMIEL|PLATANIT|PAPAS|RISADAS|TODO RICO|TOZINETA|ANILLOS DE CEBOLLA|PALOMITAS|CHEETOS|MANI|TAKIS|TOSTACOS|MAIZITOS|BOLIQUESO|MEKATROCITO|PEQUITAS") {
        return "Snacks y Paquetes"
    }
    if ($n -match "PAN |TORTA|PASTEL|MILOJA|MILHOJA|BROWNIE|BIMBOLETES|KEQUITO|SUBMARINO|PINGUINOS|GALA|PAN DE BONO|ACHIRAS|CROASAN|DONAS|BUENAZO|BISCOCHOS|CUCAS|HOJALDRA|AREPAS|ALMOJABANA|EMPANADA|DEDOS DE QUESO|FLAUTAS|COMAPAN|PONQUE|CHOCORRAMO") {
        return "Panadería y Ponqués"
    }
    if ($n -match "GATORADE|POWER|ALOE|JUGOS DEL VALLE|VALLE|AGUA|COCA COLA|JUGO HIT|CANADA DRY|SPEED MAX|GASEOSA|QUATRO|SPRITE|MISTER TEA|BRETAÑA|KOLAROMAN|H2O|NATU MALTA|PONNY MALTA|CRISTAL LITE|HATSU|FRUTA") {
        return "Bebidas e Hidratantes"
    }
    if ($n -match "YOGUR|AVENA|KUMIS|ALQUEMIX|BONYUR|TANGELO|LECHE|ALPIN") {
        return "Lácteos y Derivados"
    }
    if ($n -match "DULCE|HALLS|TURRON|BOCADILLO|PIAZZA|BOMBOMBUN|CHICLES|TRIDENT|GOMITA|SUPERCOCO|BON BON|COFFE|CHOCOLATINA|JET|JUMBO|CHOCOSO|CHOCOLITA|BARRILETE|CHOCOBREAK|PANELITA|NUCITA|MENTA") {
        return "Dulcería y Chocolates"
    }
    if ($n -match "GALLETA|DUX|OREO|TOSH|CLUB SOCIAL|FESTIVAL|GLACITAS|MINICHIP|DUCALES|WAFER|POLVOROSAS") {
        return "Galletas"
    }
    if ($n -match "PALETA|CONO|CHOCOCONO|HELADO|POLET|ALOHA|VASO ALOHA|BOCATO|DRACULA") {
        return "Heladería Cremhelado"
    }
    if ($n -match "SALCHICHON|CARNE|POLLO|CERVERONI|SNACK") {
        return "Carnes y Salchichonería"
    }
    if ($n -match "TALCO|PAPEL HIGIENICO|JABON|CREMA DENTAL|CEPILLO DENTAL|PAÑITOS|DESODORANTE|PROTECTORES|TOALLAS HIGIENICAS|TAMPONES|GEL TARRO|SUAVISANTE|CUCHILLAS DE AFEITAR") {
        return "Aseo Personal y Hogar"
    }
    if ($n -match "UNIFORME|PANTALON|SUDADERA|MEDIA |GORRA|GAFAS|CAMISA |CAMISETA") {
        return "Dotación y Deportes"
    }
    if ($n -match "ARETES|MOÑA|ESFERO|CIGARRILLO|ROTHMANS|MALBORO|LUKY") {
        return "Accesorios y Varios"
    }
    return "Varios / Otros"
}

function Get-Icon($cat) {
    switch ($cat) {
        "Snacks y Paquetes" { return "🥔" }
        "Panadería y Ponqués" { return "🥖" }
        "Bebidas e Hidratantes" { return "🥤" }
        "Lácteos y Derivados" { return "🥛" }
        "Dulcería y Chocolates" { return "🍫" }
        "Galletas" { return "🍪" }
        "Heladería Cremhelado" { return "🍦" }
        "Carnes y Salchichonería" { return "🌭" }
        "Aseo Personal y Hogar" { return "🧼" }
        "Dotación y Deportes" { return "🎽" }
        "Accesorios y Varios" { return "📦" }
        Default { return "📦" }
    }
}

function Get-Unit($name, $cat) {
    $n = $name.ToUpper()
    if ($n -match "1.5|LITRO") { return "Botella 1.5L" }
    if ($n -match "LATA") { return "Lata" }
    if ($n -match "BOTELLA") { return "Botella" }
    if ($n -match "VASO") { return "Vaso" }
    if ($n -match "PAQUETE") { return "Paquete" }
    if ($n -match "BOLSA") { return "Bolsa" }
    if ($n -match "CAJA") { return "Caja" }
    if ($n -match "MEDIA") { return "Par" }
    return "Unidad"
}

# Procesar líneas de producto
foreach ($line in $lines) {
    if ($line -match '^(\d*),("?[^",]+"?),(\d+(\.\d+)?),(\d+),') {
        # Parse con regex o Split
        $parts = $line -split '(?<=(?:^|,)(?:[^"]*"[^"]*")*[^"]*),'
        if ($parts.Count -ge 9) {
            $rawItem = $parts[0].Trim()
            $rawName = $parts[1].Trim(' "')
            $rawPrice = [double]$parts[2].Trim()
            $rawVienen = [int]$parts[3].Trim()
            $rawCompras = 0
            if ($parts[4].Trim() -ne "") { [int]::TryParse($parts[4].Trim(), [ref]$rawCompras) | Out-Null }
            $rawVentas = 0
            if ($parts[7].Trim() -ne "") { [int]::TryParse($parts[7].Trim(), [ref]$rawVentas) | Out-Null }
            $rawPasan = 0
            if ($parts[8].Trim() -ne "") { [int]::TryParse($parts[8].Trim(), [ref]$rawPasan) | Out-Null }

            if ($rawName -and $rawName -ne "PRODUCTOS" -and $rawPrice -gt 0) {
                # Limpiar nombre
                $cleanName = $rawName -replace '\s+', ' '
                $cleanName = $cleanName.Trim()

                # Limpiar precio flotante (ej: 346.8888 -> 350)
                $cleanPrice = [Math]::Round($rawPrice)
                if ($cleanPrice -eq 347) { $cleanPrice = 350 }
                if ($cleanPrice -eq 874) { $cleanPrice = 900 }

                # Clave única por nombre normalizado
                $key = $cleanName.ToUpper()
                if (-not $productsMap.ContainsKey($key)) {
                    $cat = Get-Category $cleanName
                    $icon = Get-Icon $cat
                    $unit = Get-Unit $cleanName $cat

                    # Estimar costo de compra con margen comercial estándar de tienda militar (22% a 28%)
                    $costPrice = [Math]::Round($cleanPrice * 0.76)
                    # Redondear a decenas o cincuentenas
                    $costPrice = [Math]::Round($costPrice / 50) * 50

                    $productsMap[$key] = [PSCustomObject]@{
                        id = "p-$($productsMap.Count + 1)"
                        originalItem = $rawItem
                        barcode = "7709" + ($productsMap.Count + 1).ToString("D6")
                        name = $cleanName
                        category = $cat
                        unit = $unit
                        costPrice = $costPrice
                        salePrice = $cleanPrice
                        stock = $rawPasan
                        initialStock = $rawVienen
                        minStock = if ($cleanPrice -gt 20000) { 2 } elseif ($rawPasan -gt 20) { 10 } else { 5 }
                        icon = $icon
                    }
                } else {
                    # Si ya existe, actualizar stock si el nuevo es mayor
                    if ($rawPasan -gt $productsMap[$key].stock) {
                        $productsMap[$key].stock = $rawPasan
                    }
                }
            }
        }
    }
}

Write-Host "Total productos limpios y únicos extraídos: $($productsMap.Count)"

# Procesar Clientes y Fiados
$clientLines = Get-Content -Path "data/datos_crudos_clientes.csv" -Encoding UTF8
$clientsList = @()

foreach ($cline in $clientLines) {
    if ($cline -match '^([^,]+),') {
        $cparts = $cline -split ','
        $cname = $cparts[0].Trim(' "')
        if ($cname -and $cname -ne "NOMBRE" -and -not ($cname -match "^(Actualizado|TOTAL|DEUDAS)")) {
            $prevDebt = 0
            $totalTienda = 0
            $totGeneral = 0

            if ($cparts.Count -gt 2 -and $cparts[2].Trim() -ne "") { [double]::TryParse($cparts[2].Trim(), [ref]$prevDebt) | Out-Null }
            if ($cparts.Count -gt 17 -and $cparts[17].Trim() -ne "") { [double]::TryParse($cparts[17].Trim(), [ref]$totalTienda) | Out-Null }
            if ($cparts.Count -gt 20 -and $cparts[20].Trim() -ne "") { [double]::TryParse($cparts[20].Trim(), [ref]$totGeneral) | Out-Null }

            $finalDebt = if ($totGeneral -gt 0) { $totGeneral } elseif ($totalTienda -gt 0) { $totalTienda } else { $prevDebt }

            if ($finalDebt -gt 0) {
                # Extraer rango / grado
                $rank = "Cliente"
                if ($cname -match "^(SL 12|SL 18|SL12|SL18)") { $rank = "Soldado Regular" }
                elseif ($cname -match "^SLP") { $rank = "Soldado Profesional" }
                elseif ($cname -match "^DG") { $rank = "Dragoneante" }
                elseif ($cname -match "^(CP|C3)") { $rank = "Suboficial (Cabo)" }
                elseif ($cname -match "^(SS|SV|SP)") { $rank = "Suboficial (Sargento)" }
                elseif ($cname -match "^(TE|CT|MY)") { $rank = "Oficial" }
                elseif ($cname -match "CIVIL") { $rank = "Personal Civil" }

                $clientsList += [PSCustomObject]@{
                    id = "c-$($clientsList.Count + 1)"
                    name = $cname
                    rank = $rank
                    balance = [Math]::Round($finalDebt)
                    creditLimit = [Math]::Round(($finalDebt * 1.3) / 10000) * 10000 + 50000
                    notes = "Grado: $rank - Unidad Militar BRIAV32"
                }
            }
        }
    }
}

Write-Host "Total clientes con saldo pendiente en libreta: $($clientsList.Count)"

$res = [PSCustomObject]@{
    ProductCount = $productsMap.Count
    ClientCount = $clientsList.Count
    TotalDebt = ($clientsList | Measure-Object -Property balance -Sum).Sum
    SampleProducts = ($productsMap.Values | Select-Object -First 5)
    SampleClients = ($clientsList | Select-Object -First 5)
}

$res | ConvertTo-Json -Depth 3 | Set-Content -Path "data/resumen_procesado.json" -Encoding UTF8
Write-Host "Resumen guardado en data/resumen_procesado.json"
