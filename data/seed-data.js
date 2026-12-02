// Base de Datos de la Tienda de Barrio / Brigada de Aviación BRIAV32
const SEED_DATA = {
    "store":  {
                  "name":  "Tienda y Abarrotes BRIAV32",
                  "nit":  "800.130.432-1",
                  "phone":  "312 456 7890",
                  "address":  "Base Militar Brigada de Aviación 32 (BRIAV32)",
                  "city":  "Colombia",
                  "currency":  "$",
                  "currencyCode":  "COP",
                  "ticketFooter":  "¡Gracias por su compra en la Tienda BRIAV32! Honor y Patria.",
                  "taxRate":  0
              },
    "users":  [
                  {
                      "id":  "u-admin",
                      "username":  "admin",
                      "passwordHash": "",
                      "salt": "",
                      "name":  "Administrador BRIAV32",
                      "role":  "admin",
                      "phone":  "310 987 6543",
                      "active":  true,
                      "createdAt":  "2026-01-01T08:00:00"
                  },
                  {
                      "id":  "u-ventas",
                      "username":  "ventas",
                      "passwordHash": "",
                      "salt": "",
                      "name":  "Cajero / Ventas BRIAV32",
                      "role":  "ventas",
                      "phone":  "320 876 5432",
                      "active":  true,
                      "createdAt":  "2026-01-01T08:00:00"
                  }
              ],
    "categories":  [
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
                   ],
    "suppliers":  [
                      {
                          "id":  "sup-1",
                          "name":  "Productos Ramo",
                          "contact":  "Preventista Ramo",
                          "phone":  "01 8000 117266",
                          "address":  "Distribución Bogotá",
                          "category":  "Panadería y Ponqués"
                      },
                      {
                          "id":  "sup-2",
                          "name":  "Bimbo de Colombia",
                          "contact":  "Preventista Bimbo",
                          "phone":  "01 8000 912233",
                          "address":  "Ruta Tenjo/Bogotá",
                          "category":  "Panadería y Ponqués"
                      },
                      {
                          "id":  "sup-3",
                          "name":  "Helados Cremhelado",
                          "contact":  "Preventista Cremhelado",
                          "phone":  "01 8000 511122",
                          "address":  "Meals de Colombia",
                          "category":  "Heladería Cremhelado"
                      },
                      {
                          "id":  "sup-4",
                          "name":  "Olpar Alpina",
                          "contact":  "Distribuidor Alpina",
                          "phone":  "01 8000 523746",
                          "address":  "Sopó, Cundinamarca",
                          "category":  "Lácteos y Derivados"
                      },
                      {
                          "id":  "sup-5",
                          "name":  "Anacardi D.C.",
                          "contact":  "Distribuidor Anacardi",
                          "phone":  "311 456 7890",
                          "address":  "Zona Industrial",
                          "category":  "Snacks y Golosinas"
                      },
                      {
                          "id":  "sup-6",
                          "name":  "Rica Torta",
                          "contact":  "Rica Torta Preventa",
                          "phone":  "315 123 4567",
                          "address":  "Planta Panificadora",
                          "category":  "Panadería y Ponqués"
                      },
                      {
                          "id":  "sup-7",
                          "name":  "Delitortas Gómez",
                          "contact":  "Delitortas Preventa",
                          "phone":  "312 345 6789",
                          "address":  "Distribuidora Local",
                          "category":  "Panadería y Ponqués"
                      },
                      {
                          "id":  "sup-8",
                          "name":  "Jugos Frutas Tropicales",
                          "contact":  "Ruta Frutas",
                          "phone":  "314 567 8901",
                          "address":  "Corabastos Bodega 2",
                          "category":  "Bebidas e Hidratantes"
                      },
                      {
                          "id":  "sup-9",
                          "name":  "Alquería Lácteos",
                          "contact":  "Ruta Alquería",
                          "phone":  "01 8000 914040",
                          "address":  "Cajicá",
                          "category":  "Lácteos y Derivados"
                      },
                      {
                          "id":  "sup-10",
                          "name":  "Super Ricas",
                          "contact":  "Preventa Súper Ricas",
                          "phone":  "310 987 6543",
                          "address":  "Bogotá D.C.",
                          "category":  "Snacks y Paquetes"
                      },
                      {
                          "id":  "sup-11",
                          "name":  "Olpar Zenú",
                          "contact":  "Preventa Zenú",
                          "phone":  "01 8000 519368",
                          "address":  "Industria de Alimentos Zenú",
                          "category":  "Carnes y Salchichonería"
                      },
                      {
                          "id":  "sup-12",
                          "name":  "Confitería Santa Ana",
                          "contact":  "Santa Ana Ventas",
                          "phone":  "313 876 5432",
                          "address":  "Central Mayorista",
                          "category":  "Dulcería y Chocolates"
                      },
                      {
                          "id":  "sup-13",
                          "name":  "Productos de Aseo",
                          "contact":  "Distribuidor Aseo",
                          "phone":  "320 111 2233",
                          "address":  "Distribución Bogotá",
                          "category":  "Aseo Personal y Hogar"
                      },
                      {
                          "id":  "sup-14",
                          "name":  "Panadería Tradicional",
                          "contact":  "Panadería Local",
                          "phone":  "318 222 3344",
                          "address":  "Punto Local",
                          "category":  "Panadería y Ponqués"
                      },
                      {
                          "id":  "sup-15",
                          "name":  "Yupi Paquetes",
                          "contact":  "Ruta Yupi",
                          "phone":  "01 8000 912345",
                          "address":  "Cali / Bogotá",
                          "category":  "Snacks y Paquetes"
                      }
                  ],
    "customers":  [
                      {
                          "id":  "c-1",
                          "name":  "SL 12 ARAGON FEMENINA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  560000,
                          "balance":  389400,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-2",
                          "name":  "DG VILLEGAS",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  500000,
                          "balance":  345450,
                          "notes":  "Grado: Dragoneante - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-3",
                          "name":  "SL 12 REYES",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  300000,
                          "balance":  191700,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-4",
                          "name":  "SL 18 SALAMANCA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  350000,
                          "balance":  234050,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-5",
                          "name":  "SL 18 CHEPE",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  570000,
                          "balance":  396700,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-6",
                          "name":  "SL 18 CAVIEDES",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  240000,
                          "balance":  143500,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-7",
                          "name":  "SL 18 GONZALEZ GUERRERO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  380000,
                          "balance":  254800,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-8",
                          "name":  "SL 18 FRANCO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  220000,
                          "balance":  127000,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-9",
                          "name":  "SL 18 OSSA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  840000,
                          "balance":  609600,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-10",
                          "name":  "SL 12 GARRIDO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  80000,
                          "balance":  23100,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-11",
                          "name":  "SL 12 HERNANDEZ",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  110000,
                          "balance":  49800,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-12",
                          "name":  "SL 18 MOLANO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  120000,
                          "balance":  51100,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-13",
                          "name":  "SL 18 OVIEDO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  180000,
                          "balance":  97600,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-14",
                          "name":  "SL 18 MORENO MASCULINO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  370000,
                          "balance":  245800,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-15",
                          "name":  "SL 18 DE LA PEÑA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  120000,
                          "balance":  53000,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-16",
                          "name":  "SL 12 FOSCA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  150000,
                          "balance":  78100,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-17",
                          "name":  "SL 18 CARDOZO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  220000,
                          "balance":  129900,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-18",
                          "name":  "SL 18 MOSQUERA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  270000,
                          "balance":  171500,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-19",
                          "name":  "SL 18 PEREZ RONCANCIO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  260000,
                          "balance":  161100,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-20",
                          "name":  "SL 18 LOPEZ",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  370000,
                          "balance":  245900,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-21",
                          "name":  "SL 18 PEREZ PIAMBA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  180000,
                          "balance":  101300,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-22",
                          "name":  "DG CELY",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  290000,
                          "balance":  182300,
                          "notes":  "Grado: Dragoneante - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-23",
                          "name":  "SL 18 DE LA HOZ",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  370000,
                          "balance":  245400,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-24",
                          "name":  "SL 18 DIAZ",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  240000,
                          "balance":  146000,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-25",
                          "name":  "SL 18 ALVARADO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  300000,
                          "balance":  195200,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-26",
                          "name":  "SL 18 GUTIERREZ",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  330000,
                          "balance":  213900,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-27",
                          "name":  "SL 18 BARBOSA FEMENINA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  480000,
                          "balance":  328500,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-28",
                          "name":  "SL 18 BUSTAMANTE",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  180000,
                          "balance":  100100,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-29",
                          "name":  "SL 18 MUÑOZ",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  160000,
                          "balance":  83600,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-30",
                          "name":  "SL 18 CUCHIMBA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  80000,
                          "balance":  21800,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-31",
                          "name":  "DG VALENCIA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  230000,
                          "balance":  140500,
                          "notes":  "Grado: Dragoneante - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-32",
                          "name":  "SL 18 GAVIRIA FEMENINA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  130000,
                          "balance":  59100,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-33",
                          "name":  "SL18 RIOS HERNANDEZ",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  180000,
                          "balance":  98400,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-34",
                          "name":  "DG RUIZ",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  370000,
                          "balance":  245300,
                          "notes":  "Grado: Dragoneante - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-35",
                          "name":  "SL18 TORRES ANTIGUA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  80000,
                          "balance":  20500,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-36",
                          "name":  "SL18 SANCHES GAITAN",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  330000,
                          "balance":  212800,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-37",
                          "name":  "SL18 SIMBAQUEBA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  160000,
                          "balance":  83500,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-38",
                          "name":  "SL18 ALDANA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  180000,
                          "balance":  98200,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-39",
                          "name":  "SL18 FLOREZ",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  240000,
                          "balance":  143800,
                          "notes":  "Grado: Soldado Regular - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-40",
                          "name":  "SLP DG CANTE",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  100000,
                          "balance":  37500,
                          "notes":  "Grado: Soldado Profesional - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-41",
                          "name":  "SLP GARZON",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  100000,
                          "balance":  34800,
                          "notes":  "Grado: Soldado Profesional - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-42",
                          "name":  "SLP FLOREZ CRISTIAN",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  110000,
                          "balance":  46300,
                          "notes":  "Grado: Soldado Profesional - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-43",
                          "name":  "SLP COLLAZOS",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  380000,
                          "balance":  253600,
                          "notes":  "Grado: Soldado Profesional - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-44",
                          "name":  "SP NIETO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  160000,
                          "balance":  81000,
                          "notes":  "Grado: Suboficial (Sargento) - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-45",
                          "name":  "C3 NUÑEZ",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  150000,
                          "balance":  79400,
                          "notes":  "Grado: Suboficial (Cabo) - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-46",
                          "name":  "SV SALAZAR",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  140000,
                          "balance":  66200,
                          "notes":  "Grado: Suboficial (Sargento) - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-47",
                          "name":  "SP LOPEZ",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  130000,
                          "balance":  64300,
                          "notes":  "Grado: Suboficial (Sargento) - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-48",
                          "name":  "C3 OROZCO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  140000,
                          "balance":  65900,
                          "notes":  "Grado: Suboficial (Cabo) - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-49",
                          "name":  "DG CAMELO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  90000,
                          "balance":  27000,
                          "notes":  "Grado: Dragoneante - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-50",
                          "name":  "CP DIAZ",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  200000,
                          "balance":  114900,
                          "notes":  "Grado: Suboficial (Cabo) - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-51",
                          "name":  "C3 PADILLA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  200000,
                          "balance":  111600,
                          "notes":  "Grado: Suboficial (Cabo) - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-52",
                          "name":  "SS MACHADO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  150000,
                          "balance":  77800,
                          "notes":  "Grado: Suboficial (Sargento) - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-53",
                          "name":  "SV BOLAÑOS",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  430000,
                          "balance":  288700,
                          "notes":  "Grado: Suboficial (Sargento) - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-54",
                          "name":  "SV ORTEGA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  130000,
                          "balance":  64000,
                          "notes":  "Grado: Suboficial (Sargento) - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-55",
                          "name":  "SS MONSALVE",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  110000,
                          "balance":  50000,
                          "notes":  "Grado: Suboficial (Sargento) - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-56",
                          "name":  "MY ROMERO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  160000,
                          "balance":  82800,
                          "notes":  "Grado: Oficial - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-57",
                          "name":  "TE LARA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  80000,
                          "balance":  19300,
                          "notes":  "Grado: Oficial - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-58",
                          "name":  "CT TAPIA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  90000,
                          "balance":  27800,
                          "notes":  "Grado: Oficial - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-59",
                          "name":  "SLP MORATO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  80000,
                          "balance":  24000,
                          "notes":  "Grado: Soldado Profesional - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-60",
                          "name":  "CT RUIZ",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  70000,
                          "balance":  15000,
                          "notes":  "Grado: Oficial - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-61",
                          "name":  "SS MACHADO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  80000,
                          "balance":  26500,
                          "notes":  "Grado: Suboficial (Sargento) - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-62",
                          "name":  "SLP ORTIZ",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  60000,
                          "balance":  9500,
                          "notes":  "Grado: Soldado Profesional - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-63",
                          "name":  "SV ALVAREZ",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  60000,
                          "balance":  7500,
                          "notes":  "Grado: Suboficial (Sargento) - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-64",
                          "name":  "CP UNGRIA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  480000,
                          "balance":  334100,
                          "notes":  "Grado: Suboficial (Cabo) - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-65",
                          "name":  "EDINSON CIVIL",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  160000,
                          "balance":  85000,
                          "notes":  "Grado: Personal Civil - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-66",
                          "name":  "MY ROMERO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  90000,
                          "balance":  32000,
                          "notes":  "Grado: Oficial - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-67",
                          "name":  "TE MORAN",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  70000,
                          "balance":  16200,
                          "notes":  "Grado: Oficial - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-68",
                          "name":  "SS FORERO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  740000,
                          "balance":  529900,
                          "notes":  "Grado: Suboficial (Sargento) - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-69",
                          "name":  "SS REYES",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  200000,
                          "balance":  113300,
                          "notes":  "Grado: Suboficial (Sargento) - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-70",
                          "name":  "SV NIETO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  1330000,
                          "balance":  981400,
                          "notes":  "Grado: Suboficial (Sargento) - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-71",
                          "name":  "SLP GARZON",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  190000,
                          "balance":  105000,
                          "notes":  "Grado: Soldado Profesional - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-72",
                          "name":  "SLP SARMIENTO",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  290000,
                          "balance":  183600,
                          "notes":  "Grado: Soldado Profesional - Deuda registrada al corte de Noviembre"
                      },
                      {
                          "id":  "c-73",
                          "name":  "SV TRIANA",
                          "phone":  "310 000 0000",
                          "address":  "Unidad Militar BRIAV32",
                          "creditLimit":  60000,
                          "balance":  8000,
                          "notes":  "Grado: Suboficial (Sargento) - Deuda registrada al corte de Noviembre"
                      }
                  ],
    "products":  [
                     {
                         "id":  "p-1",
                         "barcode":  "7709000001",
                         "name":  "CHICHARRON PAQUETE ANACARDI",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Paquete",
                         "costPrice":  1500,
                         "salePrice":  2000,
                         "stock":  20,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-2",
                         "barcode":  "7709000002",
                         "name":  "ROSQUILLAS PAQUETE ANACARDI",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Paquete",
                         "costPrice":  1500,
                         "salePrice":  2000,
                         "stock":  3,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-3",
                         "barcode":  "7709000003",
                         "name":  "PLATANITOS ANACARDI",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Lata",
                         "costPrice":  1150,
                         "salePrice":  1500,
                         "stock":  3,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-4",
                         "barcode":  "7709000004",
                         "name":  "TOSTI EMPANADAS YUPI",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1300,
                         "salePrice":  1700,
                         "stock":  1,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-5",
                         "barcode":  "7709000005",
                         "name":  "PAPAS RISADAS YUPI",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  2,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-6",
                         "barcode":  "7709000006",
                         "name":  "TODO RICO GOLPE YUPI",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  184,
                         "minStock":  10,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-7",
                         "barcode":  "7709000007",
                         "name":  "TOZINETA PIQUITOS YUPI",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  1500,
                         "salePrice":  2000,
                         "stock":  4,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-8",
                         "barcode":  "7709000008",
                         "name":  "ANILLOS DE CEBOLLA YUPI",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  1500,
                         "salePrice":  2000,
                         "stock":  1,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-9",
                         "barcode":  "7709000009",
                         "name":  "PALOMITAS CARAMELO Y QUESO YUPI",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  10,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-10",
                         "barcode":  "7709000010",
                         "name":  "CHEETOS YUPI AMARILLOS",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  1750,
                         "salePrice":  2300,
                         "stock":  14,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-11",
                         "barcode":  "7709000011",
                         "name":  "TODO RICO GRANDE SUPER RICAS",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  6100,
                         "salePrice":  8000,
                         "stock":  5,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-12",
                         "barcode":  "7709000012",
                         "name":  "GALLETAS MAXCOCO ANACARDI",
                         "category":  "Galletas",
                         "unit":  "Unidad",
                         "costPrice":  1500,
                         "salePrice":  2000,
                         "stock":  16,
                         "minStock":  5,
                         "icon":  "🍪"
                     },
                     {
                         "id":  "p-13",
                         "barcode":  "7709000013",
                         "name":  "PAN JAMON CON QUESO PECOSO",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  2,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-14",
                         "barcode":  "7709000014",
                         "name":  "PAN DE LA ABUELA",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1500,
                         "salePrice":  2000,
                         "stock":  6,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-15",
                         "barcode":  "7709000015",
                         "name":  "PAN CHICHARRONA",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  10,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-16",
                         "barcode":  "7709000016",
                         "name":  "TORTAS DELITORTAS BRASO REINA Y PERAS",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1500,
                         "salePrice":  2000,
                         "stock":  27,
                         "minStock":  10,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-17",
                         "barcode":  "7709000017",
                         "name":  "BRAWNY PASTEL DELITORTA",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  14,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-18",
                         "barcode":  "7709000018",
                         "name":  "MILOJA DELITORTA",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  10,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-19",
                         "barcode":  "7709000019",
                         "name":  "DULCE MENTA SURTIDA ANACARDI",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  150,
                         "salePrice":  200,
                         "stock":  55,
                         "minStock":  10,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-20",
                         "barcode":  "7709000020",
                         "name":  "DULCE HALLS INDIVIDUALL ANACARDI",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  250,
                         "salePrice":  300,
                         "stock":  230,
                         "minStock":  10,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-21",
                         "barcode":  "7709000021",
                         "name":  "HALLS BARRA",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  18,
                         "minStock":  5,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-22",
                         "barcode":  "7709000022",
                         "name":  "TURRON DE MANI ANACARDI",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  1500,
                         "salePrice":  2000,
                         "stock":  5,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-23",
                         "barcode":  "7709000023",
                         "name":  "BOCADILLO VELEÑO ANACARDI",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  750,
                         "salePrice":  1000,
                         "stock":  7,
                         "minStock":  5,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-24",
                         "barcode":  "7709000024",
                         "name":  "PIAZZA",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  750,
                         "salePrice":  1000,
                         "stock":  55,
                         "minStock":  10,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-25",
                         "barcode":  "7709000025",
                         "name":  "GALLETAS DUX",
                         "category":  "Galletas",
                         "unit":  "Unidad",
                         "costPrice":  1350,
                         "salePrice":  1800,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🍪"
                     },
                     {
                         "id":  "p-26",
                         "barcode":  "7709000026",
                         "name":  "GALLETA OREO",
                         "category":  "Galletas",
                         "unit":  "Unidad",
                         "costPrice":  1650,
                         "salePrice":  2200,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🍪"
                     },
                     {
                         "id":  "p-27",
                         "barcode":  "7709000027",
                         "name":  "GALLETAS TOSH ANACARDI",
                         "category":  "Galletas",
                         "unit":  "Unidad",
                         "costPrice":  1000,
                         "salePrice":  1300,
                         "stock":  7,
                         "minStock":  5,
                         "icon":  "🍪"
                     },
                     {
                         "id":  "p-28",
                         "barcode":  "7709000028",
                         "name":  "GALLETA CLUB SOCIAL ANACARDI",
                         "category":  "Galletas",
                         "unit":  "Unidad",
                         "costPrice":  1350,
                         "salePrice":  1800,
                         "stock":  16,
                         "minStock":  5,
                         "icon":  "🍪"
                     },
                     {
                         "id":  "p-29",
                         "barcode":  "7709000029",
                         "name":  "GALLETAS FESTIVAL RECREO X 6 ANACARDI",
                         "category":  "Galletas",
                         "unit":  "Unidad",
                         "costPrice":  1350,
                         "salePrice":  1800,
                         "stock":  10,
                         "minStock":  5,
                         "icon":  "🍪"
                     },
                     {
                         "id":  "p-30",
                         "barcode":  "7709000030",
                         "name":  "MILLOS MASMELOS INDIVIDUAL",
                         "category":  "Varios / Otros",
                         "unit":  "Unidad",
                         "costPrice":  250,
                         "salePrice":  300,
                         "stock":  14,
                         "minStock":  5,
                         "icon":  "📦"
                     },
                     {
                         "id":  "p-31",
                         "barcode":  "7709000031",
                         "name":  "BOMBOMBUN ANACARDI",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  450,
                         "salePrice":  600,
                         "stock":  24,
                         "minStock":  10,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-32",
                         "barcode":  "7709000032",
                         "name":  "CHICLES TRIDENT ANACARDI",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  300,
                         "salePrice":  400,
                         "stock":  120,
                         "minStock":  10,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-33",
                         "barcode":  "7709000033",
                         "name":  "GOMITA TRULULU ANACARDI",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  250,
                         "salePrice":  300,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-34",
                         "barcode":  "7709000034",
                         "name":  "DULCE COFFE ANACARDI",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  150,
                         "salePrice":  200,
                         "stock":  201,
                         "minStock":  10,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-35",
                         "barcode":  "7709000035",
                         "name":  "DULCE SUPERCOCO ANACARDI",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  250,
                         "salePrice":  300,
                         "stock":  21,
                         "minStock":  10,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-36",
                         "barcode":  "7709000036",
                         "name":  "GALLETAS GLACITAS",
                         "category":  "Galletas",
                         "unit":  "Unidad",
                         "costPrice":  1150,
                         "salePrice":  1500,
                         "stock":  42,
                         "minStock":  10,
                         "icon":  "🍪"
                     },
                     {
                         "id":  "p-37",
                         "barcode":  "7709000037",
                         "name":  "MANI MIXTURE ANACARDI",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  1500,
                         "salePrice":  2000,
                         "stock":  31,
                         "minStock":  10,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-38",
                         "barcode":  "7709000038",
                         "name":  "MANI ESPECIAL PASAS",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  4,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-39",
                         "barcode":  "7709000039",
                         "name":  "MANI LA ESPECIAL SAL",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  15,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-40",
                         "barcode":  "7709000040",
                         "name":  "MANI ESPECIAL PIMIENTA",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  2650,
                         "salePrice":  3500,
                         "stock":  12,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-41",
                         "barcode":  "7709000041",
                         "name":  "GOMITAS TROLLI GOMAS",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-42",
                         "barcode":  "7709000042",
                         "name":  "GOMITAS GRISLI CLASICA",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  26,
                         "minStock":  10,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-43",
                         "barcode":  "7709000043",
                         "name":  "TAKIS BIMBO",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  2650,
                         "salePrice":  3500,
                         "stock":  28,
                         "minStock":  10,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-44",
                         "barcode":  "7709000044",
                         "name":  "TORTA BIMBO TRES LECHES PONQUE",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  6100,
                         "salePrice":  8000,
                         "stock":  18,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-45",
                         "barcode":  "7709000045",
                         "name":  "PONQUE TORTA RAMO",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  6100,
                         "salePrice":  8000,
                         "stock":  14,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-46",
                         "barcode":  "7709000046",
                         "name":  "PANQUE VAINILLA BIMBO",
                         "category":  "Varios / Otros",
                         "unit":  "Unidad",
                         "costPrice":  1650,
                         "salePrice":  2200,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "📦"
                     },
                     {
                         "id":  "p-47",
                         "barcode":  "7709000047",
                         "name":  "BIMBOLETES BIMBO",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1650,
                         "salePrice":  2200,
                         "stock":  8,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-48",
                         "barcode":  "7709000048",
                         "name":  "KEQUITO BIMBO",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1650,
                         "salePrice":  2200,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-49",
                         "barcode":  "7709000049",
                         "name":  "BROWNIE BIMBO",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  32,
                         "minStock":  10,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-50",
                         "barcode":  "7709000050",
                         "name":  "SUBMARINO BIMBO",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1500,
                         "salePrice":  2000,
                         "stock":  11,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-51",
                         "barcode":  "7709000051",
                         "name":  "PINGUINOS BIMBO",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  2900,
                         "salePrice":  3800,
                         "stock":  36,
                         "minStock":  10,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-52",
                         "barcode":  "7709000052",
                         "name":  "TAJADA TIPO GALA BUENAZO BIMBO",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-53",
                         "barcode":  "7709000053",
                         "name":  "ROSQUILLAS PAQUETE BIMBO",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Paquete",
                         "costPrice":  1650,
                         "salePrice":  2200,
                         "stock":  8,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-54",
                         "barcode":  "7709000054",
                         "name":  "MINI PAN DE BONO BIMBO",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  4,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-55",
                         "barcode":  "7709000055",
                         "name":  "ACHIRAS BIMBO",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  7,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-56",
                         "barcode":  "7709000056",
                         "name":  "GATORADE ELECTROLIT",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  4550,
                         "salePrice":  6000,
                         "stock":  17,
                         "minStock":  5,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-57",
                         "barcode":  "7709000057",
                         "name":  "POWER",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  2650,
                         "salePrice":  3500,
                         "stock":  21,
                         "minStock":  10,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-58",
                         "barcode":  "7709000058",
                         "name":  "GATORADE",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  3050,
                         "salePrice":  4000,
                         "stock":  31,
                         "minStock":  10,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-59",
                         "barcode":  "7709000059",
                         "name":  "ALOE",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  17,
                         "minStock":  5,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-60",
                         "barcode":  "7709000060",
                         "name":  "JUGOS DEL VALLE PERSONAL",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  1500,
                         "salePrice":  2000,
                         "stock":  31,
                         "minStock":  10,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-61",
                         "barcode":  "7709000061",
                         "name":  "VALLE 1.5",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Botella 1.5L",
                         "costPrice":  4550,
                         "salePrice":  6000,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-62",
                         "barcode":  "7709000062",
                         "name":  "AGUA CON GAS PERSONAL",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  1650,
                         "salePrice":  2200,
                         "stock":  33,
                         "minStock":  10,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-63",
                         "barcode":  "7709000063",
                         "name":  "AGUA MANZANA BRISA",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  12,
                         "minStock":  5,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-64",
                         "barcode":  "7709000064",
                         "name":  "COCA COLA MINI",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  1650,
                         "salePrice":  2200,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-65",
                         "barcode":  "7709000065",
                         "name":  "JUGO HIT",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  24,
                         "minStock":  10,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-66",
                         "barcode":  "7709000066",
                         "name":  "COCA COLA LATA",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Lata",
                         "costPrice":  2650,
                         "salePrice":  3500,
                         "stock":  9,
                         "minStock":  5,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-67",
                         "barcode":  "7709000067",
                         "name":  "CANADA DRY BOTELLA VIDRIO",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Botella",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  24,
                         "minStock":  10,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-68",
                         "barcode":  "7709000068",
                         "name":  "AGUA LITRO",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Botella 1.5L",
                         "costPrice":  1650,
                         "salePrice":  2200,
                         "stock":  16,
                         "minStock":  5,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-69",
                         "barcode":  "7709000069",
                         "name":  "SPEED MAX",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  35,
                         "minStock":  10,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-70",
                         "barcode":  "7709000070",
                         "name":  "GASEOSA QUATRO - SPRITE",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  19,
                         "minStock":  5,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-71",
                         "barcode":  "7709000071",
                         "name":  "MISTER TEA",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  42,
                         "minStock":  10,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-72",
                         "barcode":  "7709000072",
                         "name":  "BRETAÑA BOTELLA VIDRIO y LATA",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Lata",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  19,
                         "minStock":  5,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-73",
                         "barcode":  "7709000073",
                         "name":  "YOGUR VASO ALPINA",
                         "category":  "Lácteos y Derivados",
                         "unit":  "Vaso",
                         "costPrice":  2750,
                         "salePrice":  3600,
                         "stock":  3,
                         "minStock":  5,
                         "icon":  "🥛"
                     },
                     {
                         "id":  "p-74",
                         "barcode":  "7709000074",
                         "name":  "YOGURT FINESSE FRE-MEL ALPINA",
                         "category":  "Lácteos y Derivados",
                         "unit":  "Unidad",
                         "costPrice":  2800,
                         "salePrice":  3700,
                         "stock":  3,
                         "minStock":  5,
                         "icon":  "🥛"
                     },
                     {
                         "id":  "p-75",
                         "barcode":  "7709000075",
                         "name":  "YOGUR GRIEGO ALPINA",
                         "category":  "Lácteos y Derivados",
                         "unit":  "Unidad",
                         "costPrice":  4950,
                         "salePrice":  6500,
                         "stock":  13,
                         "minStock":  5,
                         "icon":  "🥛"
                     },
                     {
                         "id":  "p-76",
                         "barcode":  "7709000076",
                         "name":  "AVENA ORIGINAL Y CANELA ALPINA",
                         "category":  "Lácteos y Derivados",
                         "unit":  "Unidad",
                         "costPrice":  3050,
                         "salePrice":  4000,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🥛"
                     },
                     {
                         "id":  "p-77",
                         "barcode":  "7709000077",
                         "name":  "AVENA BOTELLA ALPINA",
                         "category":  "Lácteos y Derivados",
                         "unit":  "Botella",
                         "costPrice":  3400,
                         "salePrice":  4500,
                         "stock":  8,
                         "minStock":  5,
                         "icon":  "🥛"
                     },
                     {
                         "id":  "p-78",
                         "barcode":  "7709000078",
                         "name":  "KUMIS ALPINA",
                         "category":  "Lácteos y Derivados",
                         "unit":  "Unidad",
                         "costPrice":  2800,
                         "salePrice":  3700,
                         "stock":  9,
                         "minStock":  5,
                         "icon":  "🥛"
                     },
                     {
                         "id":  "p-79",
                         "barcode":  "7709000079",
                         "name":  "ALQUEMIX FLIPS ALQUERIA",
                         "category":  "Lácteos y Derivados",
                         "unit":  "Unidad",
                         "costPrice":  3050,
                         "salePrice":  4000,
                         "stock":  17,
                         "minStock":  5,
                         "icon":  "🥛"
                     },
                     {
                         "id":  "p-80",
                         "barcode":  "7709000080",
                         "name":  "BONYUR SURTIDO ALPINA",
                         "category":  "Lácteos y Derivados",
                         "unit":  "Unidad",
                         "costPrice":  3200,
                         "salePrice":  4200,
                         "stock":  54,
                         "minStock":  10,
                         "icon":  "🥛"
                     },
                     {
                         "id":  "p-81",
                         "barcode":  "7709000081",
                         "name":  "TANGELO PEQUEÑO ALQUERIA",
                         "category":  "Lácteos y Derivados",
                         "unit":  "Unidad",
                         "costPrice":  1500,
                         "salePrice":  2000,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🥛"
                     },
                     {
                         "id":  "p-82",
                         "barcode":  "7709000082",
                         "name":  "TANGELO GRANDE ALQUERIA",
                         "category":  "Lácteos y Derivados",
                         "unit":  "Unidad",
                         "costPrice":  1650,
                         "salePrice":  2200,
                         "stock":  12,
                         "minStock":  5,
                         "icon":  "🥛"
                     },
                     {
                         "id":  "p-83",
                         "barcode":  "7709000083",
                         "name":  "NECTAR FRUTTO CAJA ALPINA",
                         "category":  "Lácteos y Derivados",
                         "unit":  "Caja",
                         "costPrice":  1500,
                         "salePrice":  2000,
                         "stock":  15,
                         "minStock":  5,
                         "icon":  "🥛"
                     },
                     {
                         "id":  "p-84",
                         "barcode":  "7709000084",
                         "name":  "LECHE EN CAJA ALPINA",
                         "category":  "Lácteos y Derivados",
                         "unit":  "Caja",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  8,
                         "minStock":  5,
                         "icon":  "🥛"
                     },
                     {
                         "id":  "p-85",
                         "barcode":  "7709000085",
                         "name":  "ALPIN CHOCO-FRESA-VAINILL ALPINA LECHE",
                         "category":  "Lácteos y Derivados",
                         "unit":  "Unidad",
                         "costPrice":  2600,
                         "salePrice":  3400,
                         "stock":  45,
                         "minStock":  10,
                         "icon":  "🥛"
                     },
                     {
                         "id":  "p-86",
                         "barcode":  "7709000086",
                         "name":  "SALCHICHON POLLO",
                         "category":  "Carnes y Salchichonería",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🌭"
                     },
                     {
                         "id":  "p-87",
                         "barcode":  "7709000087",
                         "name":  "SALCHICHON CARNE",
                         "category":  "Carnes y Salchichonería",
                         "unit":  "Unidad",
                         "costPrice":  2450,
                         "salePrice":  3200,
                         "stock":  26,
                         "minStock":  10,
                         "icon":  "🌭"
                     },
                     {
                         "id":  "p-88",
                         "barcode":  "7709000088",
                         "name":  "SALCHICHON CERVERONI",
                         "category":  "Carnes y Salchichonería",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  18,
                         "minStock":  5,
                         "icon":  "🌭"
                     },
                     {
                         "id":  "p-89",
                         "barcode":  "7709000089",
                         "name":  "SALCHICHON SNACK",
                         "category":  "Carnes y Salchichonería",
                         "unit":  "Unidad",
                         "costPrice":  2650,
                         "salePrice":  3500,
                         "stock":  44,
                         "minStock":  10,
                         "icon":  "🌭"
                     },
                     {
                         "id":  "p-90",
                         "barcode":  "7709000090",
                         "name":  "QUESADILLAS ANACARDI",
                         "category":  "Varios / Otros",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  33,
                         "minStock":  10,
                         "icon":  "📦"
                     },
                     {
                         "id":  "p-91",
                         "barcode":  "7709000091",
                         "name":  "GALLETAS GOL ANACARDI",
                         "category":  "Galletas",
                         "unit":  "Unidad",
                         "costPrice":  1500,
                         "salePrice":  2000,
                         "stock":  23,
                         "minStock":  10,
                         "icon":  "🍪"
                     },
                     {
                         "id":  "p-92",
                         "barcode":  "7709000092",
                         "name":  "CHOCOLATINA JET ANACARDI",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  1150,
                         "salePrice":  1500,
                         "stock":  129,
                         "minStock":  10,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-93",
                         "barcode":  "7709000093",
                         "name":  "BROWNIE AZUL ANACARDI",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-94",
                         "barcode":  "7709000094",
                         "name":  "TORTA JUNIOR DELITORTA",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-95",
                         "barcode":  "7709000095",
                         "name":  "CHOCORRAMO RAMO",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  44,
                         "minStock":  10,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-96",
                         "barcode":  "7709000096",
                         "name":  "BROWNIE RAMO",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  22,
                         "minStock":  10,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-97",
                         "barcode":  "7709000097",
                         "name":  "GALA RAMO",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  2050,
                         "salePrice":  2700,
                         "stock":  2,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-98",
                         "barcode":  "7709000098",
                         "name":  "GANSITO RAMO",
                         "category":  "Varios / Otros",
                         "unit":  "Unidad",
                         "costPrice":  1650,
                         "salePrice":  2200,
                         "stock":  18,
                         "minStock":  5,
                         "icon":  "📦"
                     },
                     {
                         "id":  "p-99",
                         "barcode":  "7709000099",
                         "name":  "CHOCOSO BIMBO",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  10,
                         "minStock":  5,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-100",
                         "barcode":  "7709000100",
                         "name":  "CHOCOLITA",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-101",
                         "barcode":  "7709000101",
                         "name":  "CHOCOLATINA JUMBO",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  3400,
                         "salePrice":  4500,
                         "stock":  28,
                         "minStock":  10,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-102",
                         "barcode":  "7709000102",
                         "name":  "JUGOS NATURALES",
                         "category":  "Varios / Otros",
                         "unit":  "Unidad",
                         "costPrice":  2150,
                         "salePrice":  2800,
                         "stock":  27,
                         "minStock":  10,
                         "icon":  "📦"
                     },
                     {
                         "id":  "p-103",
                         "barcode":  "7709000103",
                         "name":  "AVENAS NATURAL",
                         "category":  "Lácteos y Derivados",
                         "unit":  "Unidad",
                         "costPrice":  2150,
                         "salePrice":  2800,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🥛"
                     },
                     {
                         "id":  "p-104",
                         "barcode":  "7709000104",
                         "name":  "AVENA PRO AUTENTICA ALQUERIA",
                         "category":  "Lácteos y Derivados",
                         "unit":  "Unidad",
                         "costPrice":  2650,
                         "salePrice":  3500,
                         "stock":  14,
                         "minStock":  5,
                         "icon":  "🥛"
                     },
                     {
                         "id":  "p-105",
                         "barcode":  "7709000105",
                         "name":  "GELATINA",
                         "category":  "Varios / Otros",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  21,
                         "minStock":  10,
                         "icon":  "📦"
                     },
                     {
                         "id":  "p-106",
                         "barcode":  "7709000106",
                         "name":  "MILO",
                         "category":  "Varios / Otros",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  78,
                         "minStock":  10,
                         "icon":  "📦"
                     },
                     {
                         "id":  "p-107",
                         "barcode":  "7709000107",
                         "name":  "GASEOSA POSTOBON PET",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  78,
                         "minStock":  10,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-108",
                         "barcode":  "7709000108",
                         "name":  "NATU MALTA",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  49,
                         "minStock":  5,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-109",
                         "barcode":  "7709000109",
                         "name":  "NATU MALTA LITRO",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Botella 1.5L",
                         "costPrice":  3400,
                         "salePrice":  4500,
                         "stock":  8,
                         "minStock":  5,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-110",
                         "barcode":  "7709000110",
                         "name":  "MINI BROWNIE COMAPAN",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  2150,
                         "salePrice":  2800,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-111",
                         "barcode":  "7709000111",
                         "name":  "LOLITA TIPO GALA",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1500,
                         "salePrice":  2000,
                         "stock":  32,
                         "minStock":  10,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-112",
                         "barcode":  "7709000112",
                         "name":  "H2O",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  32,
                         "minStock":  5,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-113",
                         "barcode":  "7709000113",
                         "name":  "GASEOSA KOLAROMAN",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  11,
                         "minStock":  5,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-114",
                         "barcode":  "7709000114",
                         "name":  "FRUTA",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  3050,
                         "salePrice":  4000,
                         "stock":  11,
                         "minStock":  5,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-115",
                         "barcode":  "7709000115",
                         "name":  "QUATRO 1.5",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Botella 1.5L",
                         "costPrice":  4950,
                         "salePrice":  6500,
                         "stock":  41,
                         "minStock":  10,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-116",
                         "barcode":  "7709000116",
                         "name":  "ALMOJABANA",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1500,
                         "salePrice":  2000,
                         "stock":  41,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-117",
                         "barcode":  "7709000117",
                         "name":  "BARRILETE",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  450,
                         "salePrice":  600,
                         "stock":  5,
                         "minStock":  5,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-118",
                         "barcode":  "7709000118",
                         "name":  "DEDOS DE QUESO Y BOCADILLO",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  50,
                         "minStock":  10,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-119",
                         "barcode":  "7709000119",
                         "name":  "DULCE CHOCOBREAK",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  400,
                         "salePrice":  500,
                         "stock":  50,
                         "minStock":  5,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-120",
                         "barcode":  "7709000120",
                         "name":  "EMPANADAS FRITOS",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-121",
                         "barcode":  "7709000121",
                         "name":  "GALLETA WAFER X PAQUETE",
                         "category":  "Galletas",
                         "unit":  "Paquete",
                         "costPrice":  2650,
                         "salePrice":  3500,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🍪"
                     },
                     {
                         "id":  "p-122",
                         "barcode":  "7709000122",
                         "name":  "GALLETAS DUCALES",
                         "category":  "Galletas",
                         "unit":  "Unidad",
                         "costPrice":  1200,
                         "salePrice":  1600,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🍪"
                     },
                     {
                         "id":  "p-123",
                         "barcode":  "7709000123",
                         "name":  "PAN ESPECIAL",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  2650,
                         "salePrice":  3500,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-124",
                         "barcode":  "7709000124",
                         "name":  "PANELITA CUADRADA PEQUEÑA ANACARDI",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  250,
                         "salePrice":  300,
                         "stock":  10,
                         "minStock":  5,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-125",
                         "barcode":  "7709000125",
                         "name":  "PANELITA DIANITA ANACARDI",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  1150,
                         "salePrice":  1500,
                         "stock":  10,
                         "minStock":  5,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-126",
                         "barcode":  "7709000126",
                         "name":  "PASTELES - AREPAS -FLAUTAS FRITOS",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-127",
                         "barcode":  "7709000127",
                         "name":  "TALCO YODORA",
                         "category":  "Aseo Personal y Hogar",
                         "unit":  "Unidad",
                         "costPrice":  4950,
                         "salePrice":  6500,
                         "stock":  4,
                         "minStock":  5,
                         "icon":  "🧼"
                     },
                     {
                         "id":  "p-128",
                         "barcode":  "7709000128",
                         "name":  "PAPEL HIGIENICO",
                         "category":  "Aseo Personal y Hogar",
                         "unit":  "Unidad",
                         "costPrice":  2650,
                         "salePrice":  3500,
                         "stock":  16,
                         "minStock":  5,
                         "icon":  "🧼"
                     },
                     {
                         "id":  "p-129",
                         "barcode":  "7709000129",
                         "name":  "JABON PROTEX",
                         "category":  "Aseo Personal y Hogar",
                         "unit":  "Unidad",
                         "costPrice":  3650,
                         "salePrice":  4800,
                         "stock":  16,
                         "minStock":  5,
                         "icon":  "🧼"
                     },
                     {
                         "id":  "p-130",
                         "barcode":  "7709000130",
                         "name":  "JABON JHONSON",
                         "category":  "Aseo Personal y Hogar",
                         "unit":  "Unidad",
                         "costPrice":  3500,
                         "salePrice":  4600,
                         "stock":  14,
                         "minStock":  5,
                         "icon":  "🧼"
                     },
                     {
                         "id":  "p-131",
                         "barcode":  "7709000131",
                         "name":  "CREMA DENTAL COLGATE",
                         "category":  "Aseo Personal y Hogar",
                         "unit":  "Unidad",
                         "costPrice":  4200,
                         "salePrice":  5500,
                         "stock":  14,
                         "minStock":  5,
                         "icon":  "🧼"
                     },
                     {
                         "id":  "p-132",
                         "barcode":  "7709000132",
                         "name":  "CEPILLO DENTAL COLGATE",
                         "category":  "Aseo Personal y Hogar",
                         "unit":  "Unidad",
                         "costPrice":  2450,
                         "salePrice":  3200,
                         "stock":  20,
                         "minStock":  5,
                         "icon":  "🧼"
                     },
                     {
                         "id":  "p-133",
                         "barcode":  "7709000133",
                         "name":  "PAÑITOS HUMEDOS",
                         "category":  "Aseo Personal y Hogar",
                         "unit":  "Unidad",
                         "costPrice":  6100,
                         "salePrice":  8000,
                         "stock":  22,
                         "minStock":  10,
                         "icon":  "🧼"
                     },
                     {
                         "id":  "p-134",
                         "barcode":  "7709000134",
                         "name":  "DESODORANTE TUVO CREMA HOMBRE Y MUJER",
                         "category":  "Aseo Personal y Hogar",
                         "unit":  "Unidad",
                         "costPrice":  3400,
                         "salePrice":  4500,
                         "stock":  22,
                         "minStock":  5,
                         "icon":  "🧼"
                     },
                     {
                         "id":  "p-135",
                         "barcode":  "7709000135",
                         "name":  "PROTECTORES X 15",
                         "category":  "Aseo Personal y Hogar",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  3,
                         "minStock":  5,
                         "icon":  "🧼"
                     },
                     {
                         "id":  "p-136",
                         "barcode":  "7709000136",
                         "name":  "TOALLAS HIGIENICAS",
                         "category":  "Aseo Personal y Hogar",
                         "unit":  "Unidad",
                         "costPrice":  4550,
                         "salePrice":  6000,
                         "stock":  6,
                         "minStock":  5,
                         "icon":  "🧼"
                     },
                     {
                         "id":  "p-137",
                         "barcode":  "7709000137",
                         "name":  "TAMPONES",
                         "category":  "Aseo Personal y Hogar",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  6,
                         "minStock":  5,
                         "icon":  "🧼"
                     },
                     {
                         "id":  "p-138",
                         "barcode":  "7709000138",
                         "name":  "GEL TARRO ROLDAN",
                         "category":  "Aseo Personal y Hogar",
                         "unit":  "Unidad",
                         "costPrice":  9900,
                         "salePrice":  13000,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🧼"
                     },
                     {
                         "id":  "p-139",
                         "barcode":  "7709000139",
                         "name":  "ARETES MUJER",
                         "category":  "Accesorios y Varios",
                         "unit":  "Unidad",
                         "costPrice":  7600,
                         "salePrice":  10000,
                         "stock":  7,
                         "minStock":  5,
                         "icon":  "📦"
                     },
                     {
                         "id":  "p-140",
                         "barcode":  "7709000140",
                         "name":  "ESFERO",
                         "category":  "Accesorios y Varios",
                         "unit":  "Unidad",
                         "costPrice":  1150,
                         "salePrice":  1500,
                         "stock":  7,
                         "minStock":  5,
                         "icon":  "📦"
                     },
                     {
                         "id":  "p-141",
                         "barcode":  "7709000141",
                         "name":  "SUAVISANTE X 200 ML",
                         "category":  "Aseo Personal y Hogar",
                         "unit":  "Unidad",
                         "costPrice":  2050,
                         "salePrice":  2700,
                         "stock":  24,
                         "minStock":  10,
                         "icon":  "🧼"
                     },
                     {
                         "id":  "p-142",
                         "barcode":  "7709000142",
                         "name":  "MOÑA DE CABELLO SENCILLA",
                         "category":  "Accesorios y Varios",
                         "unit":  "Unidad",
                         "costPrice":  6100,
                         "salePrice":  8000,
                         "stock":  24,
                         "minStock":  10,
                         "icon":  "📦"
                     },
                     {
                         "id":  "p-143",
                         "barcode":  "7709000143",
                         "name":  "MOÑA DE CABELLO CON BORDEDO",
                         "category":  "Accesorios y Varios",
                         "unit":  "Unidad",
                         "costPrice":  7600,
                         "salePrice":  10000,
                         "stock":  27,
                         "minStock":  10,
                         "icon":  "📦"
                     },
                     {
                         "id":  "p-144",
                         "barcode":  "7709000144",
                         "name":  "CUCHILLAS DE AFEITAR Nº 4",
                         "category":  "Aseo Personal y Hogar",
                         "unit":  "Unidad",
                         "costPrice":  4200,
                         "salePrice":  5500,
                         "stock":  27,
                         "minStock":  5,
                         "icon":  "🧼"
                     },
                     {
                         "id":  "p-145",
                         "barcode":  "7709000145",
                         "name":  "UNIFORME DE DEPORTES COMPLETO",
                         "category":  "Dotación y Deportes",
                         "unit":  "Unidad",
                         "costPrice":  38000,
                         "salePrice":  50000,
                         "stock":  5,
                         "minStock":  2,
                         "icon":  "🎽"
                     },
                     {
                         "id":  "p-146",
                         "barcode":  "7709000146",
                         "name":  "PANTALON DE SUDADERA",
                         "category":  "Dotación y Deportes",
                         "unit":  "Unidad",
                         "costPrice":  38000,
                         "salePrice":  50000,
                         "stock":  5,
                         "minStock":  2,
                         "icon":  "🎽"
                     },
                     {
                         "id":  "p-147",
                         "barcode":  "7709000147",
                         "name":  "MEDIA NEGRA NORMAL",
                         "category":  "Dotación y Deportes",
                         "unit":  "Par",
                         "costPrice":  5300,
                         "salePrice":  7000,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🎽"
                     },
                     {
                         "id":  "p-148",
                         "barcode":  "7709000148",
                         "name":  "MEDIA NEGRA FINA",
                         "category":  "Dotación y Deportes",
                         "unit":  "Par",
                         "costPrice":  6100,
                         "salePrice":  8000,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🎽"
                     },
                     {
                         "id":  "p-149",
                         "barcode":  "7709000149",
                         "name":  "MEDIA BLANCA NORMAL",
                         "category":  "Dotación y Deportes",
                         "unit":  "Par",
                         "costPrice":  5300,
                         "salePrice":  7000,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🎽"
                     },
                     {
                         "id":  "p-150",
                         "barcode":  "7709000150",
                         "name":  "MEDIA BLANCA FINA",
                         "category":  "Dotación y Deportes",
                         "unit":  "Par",
                         "costPrice":  6100,
                         "salePrice":  8000,
                         "stock":  5,
                         "minStock":  5,
                         "icon":  "🎽"
                     },
                     {
                         "id":  "p-151",
                         "barcode":  "7709000151",
                         "name":  "GORRA DE DEPORTES",
                         "category":  "Dotación y Deportes",
                         "unit":  "Unidad",
                         "costPrice":  19750,
                         "salePrice":  26000,
                         "stock":  5,
                         "minStock":  2,
                         "icon":  "🎽"
                     },
                     {
                         "id":  "p-152",
                         "barcode":  "7709000152",
                         "name":  "GAFAS OKLEY SENCILLA",
                         "category":  "Dotación y Deportes",
                         "unit":  "Unidad",
                         "costPrice":  91200,
                         "salePrice":  120000,
                         "stock":  0,
                         "minStock":  2,
                         "icon":  "🎽"
                     },
                     {
                         "id":  "p-153",
                         "barcode":  "7709000153",
                         "name":  "GAFAS OKLEY 5 LENTES",
                         "category":  "Dotación y Deportes",
                         "unit":  "Unidad",
                         "costPrice":  152000,
                         "salePrice":  200000,
                         "stock":  7,
                         "minStock":  2,
                         "icon":  "🎽"
                     },
                     {
                         "id":  "p-154",
                         "barcode":  "7709000154",
                         "name":  "CAMISA VERDE ALGODÓN",
                         "category":  "Dotación y Deportes",
                         "unit":  "Unidad",
                         "costPrice":  19000,
                         "salePrice":  25000,
                         "stock":  13,
                         "minStock":  2,
                         "icon":  "🎽"
                     },
                     {
                         "id":  "p-155",
                         "barcode":  "7709000155",
                         "name":  "PALETA TOSH CHOCOLATE",
                         "category":  "Galletas",
                         "unit":  "Unidad",
                         "costPrice":  3200,
                         "salePrice":  4200,
                         "stock":  19,
                         "minStock":  5,
                         "icon":  "🍪"
                     },
                     {
                         "id":  "p-156",
                         "barcode":  "7709000156",
                         "name":  "CONO CHOCOCONO CHOCOKRISPIS",
                         "category":  "Heladería Cremhelado",
                         "unit":  "Unidad",
                         "costPrice":  3400,
                         "salePrice":  4500,
                         "stock":  20,
                         "minStock":  5,
                         "icon":  "🍦"
                     },
                     {
                         "id":  "p-157",
                         "barcode":  "7709000157",
                         "name":  "PALETA POLET",
                         "category":  "Heladería Cremhelado",
                         "unit":  "Unidad",
                         "costPrice":  4550,
                         "salePrice":  6000,
                         "stock":  20,
                         "minStock":  5,
                         "icon":  "🍦"
                     },
                     {
                         "id":  "p-158",
                         "barcode":  "7709000158",
                         "name":  "GALLETA CON HELADO JUMBO",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  3200,
                         "salePrice":  4200,
                         "stock":  39,
                         "minStock":  10,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-159",
                         "barcode":  "7709000159",
                         "name":  "GALLETA CON HELADO NAPOLITANA",
                         "category":  "Galletas",
                         "unit":  "Unidad",
                         "costPrice":  2800,
                         "salePrice":  3700,
                         "stock":  39,
                         "minStock":  5,
                         "icon":  "🍪"
                     },
                     {
                         "id":  "p-160",
                         "barcode":  "7709000160",
                         "name":  "PALETA CHOCOLISTO COOKIES",
                         "category":  "Heladería Cremhelado",
                         "unit":  "Unidad",
                         "costPrice":  2150,
                         "salePrice":  2800,
                         "stock":  30,
                         "minStock":  10,
                         "icon":  "🍦"
                     },
                     {
                         "id":  "p-161",
                         "barcode":  "7709000161",
                         "name":  "CONO CHOCOCONO AZUL",
                         "category":  "Heladería Cremhelado",
                         "unit":  "Unidad",
                         "costPrice":  3050,
                         "salePrice":  4000,
                         "stock":  31,
                         "minStock":  10,
                         "icon":  "🍦"
                     },
                     {
                         "id":  "p-162",
                         "barcode":  "7709000162",
                         "name":  "CONO CHOCOCONO AMARILLO",
                         "category":  "Heladería Cremhelado",
                         "unit":  "Unidad",
                         "costPrice":  3050,
                         "salePrice":  4000,
                         "stock":  79,
                         "minStock":  10,
                         "icon":  "🍦"
                     },
                     {
                         "id":  "p-163",
                         "barcode":  "7709000163",
                         "name":  "HELADO CASERO",
                         "category":  "Heladería Cremhelado",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  79,
                         "minStock":  10,
                         "icon":  "🍦"
                     },
                     {
                         "id":  "p-164",
                         "barcode":  "7709000164",
                         "name":  "HELADO ARTESANAL TRES LECHES",
                         "category":  "Lácteos y Derivados",
                         "unit":  "Unidad",
                         "costPrice":  2800,
                         "salePrice":  3700,
                         "stock":  45,
                         "minStock":  5,
                         "icon":  "🥛"
                     },
                     {
                         "id":  "p-165",
                         "barcode":  "7709000165",
                         "name":  "PALETA ALOHA MIX FRUTOS ROJOS",
                         "category":  "Heladería Cremhelado",
                         "unit":  "Unidad",
                         "costPrice":  2650,
                         "salePrice":  3500,
                         "stock":  34,
                         "minStock":  10,
                         "icon":  "🍦"
                     },
                     {
                         "id":  "p-166",
                         "barcode":  "7709000166",
                         "name":  "PALETA ALOHA LIMON O NARANJA",
                         "category":  "Heladería Cremhelado",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  34,
                         "minStock":  5,
                         "icon":  "🍦"
                     },
                     {
                         "id":  "p-167",
                         "barcode":  "7709000167",
                         "name":  "VASO ALOHA KOLA",
                         "category":  "Heladería Cremhelado",
                         "unit":  "Vaso",
                         "costPrice":  3500,
                         "salePrice":  4600,
                         "stock":  20,
                         "minStock":  5,
                         "icon":  "🍦"
                     },
                     {
                         "id":  "p-168",
                         "barcode":  "7709000168",
                         "name":  "PALETA JET",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  4550,
                         "salePrice":  6000,
                         "stock":  17,
                         "minStock":  5,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-169",
                         "barcode":  "7709000169",
                         "name":  "CONO BOCATO FRESA",
                         "category":  "Heladería Cremhelado",
                         "unit":  "Unidad",
                         "costPrice":  4550,
                         "salePrice":  6000,
                         "stock":  9,
                         "minStock":  5,
                         "icon":  "🍦"
                     },
                     {
                         "id":  "p-170",
                         "barcode":  "7709000170",
                         "name":  "CIGARRILLO ROTHMANS AZUL",
                         "category":  "Accesorios y Varios",
                         "unit":  "Unidad",
                         "costPrice":  6850,
                         "salePrice":  9000,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "📦"
                     },
                     {
                         "id":  "p-171",
                         "barcode":  "7709000171",
                         "name":  "CIGARRILLO MALBORO",
                         "category":  "Accesorios y Varios",
                         "unit":  "Unidad",
                         "costPrice":  7600,
                         "salePrice":  10000,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "📦"
                     },
                     {
                         "id":  "p-172",
                         "barcode":  "7709000172",
                         "name":  "CIGARRILLO LUKY",
                         "category":  "Accesorios y Varios",
                         "unit":  "Unidad",
                         "costPrice":  7600,
                         "salePrice":  10000,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "📦"
                     },
                     {
                         "id":  "p-173",
                         "barcode":  "7709000173",
                         "name":  "CROASAN PAN",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1500,
                         "salePrice":  2000,
                         "stock":  25,
                         "minStock":  10,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-174",
                         "barcode":  "7709000174",
                         "name":  "CHICLES TRIDENT X 18 CAJA o SOBRE",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Caja",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  55,
                         "minStock":  10,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-175",
                         "barcode":  "7709000175",
                         "name":  "BUBALU",
                         "category":  "Varios / Otros",
                         "unit":  "Unidad",
                         "costPrice":  300,
                         "salePrice":  400,
                         "stock":  55,
                         "minStock":  5,
                         "icon":  "📦"
                     },
                     {
                         "id":  "p-176",
                         "barcode":  "7709000176",
                         "name":  "DONAS BIMBO",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  2650,
                         "salePrice":  3500,
                         "stock":  30,
                         "minStock":  10,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-177",
                         "barcode":  "7709000177",
                         "name":  "BUENAZO CROAZAN BIMBO",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  30,
                         "minStock":  10,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-178",
                         "barcode":  "7709000178",
                         "name":  "TOSTACOS RAMO",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  2150,
                         "salePrice":  2800,
                         "stock":  58,
                         "minStock":  10,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-179",
                         "barcode":  "7709000179",
                         "name":  "PAPAS PANCHA RAMO",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  2150,
                         "salePrice":  2800,
                         "stock":  58,
                         "minStock":  10,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-180",
                         "barcode":  "7709000180",
                         "name":  "MAIZITOS RAMO",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  2150,
                         "salePrice":  2800,
                         "stock":  30,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-181",
                         "barcode":  "7709000181",
                         "name":  "MANCHITAS BIMBO",
                         "category":  "Varios / Otros",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "📦"
                     },
                     {
                         "id":  "p-182",
                         "barcode":  "7709000182",
                         "name":  "PEQUITAS BIMBO",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  270,
                         "minStock":  10,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-183",
                         "barcode":  "7709000183",
                         "name":  "BISCOCHOS RICA TORTA",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  150,
                         "salePrice":  200,
                         "stock":  270,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-184",
                         "barcode":  "7709000184",
                         "name":  "PALETA ALOHA TAJIM",
                         "category":  "Heladería Cremhelado",
                         "unit":  "Unidad",
                         "costPrice":  2650,
                         "salePrice":  3500,
                         "stock":  17,
                         "minStock":  5,
                         "icon":  "🍦"
                     },
                     {
                         "id":  "p-185",
                         "barcode":  "7709000185",
                         "name":  "MEKATROCITO YUPI",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  1150,
                         "salePrice":  1500,
                         "stock":  29,
                         "minStock":  10,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-186",
                         "barcode":  "7709000186",
                         "name":  "PONQUE TORTA RAMO SABORES",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  6850,
                         "salePrice":  9000,
                         "stock":  128,
                         "minStock":  10,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-187",
                         "barcode":  "7709000187",
                         "name":  "GALLETA POLVOROSAS",
                         "category":  "Galletas",
                         "unit":  "Unidad",
                         "costPrice":  250,
                         "salePrice":  300,
                         "stock":  128,
                         "minStock":  5,
                         "icon":  "🍪"
                     },
                     {
                         "id":  "p-188",
                         "barcode":  "7709000188",
                         "name":  "AREPAS RAMO",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  106,
                         "minStock":  10,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-189",
                         "barcode":  "7709000189",
                         "name":  "PONNY MALTA PET RAMO",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  106,
                         "minStock":  5,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-190",
                         "barcode":  "7709000190",
                         "name":  "MANI ESPECIAL ARANDANOS",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  2900,
                         "salePrice":  3800,
                         "stock":  140,
                         "minStock":  10,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-191",
                         "barcode":  "7709000191",
                         "name":  "PONNY MALTA LATA RAMO",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Lata",
                         "costPrice":  2650,
                         "salePrice":  3500,
                         "stock":  140,
                         "minStock":  10,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-192",
                         "barcode":  "7709000192",
                         "name":  "NUCITA",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  750,
                         "salePrice":  1000,
                         "stock":  34,
                         "minStock":  5,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-193",
                         "barcode":  "7709000193",
                         "name":  "CRISTAL LITE MICHELADA",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  9,
                         "minStock":  5,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-194",
                         "barcode":  "7709000194",
                         "name":  "BOLIQUESO",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-195",
                         "barcode":  "7709000195",
                         "name":  "PAPAS MARGARITA",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  12,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-196",
                         "barcode":  "7709000196",
                         "name":  "MANI ESPECIAL YOGUR",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  2650,
                         "salePrice":  3500,
                         "stock":  12,
                         "minStock":  5,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-197",
                         "barcode":  "7709000197",
                         "name":  "HOJALDRA DELITORTA",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  14,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-198",
                         "barcode":  "7709000198",
                         "name":  "PALETA DRACULA",
                         "category":  "Heladería Cremhelado",
                         "unit":  "Unidad",
                         "costPrice":  4550,
                         "salePrice":  6000,
                         "stock":  14,
                         "minStock":  5,
                         "icon":  "🍦"
                     },
                     {
                         "id":  "p-199",
                         "barcode":  "7709000199",
                         "name":  "GOMITA GRISLY GUSANO",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  250,
                         "salePrice":  300,
                         "stock":  39,
                         "minStock":  10,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-200",
                         "barcode":  "7709000200",
                         "name":  "HATSU",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  3400,
                         "salePrice":  4500,
                         "stock":  39,
                         "minStock":  5,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-201",
                         "barcode":  "7709000201",
                         "name":  "HOJALDRA RICA TORTA",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  35,
                         "minStock":  10,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-202",
                         "barcode":  "7709000202",
                         "name":  "CUCAS RICA TORTA",
                         "category":  "Panadería y Ponqués",
                         "unit":  "Unidad",
                         "costPrice":  1150,
                         "salePrice":  1500,
                         "stock":  35,
                         "minStock":  5,
                         "icon":  "🥖"
                     },
                     {
                         "id":  "p-203",
                         "barcode":  "7709000203",
                         "name":  "COCA COLA PERSONAL",
                         "category":  "Bebidas e Hidratantes",
                         "unit":  "Unidad",
                         "costPrice":  2300,
                         "salePrice":  3000,
                         "stock":  28,
                         "minStock":  10,
                         "icon":  "🥤"
                     },
                     {
                         "id":  "p-204",
                         "barcode":  "7709000204",
                         "name":  "MANI KRAK LIMON Y ROJO NATURAL YUPI",
                         "category":  "Snacks y Paquetes",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  100,
                         "minStock":  10,
                         "icon":  "🥔"
                     },
                     {
                         "id":  "p-205",
                         "barcode":  "7709000205",
                         "name":  "GALLETA MINICHIP YUPI",
                         "category":  "Galletas",
                         "unit":  "Unidad",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  28,
                         "minStock":  5,
                         "icon":  "🍪"
                     },
                     {
                         "id":  "p-206",
                         "barcode":  "7709000206",
                         "name":  "DULCE MAX COMBI",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  250,
                         "salePrice":  300,
                         "stock":  100,
                         "minStock":  5,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-207",
                         "barcode":  "7709000207",
                         "name":  "LECHE EN BOLSA ALQUERIA",
                         "category":  "Lácteos y Derivados",
                         "unit":  "Bolsa",
                         "costPrice":  1900,
                         "salePrice":  2500,
                         "stock":  13,
                         "minStock":  5,
                         "icon":  "🥛"
                     },
                     {
                         "id":  "p-208",
                         "barcode":  "7709000208",
                         "name":  "MENTA CHAO",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  700,
                         "salePrice":  900,
                         "stock":  24,
                         "minStock":  10,
                         "icon":  "🍫"
                     },
                     {
                         "id":  "p-209",
                         "barcode":  "7709000209",
                         "name":  "GRISLY SPLASH",
                         "category":  "Varios / Otros",
                         "unit":  "Unidad",
                         "costPrice":  250,
                         "salePrice":  350,
                         "stock":  0,
                         "minStock":  5,
                         "icon":  "📦"
                     },
                     {
                         "id":  "p-210",
                         "barcode":  "7709000210",
                         "name":  "BOMBOMBUN TAJIN INDIVIDUAL",
                         "category":  "Dulcería y Chocolates",
                         "unit":  "Unidad",
                         "costPrice":  1200,
                         "salePrice":  1600,
                         "stock":  24,
                         "minStock":  5,
                         "icon":  "🍫"
                     }
                 ],
    "purchases":  [
                      {
                          "id":  "com-1",
                          "supplierId":  "sup-1",
                          "supplierName":  "Productos Ramo",
                          "invoiceNumber":  "1588",
                          "date":  "2026-10-21T10:00:00",
                          "total":  135000,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Productos Ramo",
                                            "quantity":  1,
                                            "unitCost":  135000,
                                            "subtotal":  135000
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-2",
                          "supplierId":  "sup-1",
                          "supplierName":  "Productos Ramo",
                          "invoiceNumber":  "1643",
                          "date":  "2026-10-28T11:00:00",
                          "total":  94000,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Productos Ramo",
                                            "quantity":  1,
                                            "unitCost":  94000,
                                            "subtotal":  94000
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-3",
                          "supplierId":  "sup-1",
                          "supplierName":  "Productos Ramo",
                          "invoiceNumber":  "1649",
                          "date":  "2026-10-29T09:30:00",
                          "total":  67500,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Productos Ramo",
                                            "quantity":  1,
                                            "unitCost":  67500,
                                            "subtotal":  67500
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-4",
                          "supplierId":  "sup-1",
                          "supplierName":  "Productos Ramo",
                          "invoiceNumber":  "1653",
                          "date":  "2026-10-29T14:15:00",
                          "total":  261600,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Productos Ramo",
                                            "quantity":  1,
                                            "unitCost":  261600,
                                            "subtotal":  261600
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-5",
                          "supplierId":  "sup-1",
                          "supplierName":  "Productos Ramo",
                          "invoiceNumber":  "1722",
                          "date":  "2026-11-05T08:45:00",
                          "total":  361500,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Productos Ramo",
                                            "quantity":  1,
                                            "unitCost":  361500,
                                            "subtotal":  361500
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-6",
                          "supplierId":  "sup-1",
                          "supplierName":  "Productos Ramo",
                          "invoiceNumber":  "1675",
                          "date":  "2026-11-06T10:20:00",
                          "total":  134400,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Productos Ramo",
                                            "quantity":  1,
                                            "unitCost":  134400,
                                            "subtotal":  134400
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-7",
                          "supplierId":  "sup-1",
                          "supplierName":  "Productos Ramo",
                          "invoiceNumber":  "1745",
                          "date":  "2026-11-11T11:15:00",
                          "total":  299400,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Productos Ramo",
                                            "quantity":  1,
                                            "unitCost":  299400,
                                            "subtotal":  299400
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-8",
                          "supplierId":  "sup-1",
                          "supplierName":  "Productos Ramo",
                          "invoiceNumber":  "1772",
                          "date":  "2026-11-17T09:00:00",
                          "total":  120000,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Productos Ramo",
                                            "quantity":  1,
                                            "unitCost":  120000,
                                            "subtotal":  120000
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-9",
                          "supplierId":  "sup-1",
                          "supplierName":  "Productos Ramo",
                          "invoiceNumber":  "1808",
                          "date":  "2026-11-20T12:00:00",
                          "total":  501400,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Productos Ramo",
                                            "quantity":  1,
                                            "unitCost":  501400,
                                            "subtotal":  501400
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-10",
                          "supplierId":  "sup-2",
                          "supplierName":  "Bimbo de Colombia",
                          "invoiceNumber":  "td51-360574",
                          "date":  "2026-11-07T10:30:00",
                          "total":  479635,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Bimbo de Colombia",
                                            "quantity":  1,
                                            "unitCost":  479635,
                                            "subtotal":  479635
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-11",
                          "supplierId":  "sup-3",
                          "supplierName":  "Helados Cremhelado",
                          "invoiceNumber":  "AC17073",
                          "date":  "2026-11-03T14:00:00",
                          "total":  280000,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Helados Cremhelado",
                                            "quantity":  1,
                                            "unitCost":  280000,
                                            "subtotal":  280000
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-12",
                          "supplierId":  "sup-3",
                          "supplierName":  "Helados Cremhelado",
                          "invoiceNumber":  "AC17123",
                          "date":  "2026-11-10T15:00:00",
                          "total":  277300,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Helados Cremhelado",
                                            "quantity":  1,
                                            "unitCost":  277300,
                                            "subtotal":  277300
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-13",
                          "supplierId":  "sup-4",
                          "supplierName":  "Olpar Alpina",
                          "invoiceNumber":  "ALP-200440",
                          "date":  "2026-11-04T09:15:00",
                          "total":  200440,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Olpar Alpina",
                                            "quantity":  1,
                                            "unitCost":  200440,
                                            "subtotal":  200440
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-14",
                          "supplierId":  "sup-4",
                          "supplierName":  "Olpar Alpina",
                          "invoiceNumber":  "FEIB674363",
                          "date":  "2026-11-11T10:00:00",
                          "total":  58387,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Olpar Alpina",
                                            "quantity":  1,
                                            "unitCost":  58387,
                                            "subtotal":  58387
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-15",
                          "supplierId":  "sup-4",
                          "supplierName":  "Olpar Alpina",
                          "invoiceNumber":  "FEIB678814",
                          "date":  "2026-11-18T10:45:00",
                          "total":  168468,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Olpar Alpina",
                                            "quantity":  1,
                                            "unitCost":  168468,
                                            "subtotal":  168468
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-16",
                          "supplierId":  "sup-5",
                          "supplierName":  "Anacardi D.C.",
                          "invoiceNumber":  "FE4303",
                          "date":  "2026-11-04T11:30:00",
                          "total":  81500,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Anacardi D.C.",
                                            "quantity":  1,
                                            "unitCost":  81500,
                                            "subtotal":  81500
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-17",
                          "supplierId":  "sup-5",
                          "supplierName":  "Anacardi D.C.",
                          "invoiceNumber":  "FE4335",
                          "date":  "2026-11-10T11:00:00",
                          "total":  266300,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Anacardi D.C.",
                                            "quantity":  1,
                                            "unitCost":  266300,
                                            "subtotal":  266300
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-18",
                          "supplierId":  "sup-5",
                          "supplierName":  "Anacardi D.C.",
                          "invoiceNumber":  "FE4375",
                          "date":  "2026-11-18T11:15:00",
                          "total":  297600,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Anacardi D.C.",
                                            "quantity":  1,
                                            "unitCost":  297600,
                                            "subtotal":  297600
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-19",
                          "supplierId":  "sup-6",
                          "supplierName":  "Rica Torta",
                          "invoiceNumber":  "2957",
                          "date":  "2026-11-04T08:30:00",
                          "total":  59000,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Rica Torta",
                                            "quantity":  1,
                                            "unitCost":  59000,
                                            "subtotal":  59000
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-20",
                          "supplierId":  "sup-6",
                          "supplierName":  "Rica Torta",
                          "invoiceNumber":  "2998",
                          "date":  "2026-11-09T09:00:00",
                          "total":  34100,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Rica Torta",
                                            "quantity":  1,
                                            "unitCost":  34100,
                                            "subtotal":  34100
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-21",
                          "supplierId":  "sup-6",
                          "supplierName":  "Rica Torta",
                          "invoiceNumber":  "3134",
                          "date":  "2026-11-13T10:00:00",
                          "total":  42200,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Rica Torta",
                                            "quantity":  1,
                                            "unitCost":  42200,
                                            "subtotal":  42200
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-22",
                          "supplierId":  "sup-6",
                          "supplierName":  "Rica Torta",
                          "invoiceNumber":  "3020",
                          "date":  "2026-11-20T09:45:00",
                          "total":  52700,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Rica Torta",
                                            "quantity":  1,
                                            "unitCost":  52700,
                                            "subtotal":  52700
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-23",
                          "supplierId":  "sup-7",
                          "supplierName":  "Delitortas Gómez",
                          "invoiceNumber":  "1256",
                          "date":  "2026-11-03T08:00:00",
                          "total":  52800,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Delitortas Gómez",
                                            "quantity":  1,
                                            "unitCost":  52800,
                                            "subtotal":  52800
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-24",
                          "supplierId":  "sup-7",
                          "supplierName":  "Delitortas Gómez",
                          "invoiceNumber":  "1356",
                          "date":  "2026-11-10T08:15:00",
                          "total":  53800,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Delitortas Gómez",
                                            "quantity":  1,
                                            "unitCost":  53800,
                                            "subtotal":  53800
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-25",
                          "supplierId":  "sup-7",
                          "supplierName":  "Delitortas Gómez",
                          "invoiceNumber":  "1314",
                          "date":  "2026-11-19T08:30:00",
                          "total":  107000,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Delitortas Gómez",
                                            "quantity":  1,
                                            "unitCost":  107000,
                                            "subtotal":  107000
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-26",
                          "supplierId":  "sup-7",
                          "supplierName":  "Delitortas Gómez",
                          "invoiceNumber":  "1328",
                          "date":  "2026-11-23T08:45:00",
                          "total":  48600,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Delitortas Gómez",
                                            "quantity":  1,
                                            "unitCost":  48600,
                                            "subtotal":  48600
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-27",
                          "supplierId":  "sup-8",
                          "supplierName":  "Jugos Frutas Tropicales",
                          "invoiceNumber":  "8617",
                          "date":  "2026-10-22T07:30:00",
                          "total":  54000,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Jugos Frutas Tropicales",
                                            "quantity":  1,
                                            "unitCost":  54000,
                                            "subtotal":  54000
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-28",
                          "supplierId":  "sup-8",
                          "supplierName":  "Jugos Frutas Tropicales",
                          "invoiceNumber":  "8709",
                          "date":  "2026-11-03T07:45:00",
                          "total":  102400,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Jugos Frutas Tropicales",
                                            "quantity":  1,
                                            "unitCost":  102400,
                                            "subtotal":  102400
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-29",
                          "supplierId":  "sup-8",
                          "supplierName":  "Jugos Frutas Tropicales",
                          "invoiceNumber":  "8745",
                          "date":  "2026-11-06T08:00:00",
                          "total":  87700,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Jugos Frutas Tropicales",
                                            "quantity":  1,
                                            "unitCost":  87700,
                                            "subtotal":  87700
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-30",
                          "supplierId":  "sup-8",
                          "supplierName":  "Jugos Frutas Tropicales",
                          "invoiceNumber":  "8775",
                          "date":  "2026-11-10T08:00:00",
                          "total":  111600,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Jugos Frutas Tropicales",
                                            "quantity":  1,
                                            "unitCost":  111600,
                                            "subtotal":  111600
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-31",
                          "supplierId":  "sup-8",
                          "supplierName":  "Jugos Frutas Tropicales",
                          "invoiceNumber":  "8813",
                          "date":  "2026-11-17T08:15:00",
                          "total":  156600,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Jugos Frutas Tropicales",
                                            "quantity":  1,
                                            "unitCost":  156600,
                                            "subtotal":  156600
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-32",
                          "supplierId":  "sup-8",
                          "supplierName":  "Jugos Frutas Tropicales",
                          "invoiceNumber":  "8844",
                          "date":  "2026-11-23T08:30:00",
                          "total":  99000,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Jugos Frutas Tropicales",
                                            "quantity":  1,
                                            "unitCost":  99000,
                                            "subtotal":  99000
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-33",
                          "supplierId":  "sup-9",
                          "supplierName":  "Alquería Lácteos",
                          "invoiceNumber":  "FEA-95707",
                          "date":  "2026-09-08T09:00:00",
                          "total":  148947,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Alquería Lácteos",
                                            "quantity":  1,
                                            "unitCost":  148947,
                                            "subtotal":  148947
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-34",
                          "supplierId":  "sup-9",
                          "supplierName":  "Alquería Lácteos",
                          "invoiceNumber":  "FEA102806",
                          "date":  "2026-11-10T09:30:00",
                          "total":  105984,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Alquería Lácteos",
                                            "quantity":  1,
                                            "unitCost":  105984,
                                            "subtotal":  105984
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-35",
                          "supplierId":  "sup-10",
                          "supplierName":  "Super Ricas",
                          "invoiceNumber":  "INNI3297",
                          "date":  "2026-10-13T10:00:00",
                          "total":  178705,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Super Ricas",
                                            "quantity":  1,
                                            "unitCost":  178705,
                                            "subtotal":  178705
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-36",
                          "supplierId":  "sup-10",
                          "supplierName":  "Super Ricas",
                          "invoiceNumber":  "ccon35",
                          "date":  "2026-10-26T11:00:00",
                          "total":  432613,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Super Ricas",
                                            "quantity":  1,
                                            "unitCost":  432613,
                                            "subtotal":  432613
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-37",
                          "supplierId":  "sup-10",
                          "supplierName":  "Super Ricas",
                          "invoiceNumber":  "INNJ8",
                          "date":  "2026-11-04T11:30:00",
                          "total":  432612,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Super Ricas",
                                            "quantity":  1,
                                            "unitCost":  432612,
                                            "subtotal":  432612
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-38",
                          "supplierId":  "sup-11",
                          "supplierName":  "Olpar Zenú",
                          "invoiceNumber":  "feib1086904",
                          "date":  "2026-10-28T10:00:00",
                          "total":  93049,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Olpar Zenú",
                                            "quantity":  1,
                                            "unitCost":  93049,
                                            "subtotal":  93049
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-39",
                          "supplierId":  "sup-11",
                          "supplierName":  "Olpar Zenú",
                          "invoiceNumber":  "FEIB1089469",
                          "date":  "2026-11-04T10:30:00",
                          "total":  94745,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Olpar Zenú",
                                            "quantity":  1,
                                            "unitCost":  94745,
                                            "subtotal":  94745
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-40",
                          "supplierId":  "sup-11",
                          "supplierName":  "Olpar Zenú",
                          "invoiceNumber":  "FEIB1092521",
                          "date":  "2026-11-11T11:00:00",
                          "total":  63200,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Olpar Zenú",
                                            "quantity":  1,
                                            "unitCost":  63200,
                                            "subtotal":  63200
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-41",
                          "supplierId":  "sup-12",
                          "supplierName":  "Confitería Santa Ana",
                          "invoiceNumber":  "10000",
                          "date":  "2026-11-04T14:00:00",
                          "total":  317744,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Confitería Santa Ana",
                                            "quantity":  1,
                                            "unitCost":  317744,
                                            "subtotal":  317744
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-42",
                          "supplierId":  "sup-12",
                          "supplierName":  "Confitería Santa Ana",
                          "invoiceNumber":  "10229",
                          "date":  "2026-11-19T14:30:00",
                          "total":  124249,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Confitería Santa Ana",
                                            "quantity":  1,
                                            "unitCost":  124249,
                                            "subtotal":  124249
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-43",
                          "supplierId":  "sup-13",
                          "supplierName":  "Productos de Aseo",
                          "invoiceNumber":  "8786",
                          "date":  "2026-11-06T15:00:00",
                          "total":  479000,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Productos de Aseo",
                                            "quantity":  1,
                                            "unitCost":  479000,
                                            "subtotal":  479000
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-44",
                          "supplierId":  "sup-14",
                          "supplierName":  "Panadería Tradicional",
                          "invoiceNumber":  "801457",
                          "date":  "2026-11-05T07:00:00",
                          "total":  81000,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Panadería Tradicional",
                                            "quantity":  1,
                                            "unitCost":  81000,
                                            "subtotal":  81000
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      },
                      {
                          "id":  "com-45",
                          "supplierId":  "sup-14",
                          "supplierName":  "Panadería Tradicional",
                          "invoiceNumber":  "801455",
                          "date":  "2026-11-05T07:15:00",
                          "total":  69000,
                          "items":  [
                                        {
                                            "productId":  "p-1",
                                            "name":  "Surtido Panadería Tradicional",
                                            "quantity":  1,
                                            "unitCost":  69000,
                                            "subtotal":  69000
                                        }
                                    ],
                          "registeredBy":  "Administrador BRIAV32"
                      }
                  ],
    "sales":  [
                  {
                      "id":  "ven-101",
                      "invoiceNumber":  "V-1001",
                      "date":  "2026-10-21T18:00:00",
                      "cashier":  "Administrador BRIAV32",
                      "cashierId":  "u-admin",
                      "total":  306200,
                      "paymentMethod":  "Transferencia",
                      "reference":  "Nequi 21-10-2026",
                      "amountPaid":  306200,
                      "change":  0,
                      "status":  "completada"
                  },
                  {
                      "id":  "ven-102",
                      "invoiceNumber":  "V-1002",
                      "date":  "2026-10-22T18:00:00",
                      "cashier":  "Administrador BRIAV32",
                      "cashierId":  "u-admin",
                      "total":  143720,
                      "paymentMethod":  "Transferencia",
                      "reference":  "Nequi 22-10-2026",
                      "amountPaid":  143720,
                      "change":  0,
                      "status":  "completada"
                  },
                  {
                      "id":  "ven-103",
                      "invoiceNumber":  "V-1003",
                      "date":  "2026-10-22T19:00:00",
                      "cashier":  "Administrador BRIAV32",
                      "cashierId":  "u-admin",
                      "total":  259000,
                      "paymentMethod":  "Efectivo",
                      "amountPaid":  259000,
                      "change":  0,
                      "status":  "completada"
                  },
                  {
                      "id":  "ven-104",
                      "invoiceNumber":  "V-1004",
                      "date":  "2026-10-23T18:00:00",
                      "cashier":  "Administrador BRIAV32",
                      "cashierId":  "u-admin",
                      "total":  256300,
                      "paymentMethod":  "Transferencia",
                      "reference":  "Nequi 23-10-2026",
                      "amountPaid":  256300,
                      "change":  0,
                      "status":  "completada"
                  },
                  {
                      "id":  "ven-105",
                      "invoiceNumber":  "V-1005",
                      "date":  "2026-10-24T18:00:00",
                      "cashier":  "Administrador BRIAV32",
                      "cashierId":  "u-admin",
                      "total":  211000,
                      "paymentMethod":  "Efectivo",
                      "amountPaid":  211000,
                      "change":  0,
                      "status":  "completada"
                  },
                  {
                      "id":  "ven-106",
                      "invoiceNumber":  "V-1006",
                      "date":  "2026-10-27T18:00:00",
                      "cashier":  "Administrador BRIAV32",
                      "cashierId":  "u-admin",
                      "total":  430400,
                      "paymentMethod":  "Transferencia",
                      "reference":  "Nequi 27-10-2026",
                      "amountPaid":  430400,
                      "change":  0,
                      "status":  "completada"
                  },
                  {
                      "id":  "ven-107",
                      "invoiceNumber":  "V-1007",
                      "date":  "2026-10-28T18:00:00",
                      "cashier":  "Administrador BRIAV32",
                      "cashierId":  "u-admin",
                      "total":  720200,
                      "paymentMethod":  "Transferencia",
                      "reference":  "Nequi 28-10-2026",
                      "amountPaid":  720200,
                      "change":  0,
                      "status":  "completada"
                  },
                  {
                      "id":  "ven-108",
                      "invoiceNumber":  "V-1008",
                      "date":  "2026-10-30T18:00:00",
                      "cashier":  "Administrador BRIAV32",
                      "cashierId":  "u-admin",
                      "total":  714000,
                      "paymentMethod":  "Transferencia",
                      "reference":  "Nequi 30-10-2026",
                      "amountPaid":  714000,
                      "change":  0,
                      "status":  "completada"
                  },
                  {
                      "id":  "ven-109",
                      "invoiceNumber":  "V-1009",
                      "date":  "2026-11-01T18:00:00",
                      "cashier":  "Administrador BRIAV32",
                      "cashierId":  "u-admin",
                      "total":  1005000,
                      "paymentMethod":  "Efectivo",
                      "amountPaid":  1005000,
                      "change":  0,
                      "status":  "completada"
                  },
                  {
                      "id":  "ven-110",
                      "invoiceNumber":  "V-1010",
                      "date":  "2026-11-04T18:00:00",
                      "cashier":  "Administrador BRIAV32",
                      "cashierId":  "u-admin",
                      "total":  215000,
                      "paymentMethod":  "Efectivo",
                      "amountPaid":  215000,
                      "change":  0,
                      "status":  "completada"
                  }
              ],
    "creditPayments":  [
                           {
                               "id":  "abono-201",
                               "customerId":  "c-1",
                               "customerName":  "SV TRIANA",
                               "date":  "2026-11-04T17:00:00",
                               "amount":  13000,
                               "paymentMethod":  "Efectivo",
                               "registeredBy":  "Administrador BRIAV32",
                               "notes":  "Abono a la libreta Triana"
                           },
                           {
                               "id":  "abono-202",
                               "customerId":  "c-2",
                               "customerName":  "PAGO FIADOS GENERAL",
                               "date":  "2026-11-04T17:30:00",
                               "amount":  584500,
                               "paymentMethod":  "Efectivo",
                               "registeredBy":  "Administrador BRIAV32",
                               "notes":  "Recaudo de pagos fiados varios"
                           },
                           {
                               "id":  "abono-203",
                               "customerId":  "c-3",
                               "customerName":  "PAGO FIADOS 2",
                               "date":  "2026-11-20T17:30:00",
                               "amount":  65000,
                               "paymentMethod":  "Efectivo",
                               "registeredBy":  "Administrador BRIAV32",
                               "notes":  "Abonos parciales de fin de semana"
                           }
                       ],
    "priceHistory":  [
                         {
                             "id":  "ph-1",
                             "productId":  "p-1",
                             "productName":  "CHICHARRON PAQUETE ANACARDI",
                             "oldCost":  1400,
                             "newCost":  1500,
                             "oldPrice":  1800,
                             "newPrice":  2000,
                             "date":  "2026-11-01T08:00:00",
                             "changedBy":  "Administrador BRIAV32",
                             "reason":  "Ajuste por alza de distribuidor Anacardi"
                         }
                     ]
};
