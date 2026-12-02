# Compilador final de seed-data.js con los datos reales de la Tienda BRIAV32
$ErrorActionPreference = "Stop"

# 1. Leer productos limpios
$lines = Get-Content -Path "data/datos_crudos_parte1.csv" -Encoding UTF8
$productsMap = [ordered]@{}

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

$prodList = @()
foreach ($line in $lines) {
    if ($line -match '^(\d*),("?[^",]+"?),(\d+(\.\d+)?),(\d+),') {
        $parts = $line -split '(?<=(?:^|,)(?:[^"]*"[^"]*")*[^"]*),'
        if ($parts.Count -ge 9) {
            $rawItem = $parts[0].Trim()
            $rawName = $parts[1].Trim(' "')
            $rawPrice = [double]$parts[2].Trim()
            $rawVienen = [int]$parts[3].Trim()
            $rawPasan = 0
            if ($parts[8].Trim() -ne "") { [int]::TryParse($parts[8].Trim(), [ref]$rawPasan) | Out-Null }

            if ($rawName -and $rawName -ne "PRODUCTOS" -and $rawPrice -gt 0) {
                $cleanName = ($rawName -replace '\s+', ' ').Trim()
                $cleanPrice = [Math]::Round($rawPrice)
                if ($cleanPrice -eq 347) { $cleanPrice = 350 }
                if ($cleanPrice -eq 874) { $cleanPrice = 900 }

                $key = $cleanName.ToUpper()
                if (-not $productsMap.Contains($key)) {
                    $cat = Get-Category $cleanName
                    $icon = Get-Icon $cat
                    $unit = Get-Unit $cleanName $cat
                    $costPrice = [Math]::Round(($cleanPrice * 0.76) / 50) * 50

                    $pObj = [PSCustomObject]@{
                        id = "p-$($productsMap.Count + 1)"
                        barcode = "7709" + ($productsMap.Count + 1).ToString("D6")
                        name = $cleanName
                        category = $cat
                        unit = $unit
                        costPrice = [int]$costPrice
                        salePrice = [int]$cleanPrice
                        stock = [int]$rawPasan
                        minStock = if ($cleanPrice -gt 20000) { 2 } elseif ($rawPasan -gt 20) { 10 } else { 5 }
                        icon = $icon
                    }
                    $productsMap[$key] = $pObj
                    $prodList += $pObj
                } else {
                    if ($rawPasan -gt $productsMap[$key].stock) {
                        $productsMap[$key].stock = [int]$rawPasan
                    }
                }
            }
        }
    }
}

# 2. Leer clientes y fiados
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
                $rank = "Cliente"
                if ($cname -match "^(SL 12|SL 18|SL12|SL18)") { $rank = "Soldado Regular" }
                elseif ($cname -match "^SLP") { $rank = "Soldado Profesional" }
                elseif ($cname -match "^DG") { $rank = "Dragoneante" }
                elseif ($cname -match "^(CP|C3)") { $rank = "Suboficial (Cabo)" }
                elseif ($cname -match "^(SS|SV|SP)") { $rank = "Suboficial (Sargento)" }
                elseif ($cname -match "^(TE|CT|MY)") { $rank = "Oficial" }
                elseif ($cname -match "CIVIL") { $rank = "Personal Civil" }

                $creditLimit = [Math]::Round(($finalDebt * 1.3) / 10000) * 10000 + 50000

                $clientsList += [PSCustomObject]@{
                    id = "c-$($clientsList.Count + 1)"
                    name = $cname
                    phone = "310 000 0000"
                    address = "Unidad Militar BRIAV32"
                    creditLimit = [int]$creditLimit
                    balance = [int]$finalDebt
                    notes = "Grado: $rank - Deuda registrada al corte de Noviembre"
                }
            }
        }
    }
}

