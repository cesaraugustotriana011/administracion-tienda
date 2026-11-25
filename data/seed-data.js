// Datos iniciales de demostración para el sistema de administración de la tienda de barrio
const SEED_DATA = {
  store: {
    name: "Tienda y Abarrotes El Vecino",
    nit: "900.234.567-8",
    phone: "312 456 7890",
    address: "Calle 45 # 12 - 34, Barrio El Rosal",
    city: "Bogotá, Colombia",
    currency: "$",
    currencyCode: "COP",
    ticketFooter: "¡Gracias por su compra en su tienda de confianza! Vuelva pronto.",
    taxRate: 0 // Las tiendas de barrio en régimen simple/no responsables de IVA suelen manejar precios finales
  },

  users: [
    {
      id: "u-admin",
      username: "admin",
      password: "password123",
      name: "Carlos Mendoza (Administrador)",
      role: "admin",
      phone: "310 987 6543",
      active: true,
      createdAt: "2026-01-01T08:00:00"
    },
    {
      id: "u-ventas",
      username: "ventas",
      password: "password123",
      name: "María Gómez (Cajera / Ventas)",
      role: "ventas",
      phone: "320 876 5432",
      active: true,
      createdAt: "2026-01-01T08:00:00"
    },
    {
      id: "u-inspector",
      username: "inspector",
      password: "password123",
      name: "SFC. Víctor Gómez (Inspector Aeronáutico)",
      role: "inspector",
      phone: "311 450 7891",
      active: true,
      createdAt: "2026-01-01T08:00:00"
    }
  ],

  categories: [
    "Abarrotes y Granos",
    "Lácteos y Huevos",
    "Bebidas y Gaseosas",
    "Cervezas y Licores",
    "Panadería y Desayuno",
    "Snacks y Golosinas",
    "Aseo Personal y Hogar",
    "Frutas y Verduras",
    "Carnes y Embutidos",
    "Otros / Varios"
  ],

  suppliers: [
    {
      id: "sup-1",
      name: "Distribuidora Mayorista Central",
      contact: "Pedro Gómez",
      phone: "300 123 4567",
      address: "Bodega 14 Corabastos",
      category: "Abarrotes y Granos"
    },
    {
      id: "sup-2",
      name: "Bavaria S.A. - Cervecería",
      contact: "Preventista Bavaria",
      phone: "01 8000 515555",
      address: "Zona Industrial",
      category: "Cervezas y Licores"
    },
    {
      id: "sup-3",
      name: "Postobón S.A.",
      contact: "Ruta 24 - Sandra",
      phone: "312 456 7890",
      address: "Distribución Local",
      category: "Bebidas y Gaseosas"
    },
    {
      id: "sup-4",
      name: "Colanta Cooperativa",
      contact: "Jorge Vendedor",
      phone: "315 789 1234",
      address: "Planta Fríos",
      category: "Lácteos y Huevos"
    },
    {
      id: "sup-5",
      name: "Compañía de Galletas Noel & Colombina",
      contact: "Andrés Rodríguez",
      phone: "311 234 5678",
      address: "Ruta Autoventa",
      category: "Snacks y Golosinas"
    }
  ],

  customers: [
    {
      id: "c-1",
      name: "Doña Gloria (Casa Esquina)",
      phone: "310 111 2233",
      address: "Cra 12 # 44-10 (Casa Verde)",
      creditLimit: 150000,
      balance: 32500, // Debe $32.500
      notes: "Paga los viernes o quincena"
    },
    {
      id: "c-2",
      name: "Don Fernando (Taller Mecánico)",
      phone: "315 222 3344",
      address: "Calle 45 # 11-20",
      creditLimit: 200000,
      balance: 48000, // Debe $48.000
      notes: "Paga los sábados en la tarde"
    },
    {
      id: "c-3",
      name: "Vecina Esperanza (Apto 201)",
      phone: "320 333 4455",
      address: "Edificio Los Sauces Apto 201",
      creditLimit: 80000,
      balance: 0,
      notes: "Al día"
    },
    {
      id: "c-4",
      name: "Profesor Morales",
      phone: "318 444 5566",
      address: "Calle 46 # 12-05",
      creditLimit: 100000,
      balance: 15000,
      notes: "Paga quincena cumplido"
    }
  ],

  products: [
    {
      id: "p-01",
      barcode: "7702001001",
      name: "Arroz Diana 1000g (1 Kg)",
      category: "Abarrotes y Granos",
      unit: "Bolsa",
      costPrice: 3800,
      salePrice: 4800,
      stock: 35,
      minStock: 10,
      icon: "🍚"
    },
    {
      id: "p-02",
      barcode: "7702001002",
      name: "Aceite Premier Girasol 1000ml",
      category: "Abarrotes y Granos",
      unit: "Botella",
      costPrice: 8500,
      salePrice: 10800,
      stock: 18,
      minStock: 5,
      icon: "🌻"
    },
    {
      id: "p-03",
      barcode: "7702001003",
      name: "Azúcar Blanco Manuelita 1000g",
      category: "Abarrotes y Granos",
      unit: "Bolsa",
      costPrice: 3600,
      salePrice: 4600,
      stock: 25,
      minStock: 8,
      icon: "🍬"
    },
    {
      id: "p-04",
      barcode: "7702001004",
      name: "Sal Refisal Marina 1000g",
      category: "Abarrotes y Granos",
      unit: "Bolsa",
      costPrice: 1600,
      salePrice: 2300,
      stock: 30,
      minStock: 8,
      icon: "🧂"
    },
    {
      id: "p-05",
      barcode: "7702001005",
      name: "Frijol Bola Roja 500g",
      category: "Abarrotes y Granos",
      unit: "Bolsa",
      costPrice: 4500,
      salePrice: 5800,
      stock: 14,
      minStock: 6,
      icon: "🫘"
    },
    {
      id: "p-06",
      barcode: "7702001006",
      name: "Lenteja Diana 500g",
      category: "Abarrotes y Granos",
      unit: "Bolsa",
      costPrice: 3100,
      salePrice: 4200,
      stock: 22,
      minStock: 6,
      icon: "🥣"
    },
    {
      id: "p-07",
      barcode: "7702001007",
      name: "Panela Cuadrada El Trebol 500g",
      category: "Abarrotes y Granos",
      unit: "Unidad",
      costPrice: 2200,
      salePrice: 3000,
      stock: 40,
      minStock: 10,
      icon: "🪵"
    },
    {
      id: "p-08",
      barcode: "7702001008",
      name: "Café Águila Roja 500g",
      category: "Panadería y Desayuno",
      unit: "Bolsa",
      costPrice: 11200,
      salePrice: 14500,
      stock: 12,
      minStock: 4,
      icon: "☕"
    },
    {
      id: "p-09",
      barcode: "7702001009",
      name: "Chocolate Corona Tradicional 500g",
      category: "Panadería y Desayuno",
      unit: "Pastilla/Caja",
      costPrice: 6200,
      salePrice: 8000,
      stock: 16,
      minStock: 5,
      icon: "🍫"
    },
    {
      id: "p-10",
      barcode: "7702001010",
      name: "Leche Entera Colanta 1000ml (Bolsa)",
      category: "Lácteos y Huevos",
      unit: "Bolsa",
      costPrice: 3400,
      salePrice: 4300,
      stock: 40,
      minStock: 12,
      icon: "🥛"
    },
    {
      id: "p-11",
      barcode: "7702001011",
      name: "Huevos Rojos AA (Cubeta x 30)",
      category: "Lácteos y Huevos",
      unit: "Cubeta",
      costPrice: 14500,
      salePrice: 18500,
      stock: 10,
      minStock: 3,
      icon: "🥚"
    },
    {
      id: "p-12",
      barcode: "7702001012",
      name: "Huevo Rojo AA (Unidad suelta)",
      category: "Lácteos y Huevos",
      unit: "Unidad",
      costPrice: 500,
      salePrice: 700,
      stock: 120,
      minStock: 25,
      icon: "🥚"
    },
    {
      id: "p-13",
      barcode: "7702001013",
      name: "Queso Costeño Rallado (Libra 500g)",
      category: "Lácteos y Huevos",
      unit: "Libra",
      costPrice: 7800,
      salePrice: 10500,
      stock: 8,
      minStock: 4,
      icon: "🧀"
    },
    {
      id: "p-14",
      barcode: "7702001014",
      name: "Mantequilla Rama Barra 250g",
      category: "Lácteos y Huevos",
      unit: "Barra",
      costPrice: 3200,
      salePrice: 4400,
      stock: 15,
      minStock: 5,
      icon: "🧈"
    },
    {
      id: "p-15",
      barcode: "7702001015",
      name: "Pan Blandito / Rollo (Unidad)",
      category: "Panadería y Desayuno",
      unit: "Unidad",
      costPrice: 350,
      salePrice: 500,
      stock: 60,
      minStock: 15,
      icon: "🥖"
    },
    {
      id: "p-16",
      barcode: "7702001016",
      name: "Galletas Saltín Noel Taco x 3",
      category: "Panadería y Desayuno",
      unit: "Taco",
      costPrice: 3900,
      salePrice: 5200,
      stock: 20,
      minStock: 6,
      icon: "🧇"
    },
    {
      id: "p-17",
      barcode: "7702001017",
      name: "Coca-Cola Original 1.5 Litros",
      category: "Bebidas y Gaseosas",
      unit: "Botella",
      costPrice: 4600,
      salePrice: 6000,
      stock: 24,
      minStock: 8,
      icon: "🥤"
    },
    {
      id: "p-18",
      barcode: "7702001018",
      name: "Coca-Cola 400ml Botella Pet",
      category: "Bebidas y Gaseosas",
      unit: "Botella",
      costPrice: 2100,
      salePrice: 3000,
      stock: 30,
      minStock: 10,
      icon: "🥤"
    },
    {
      id: "p-19",
      barcode: "7702001019",
      name: "Gaseosa Colombina Postobón 1.5L",
      category: "Bebidas y Gaseosas",
      unit: "Botella",
      costPrice: 3800,
      salePrice: 5000,
      stock: 18,
      minStock: 6,
      icon: "🥤"
    },
    {
      id: "p-20",
      barcode: "7702001020",
      name: "Agua Cristal Sin Gas 600ml",
      category: "Bebidas y Gaseosas",
      unit: "Botella",
      costPrice: 1200,
      salePrice: 2000,
      stock: 25,
      minStock: 8,
      icon: "💧"
    },
    {
      id: "p-21",
      barcode: "7702001021",
      name: "Cerveza Poker Lata 330ml",
      category: "Cervezas y Licores",
      unit: "Lata",
      costPrice: 2600,
      salePrice: 3500,
      stock: 48,
      minStock: 12,
      icon: "🍺"
    },
    {
      id: "p-22",
      barcode: "7702001022",
      name: "Cerveza Águila Original Lata 330ml",
      category: "Cervezas y Licores",
      unit: "Lata",
      costPrice: 2600,
      salePrice: 3500,
      stock: 42,
      minStock: 12,
      icon: "🍺"
    },
    {
      id: "p-23",
      barcode: "7702001023",
      name: "Cerveza Club Colombia Dorada Lata",
      category: "Cervezas y Licores",
      unit: "Lata",
      costPrice: 3100,
      salePrice: 4200,
      stock: 30,
      minStock: 8,
      icon: "🍺"
    },
    {
      id: "p-24",
      barcode: "7702001024",
      name: "Papas Margarita Pollo 105g",
      category: "Snacks y Golosinas",
      unit: "Paquete",
      costPrice: 3400,
      salePrice: 4500,
      stock: 25,
      minStock: 8,
      icon: "🥔"
    },
    {
      id: "p-25",
      barcode: "7702001025",
      name: "Chocoramo Tradicional 65g",
      category: "Snacks y Golosinas",
      unit: "Unidad",
      costPrice: 2100,
      salePrice: 2800,
      stock: 35,
      minStock: 10,
      icon: "🍰"
    },
    {
      id: "p-26",
      barcode: "7702001026",
      name: "Bon Bon Bum Surtido (Unidad)",
      category: "Snacks y Golosinas",
      unit: "Unidad",
      costPrice: 350,
      salePrice: 600,
      stock: 80,
      minStock: 20,
      icon: "🍭"
    },
    {
      id: "p-27",
      barcode: "7702001027",
      name: "Jabón Rey Barra 300g",
      category: "Aseo Personal y Hogar",
      unit: "Barra",
      costPrice: 2200,
      salePrice: 3100,
      stock: 30,
      minStock: 10,
      icon: "🧼"
    },
    {
      id: "p-28",
      barcode: "7702001028",
      name: "Detergente Fab Polvo 900g",
      category: "Aseo Personal y Hogar",
      unit: "Bolsa",
      costPrice: 6500,
      salePrice: 8500,
      stock: 15,
      minStock: 4,
      icon: "🧺"
    },
    {
      id: "p-29",
      barcode: "7702001029",
      name: "Papel Higiénico Familia 4 Rollos",
      category: "Aseo Personal y Hogar",
      unit: "Paquete",
      costPrice: 5300,
      salePrice: 7000,
      stock: 16,
      minStock: 5,
      icon: "🧻"
    },
    {
      id: "p-30",
      barcode: "7702001030",
      name: "Crema Dental Colgate Total 12 75ml",
      category: "Aseo Personal y Hogar",
      unit: "Tubo",
      costPrice: 5200,
      salePrice: 7200,
      stock: 12,
      minStock: 3,
      icon: "🪥"
    },
    {
      id: "p-31",
      barcode: "7702001031",
      name: "Plátano Maduro (Unidad)",
      category: "Frutas y Verduras",
      unit: "Unidad",
      costPrice: 900,
      salePrice: 1500,
      stock: 25,
      minStock: 8,
      icon: "🍌"
    },
    {
      id: "p-32",
      barcode: "7702001032",
      name: "Cebolla Cabezona Roja (Libra 500g)",
      category: "Frutas y Verduras",
      unit: "Libra",
      costPrice: 1400,
      salePrice: 2200,
      stock: 18,
      minStock: 6,
      icon: "🧅"
    },
    {
      id: "p-33",
      barcode: "7702001033",
      name: "Tomate Chonto Maduro (Libra 500g)",
      category: "Frutas y Verduras",
      unit: "Libra",
      costPrice: 1600,
      salePrice: 2500,
      stock: 20,
      minStock: 6,
      icon: "🍅"
    },
    {
      id: "p-34",
      barcode: "7702001034",
      name: "Salchicha Zenú Manguera 500g",
      category: "Carnes y Embutidos",
      unit: "Paquete",
      costPrice: 7200,
      salePrice: 9500,
      stock: 10,
      minStock: 4,
      icon: "🌭"
    },
    {
      id: "p-35",
      barcode: "7702001035",
      name: "Atún Van Camp's en Aceite 184g",
      category: "Abarrotes y Granos",
      unit: "Lata",
      costPrice: 6100,
      salePrice: 8200,
      stock: 22,
      minStock: 5,
      icon: "🐟"
    }
  ],

  // Compras de ejemplo registradas
  purchases: [
    {
      id: "com-1001",
      supplierId: "sup-1",
      supplierName: "Distribuidora Mayorista Central",
      invoiceNumber: "FAC-9842",
      date: "2026-11-20T10:30:00",
      total: 215000,
      items: [
        { productId: "p-01", name: "Arroz Diana 1000g (1 Kg)", quantity: 30, unitCost: 3800, subtotal: 114000 },
        { productId: "p-02", name: "Aceite Premier Girasol 1000ml", quantity: 10, unitCost: 8500, subtotal: 85000 },
        { productId: "p-04", name: "Sal Refisal Marina 1000g", quantity: 10, unitCost: 1600, subtotal: 16000 }
      ],
      registeredBy: "Carlos Mendoza"
    },
    {
      id: "com-1002",
      supplierId: "sup-2",
      supplierName: "Bavaria S.A. - Cervecería",
      invoiceNumber: "BAV-7712",
      date: "2026-11-21T14:15:00",
      total: 249600,
      items: [
        { productId: "p-21", name: "Cerveza Poker Lata 330ml", quantity: 48, unitCost: 2600, subtotal: 124800 },
        { productId: "p-22", name: "Cerveza Águila Original Lata 330ml", quantity: 48, unitCost: 2600, subtotal: 124800 }
      ],
      registeredBy: "Carlos Mendoza"
    }
  ],

  // Ventas de ejemplo registradas
  sales: [
    {
      id: "ven-5001",
      invoiceNumber: "V-001",
      date: "2026-11-23T09:15:00",
      cashier: "María Gómez (Cajera / Ventas)",
      cashierId: "u-ventas",
      items: [
        { productId: "p-01", name: "Arroz Diana 1000g (1 Kg)", quantity: 2, price: 4800, costPrice: 3800, subtotal: 9600 },
        { productId: "p-10", name: "Leche Entera Colanta 1000ml (Bolsa)", quantity: 2, price: 4300, costPrice: 3400, subtotal: 8600 },
        { productId: "p-15", name: "Pan Blandito / Rollo (Unidad)", quantity: 4, price: 500, costPrice: 350, subtotal: 2000 }
      ],
      total: 20200,
      paymentMethod: "Efectivo",
      amountPaid: 50000,
      change: 29800,
      status: "completada"
    },
    {
      id: "ven-5002",
      invoiceNumber: "V-002",
      date: "2026-11-23T11:40:00",
      cashier: "María Gómez (Cajera / Ventas)",
      cashierId: "u-ventas",
      items: [
        { productId: "p-17", name: "Coca-Cola Original 1.5 Litros", quantity: 1, price: 6000, costPrice: 4600, subtotal: 6000 },
        { productId: "p-24", name: "Papas Margarita Pollo 105g", quantity: 1, price: 4500, costPrice: 3400, subtotal: 4500 }
      ],
      total: 10500,
      paymentMethod: "Transferencia",
      reference: "Nequi #312987112",
      amountPaid: 10500,
      change: 0,
      status: "completada"
    },
    {
      id: "ven-5003",
      invoiceNumber: "V-003",
      date: "2026-11-23T14:10:00",
      cashier: "María Gómez (Cajera / Ventas)",
      cashierId: "u-ventas",
      customerId: "c-1",
      customerName: "Doña Gloria (Casa Esquina)",
      items: [
        { productId: "p-02", name: "Aceite Premier Girasol 1000ml", quantity: 1, price: 10800, costPrice: 8500, subtotal: 10800 },
        { productId: "p-11", name: "Huevos Rojos AA (Cubeta x 30)", quantity: 1, price: 18500, costPrice: 14500, subtotal: 18500 },
        { productId: "p-25", name: "Chocoramo Tradicional 65g", quantity: 1, price: 2800, costPrice: 2100, subtotal: 2800 }
      ],
      total: 32100,
      paymentMethod: "Fiado",
      amountPaid: 0,
      change: 0,
      status: "completada"
    }
  ],

  // Historial de abonos de fiados
  creditPayments: [
    {
      id: "abono-101",
      customerId: "c-1",
      customerName: "Doña Gloria (Casa Esquina)",
      date: "2026-11-22T17:30:00",
      amount: 20000,
      paymentMethod: "Efectivo",
      registeredBy: "María Gómez",
      notes: "Abono quincenal"
    }
  ],

  // Historial de cambios de precio para auditoría
  priceHistory: [
    {
      id: "ph-1",
      productId: "p-01",
      productName: "Arroz Diana 1000g (1 Kg)",
      oldCost: 3600,
      newCost: 3800,
      oldPrice: 4500,
      newPrice: 4800,
      date: "2026-11-15T09:00:00",
      changedBy: "Carlos Mendoza (Administrador)",
      reason: "Alza del distribuidor"
    }
  ]
};