# 3. Proveedores y Facturas de Compra
$suppliersList = @(
    [PSCustomObject]@{ id = "sup-1"; name = "Productos Ramo"; contact = "Preventista Ramo"; phone = "01 8000 117266"; address = "Distribución Bogotá"; category = "Panadería y Ponqués" },
    [PSCustomObject]@{ id = "sup-2"; name = "Bimbo de Colombia"; contact = "Preventista Bimbo"; phone = "01 8000 912233"; address = "Ruta Tenjo/Bogotá"; category = "Panadería y Ponqués" },
    [PSCustomObject]@{ id = "sup-3"; name = "Helados Cremhelado"; contact = "Preventista Cremhelado"; phone = "01 8000 511122"; address = "Meals de Colombia"; category = "Heladería Cremhelado" },
    [PSCustomObject]@{ id = "sup-4"; name = "Olpar Alpina"; contact = "Distribuidor Alpina"; phone = "01 8000 523746"; address = "Sopó, Cundinamarca"; category = "Lácteos y Derivados" },
    [PSCustomObject]@{ id = "sup-5"; name = "Anacardi D.C."; contact = "Distribuidor Anacardi"; phone = "311 456 7890"; address = "Zona Industrial"; category = "Snacks y Golosinas" },
    [PSCustomObject]@{ id = "sup-6"; name = "Rica Torta"; contact = "Rica Torta Preventa"; phone = "315 123 4567"; address = "Planta Panificadora"; category = "Panadería y Ponqués" },
    [PSCustomObject]@{ id = "sup-7"; name = "Delitortas Gómez"; contact = "Delitortas Preventa"; phone = "312 345 6789"; address = "Distribuidora Local"; category = "Panadería y Ponqués" },
    [PSCustomObject]@{ id = "sup-8"; name = "Jugos Frutas Tropicales"; contact = "Ruta Frutas"; phone = "314 567 8901"; address = "Corabastos Bodega 2"; category = "Bebidas e Hidratantes" },
    [PSCustomObject]@{ id = "sup-9"; name = "Alquería Lácteos"; contact = "Ruta Alquería"; phone = "01 8000 914040"; address = "Cajicá"; category = "Lácteos y Derivados" },
    [PSCustomObject]@{ id = "sup-10"; name = "Super Ricas"; contact = "Preventa Súper Ricas"; phone = "310 987 6543"; address = "Bogotá D.C."; category = "Snacks y Paquetes" },
    [PSCustomObject]@{ id = "sup-11"; name = "Olpar Zenú"; contact = "Preventa Zenú"; phone = "01 8000 519368"; address = "Industria de Alimentos Zenú"; category = "Carnes y Salchichonería" },
    [PSCustomObject]@{ id = "sup-12"; name = "Confitería Santa Ana"; contact = "Santa Ana Ventas"; phone = "313 876 5432"; address = "Central Mayorista"; category = "Dulcería y Chocolates" },
    [PSCustomObject]@{ id = "sup-13"; name = "Productos de Aseo"; contact = "Distribuidor Aseo"; phone = "320 111 2233"; address = "Distribución Bogotá"; category = "Aseo Personal y Hogar" },
    [PSCustomObject]@{ id = "sup-14"; name = "Panadería Tradicional"; contact = "Panadería Local"; phone = "318 222 3344"; address = "Punto Local"; category = "Panadería y Ponqués" },
    [PSCustomObject]@{ id = "sup-15"; name = "Yupi Paquetes"; contact = "Ruta Yupi"; phone = "01 8000 912345"; address = "Cali / Bogotá"; category = "Snacks y Paquetes" }
)

# Facturas reales extraídas de DEUDAS PROVEEDORES
$rawPurchases = @(
    @{ supId = "sup-1"; supName = "Productos Ramo"; inv = "1588"; date = "2026-10-21T10:00:00"; tot = 135000 },
    @{ supId = "sup-1"; supName = "Productos Ramo"; inv = "1643"; date = "2026-10-28T11:00:00"; tot = 94000 },
    @{ supId = "sup-1"; supName = "Productos Ramo"; inv = "1649"; date = "2026-10-29T09:30:00"; tot = 67500 },
    @{ supId = "sup-1"; supName = "Productos Ramo"; inv = "1653"; date = "2026-10-29T14:15:00"; tot = 261600 },
    @{ supId = "sup-1"; supName = "Productos Ramo"; inv = "1722"; date = "2026-11-05T08:45:00"; tot = 361500 },
    @{ supId = "sup-1"; supName = "Productos Ramo"; inv = "1675"; date = "2026-11-06T10:20:00"; tot = 134400 },
    @{ supId = "sup-1"; supName = "Productos Ramo"; inv = "1745"; date = "2026-11-11T11:15:00"; tot = 299400 },
    @{ supId = "sup-1"; supName = "Productos Ramo"; inv = "1772"; date = "2026-11-17T09:00:00"; tot = 120000 },
    @{ supId = "sup-1"; supName = "Productos Ramo"; inv = "1808"; date = "2026-11-20T12:00:00"; tot = 501400 },
    @{ supId = "sup-2"; supName = "Bimbo de Colombia"; inv = "td51-360574"; date = "2026-11-07T10:30:00"; tot = 479635 },
    @{ supId = "sup-3"; supName = "Helados Cremhelado"; inv = "AC17073"; date = "2026-11-03T14:00:00"; tot = 280000 },
    @{ supId = "sup-3"; supName = "Helados Cremhelado"; inv = "AC17123"; date = "2026-11-10T15:00:00"; tot = 277300 },
    @{ supId = "sup-4"; supName = "Olpar Alpina"; inv = "ALP-200440"; date = "2026-11-04T09:15:00"; tot = 200440 },
    @{ supId = "sup-4"; supName = "Olpar Alpina"; inv = "FEIB674363"; date = "2026-11-11T10:00:00"; tot = 58387 },
    @{ supId = "sup-4"; supName = "Olpar Alpina"; inv = "FEIB678814"; date = "2026-11-18T10:45:00"; tot = 168468 },
    @{ supId = "sup-5"; supName = "Anacardi D.C."; inv = "FE4303"; date = "2026-11-04T11:30:00"; tot = 81500 },
    @{ supId = "sup-5"; supName = "Anacardi D.C."; inv = "FE4335"; date = "2026-11-10T11:00:00"; tot = 266300 },
    @{ supId = "sup-5"; supName = "Anacardi D.C."; inv = "FE4375"; date = "2026-11-18T11:15:00"; tot = 297600 },
    @{ supId = "sup-6"; supName = "Rica Torta"; inv = "2957"; date = "2026-11-04T08:30:00"; tot = 59000 },
    @{ supId = "sup-6"; supName = "Rica Torta"; inv = "2998"; date = "2026-11-09T09:00:00"; tot = 34100 },
    @{ supId = "sup-6"; supName = "Rica Torta"; inv = "3134"; date = "2026-11-13T10:00:00"; tot = 42200 },
    @{ supId = "sup-6"; supName = "Rica Torta"; inv = "3020"; date = "2026-11-20T09:45:00"; tot = 52700 },
    @{ supId = "sup-7"; supName = "Delitortas Gómez"; inv = "1256"; date = "2026-11-03T08:00:00"; tot = 52800 },
    @{ supId = "sup-7"; supName = "Delitortas Gómez"; inv = "1356"; date = "2026-11-10T08:15:00"; tot = 53800 },
    @{ supId = "sup-7"; supName = "Delitortas Gómez"; inv = "1314"; date = "2026-11-19T08:30:00"; tot = 107000 },
    @{ supId = "sup-7"; supName = "Delitortas Gómez"; inv = "1328"; date = "2026-11-23T08:45:00"; tot = 48600 },
    @{ supId = "sup-8"; supName = "Jugos Frutas Tropicales"; inv = "8617"; date = "2026-10-22T07:30:00"; tot = 54000 },
    @{ supId = "sup-8"; supName = "Jugos Frutas Tropicales"; inv = "8709"; date = "2026-11-03T07:45:00"; tot = 102400 },
    @{ supId = "sup-8"; supName = "Jugos Frutas Tropicales"; inv = "8745"; date = "2026-11-06T08:00:00"; tot = 87700 },
    @{ supId = "sup-8"; supName = "Jugos Frutas Tropicales"; inv = "8775"; date = "2026-11-10T08:00:00"; tot = 111600 },
    @{ supId = "sup-8"; supName = "Jugos Frutas Tropicales"; inv = "8813"; date = "2026-11-17T08:15:00"; tot = 156600 },
    @{ supId = "sup-8"; supName = "Jugos Frutas Tropicales"; inv = "8844"; date = "2026-11-23T08:30:00"; tot = 99000 },
    @{ supId = "sup-9"; supName = "Alquería Lácteos"; inv = "FEA-95707"; date = "2026-09-08T09:00:00"; tot = 148947 },
    @{ supId = "sup-9"; supName = "Alquería Lácteos"; inv = "FEA102806"; date = "2026-11-10T09:30:00"; tot = 105984 },
    @{ supId = "sup-10"; supName = "Super Ricas"; inv = "INNI3297"; date = "2026-10-13T10:00:00"; tot = 178705 },
    @{ supId = "sup-10"; supName = "Super Ricas"; inv = "ccon35"; date = "2026-10-26T11:00:00"; tot = 432613 },
    @{ supId = "sup-10"; supName = "Super Ricas"; inv = "INNJ8"; date = "2026-11-04T11:30:00"; tot = 432612 },
    @{ supId = "sup-11"; supName = "Olpar Zenú"; inv = "feib1086904"; date = "2026-10-28T10:00:00"; tot = 93049 },
    @{ supId = "sup-11"; supName = "Olpar Zenú"; inv = "FEIB1089469"; date = "2026-11-04T10:30:00"; tot = 94745 },
    @{ supId = "sup-11"; supName = "Olpar Zenú"; inv = "FEIB1092521"; date = "2026-11-11T11:00:00"; tot = 63200 },
    @{ supId = "sup-12"; supName = "Confitería Santa Ana"; inv = "10000"; date = "2026-11-04T14:00:00"; tot = 317744 },
    @{ supId = "sup-12"; supName = "Confitería Santa Ana"; inv = "10229"; date = "2026-11-19T14:30:00"; tot = 124249 },
    @{ supId = "sup-13"; supName = "Productos de Aseo"; inv = "8786"; date = "2026-11-06T15:00:00"; tot = 479000 },
    @{ supId = "sup-14"; supName = "Panadería Tradicional"; inv = "801457"; date = "2026-11-05T07:00:00"; tot = 81000 },
    @{ supId = "sup-14"; supName = "Panadería Tradicional"; inv = "801455"; date = "2026-11-05T07:15:00"; tot = 69000 }
)

$purchasesList = @()
$pCount = 1
foreach ($p in $rawPurchases) {
    $purchasesList += [PSCustomObject]@{
        id = "com-$pCount"
        supplierId = $p.supId
        supplierName = $p.supName
        invoiceNumber = $p.inv
        date = $p.date
        total = [int]$p.tot
        items = @(
            [PSCustomObject]@{ productId = "p-1"; name = "Surtido $($p.supName)"; quantity = 1; unitCost = [int]$p.tot; subtotal = [int]$p.tot }
        )
        registeredBy = "Administrador BRIAV32"
    }
    $pCount++
}

# 4. Ventas reales extraídas (Nequi y Efectivo)
$salesList = @(
    [PSCustomObject]@{ id = "ven-101"; invoiceNumber = "V-1001"; date = "2026-10-21T18:00:00"; cashier = "Administrador BRIAV32"; cashierId = "u-admin"; total = 306200; paymentMethod = "Transferencia"; reference = "Nequi 21-10-2026"; amountPaid = 306200; change = 0; status = "completada" },
    [PSCustomObject]@{ id = "ven-102"; invoiceNumber = "V-1002"; date = "2026-10-22T18:00:00"; cashier = "Administrador BRIAV32"; cashierId = "u-admin"; total = 143720; paymentMethod = "Transferencia"; reference = "Nequi 22-10-2026"; amountPaid = 143720; change = 0; status = "completada" },
    [PSCustomObject]@{ id = "ven-103"; invoiceNumber = "V-1003"; date = "2026-10-22T19:00:00"; cashier = "Administrador BRIAV32"; cashierId = "u-admin"; total = 259000; paymentMethod = "Efectivo"; amountPaid = 259000; change = 0; status = "completada" },
    [PSCustomObject]@{ id = "ven-104"; invoiceNumber = "V-1004"; date = "2026-10-23T18:00:00"; cashier = "Administrador BRIAV32"; cashierId = "u-admin"; total = 256300; paymentMethod = "Transferencia"; reference = "Nequi 23-10-2026"; amountPaid = 256300; change = 0; status = "completada" },
    [PSCustomObject]@{ id = "ven-105"; invoiceNumber = "V-1005"; date = "2026-10-24T18:00:00"; cashier = "Administrador BRIAV32"; cashierId = "u-admin"; total = 211000; paymentMethod = "Efectivo"; amountPaid = 211000; change = 0; status = "completada" },
    [PSCustomObject]@{ id = "ven-106"; invoiceNumber = "V-1006"; date = "2026-10-27T18:00:00"; cashier = "Administrador BRIAV32"; cashierId = "u-admin"; total = 430400; paymentMethod = "Transferencia"; reference = "Nequi 27-10-2026"; amountPaid = 430400; change = 0; status = "completada" },
    [PSCustomObject]@{ id = "ven-107"; invoiceNumber = "V-1007"; date = "2026-10-28T18:00:00"; cashier = "Administrador BRIAV32"; cashierId = "u-admin"; total = 720200; paymentMethod = "Transferencia"; reference = "Nequi 28-10-2026"; amountPaid = 720200; change = 0; status = "completada" },
    [PSCustomObject]@{ id = "ven-108"; invoiceNumber = "V-1008"; date = "2026-10-30T18:00:00"; cashier = "Administrador BRIAV32"; cashierId = "u-admin"; total = 714000; paymentMethod = "Transferencia"; reference = "Nequi 30-10-2026"; amountPaid = 714000; change = 0; status = "completada" },
    [PSCustomObject]@{ id = "ven-109"; invoiceNumber = "V-1009"; date = "2026-11-01T18:00:00"; cashier = "Administrador BRIAV32"; cashierId = "u-admin"; total = 1005000; paymentMethod = "Efectivo"; amountPaid = 1005000; change = 0; status = "completada" },
    [PSCustomObject]@{ id = "ven-110"; invoiceNumber = "V-1010"; date = "2026-11-04T18:00:00"; cashier = "Administrador BRIAV32"; cashierId = "u-admin"; total = 215000; paymentMethod = "Efectivo"; amountPaid = 215000; change = 0; status = "completada" }
)

# 5. Abonos de Fiados registrados en el reporte
$creditPaymentsList = @(
    [PSCustomObject]@{ id = "abono-201"; customerId = "c-1"; customerName = "SV TRIANA"; date = "2026-11-04T17:00:00"; amount = 13000; paymentMethod = "Efectivo"; registeredBy = "Administrador BRIAV32"; notes = "Abono a la libreta Triana" },
    [PSCustomObject]@{ id = "abono-202"; customerId = "c-2"; customerName = "PAGO FIADOS GENERAL"; date = "2026-11-04T17:30:00"; amount = 584500; paymentMethod = "Efectivo"; registeredBy = "Administrador BRIAV32"; notes = "Recaudo de pagos fiados varios" },
    [PSCustomObject]@{ id = "abono-203"; customerId = "c-3"; customerName = "PAGO FIADOS 2"; date = "2026-11-20T17:30:00"; amount = 65000; paymentMethod = "Efectivo"; registeredBy = "Administrador BRIAV32"; notes = "Abonos parciales de fin de semana" }
)

# 6. Historial de Precios
$priceHistoryList = @(
    [PSCustomObject]@{ id = "ph-1"; productId = "p-1"; productName = "CHICHARRON PAQUETE ANACARDI"; oldCost = 1400; newCost = 1500; oldPrice = 1800; newPrice = 2000; date = "2026-11-01T08:00:00"; changedBy = "Administrador BRIAV32"; reason = "Ajuste por alza de distribuidor Anacardi" }
)

# 7. Categorías
$categoriesList = @(
    "Snacks y Paquetes",
    "Panadería y Ponqués",
    "Bebidas e Hidratantes",
    "Lácteos y Derivados",
    "Dulcería y Chocolates",
    "Galletas",
    "Heladería Cremhelado",
    "Carnes y Salchichonería",
    "Aseo Personal y Hogar",
    "Dotación y Deportes",
    "Accesorios y Varios"
)

# 8. Estructura completa de SEED_DATA
$seedObj = [PSCustomObject]@{
    store = [PSCustomObject]@{
        name = "Tienda y Abarrotes BRIAV32"
        nit = "800.130.432-1"
        phone = "312 456 7890"
        address = "Base Militar Brigada de Aviación 32 (BRIAV32)"
        city = "Colombia"
        currency = "$"
        currencyCode = "COP"
        ticketFooter = "¡Gracias por su compra en la Tienda BRIAV32! Honor y Patria."
        taxRate = 0
    }
    users = @(
        [PSCustomObject]@{
            id = "u-admin"
            username = "admin"
            passwordHash = ""
            salt = ""
            name = "Administrador BRIAV32"
            role = "admin"
            phone = "310 987 6543"
            active = $true
            createdAt = "2026-01-01T08:00:00"
        },
        [PSCustomObject]@{
            id = "u-ventas"
            username = "ventas"
            passwordHash = ""
            salt = ""
            name = "Cajero / Ventas BRIAV32"
            role = "ventas"
            phone = "320 876 5432"
            active = $true
            createdAt = "2026-01-01T08:00:00"
        }
    )
    categories = $categoriesList
    suppliers = $suppliersList
    customers = $clientsList
    products = $prodList
    purchases = $purchasesList
    sales = $salesList
    creditPayments = $creditPaymentsList
    priceHistory = $priceHistoryList
}

# Convertir a JSON
$jsonContent = $seedObj | ConvertTo-Json -Depth 10

# Escribir data/seed-data.js
$fileContent = "// Base de Datos de la Tienda de Barrio / Brigada de Aviación BRIAV32`nconst SEED_DATA = $jsonContent;`n"
[System.IO.File]::WriteAllText("data/seed-data.js", $fileContent, [System.Text.Encoding]::UTF8)

Write-Host "data/seed-data.js generado con éxito!"
Write-Host "Productos: $($prodList.Count)"
Write-Host "Clientes: $($clientsList.Count)"
Write-Host "Proveedores: $($suppliersList.Count)"
Write-Host "Compras registradas: $($purchasesList.Count)"
