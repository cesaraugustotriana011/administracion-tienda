// Catálogo Maestro y Datos de Semilla de Aviación del Ejército (DAVAA / BAA)
// Repuestos Aeronáuticos Clase IX, Clase III y Procedimientos RIT (Recepción e Inspección Técnica)

const AVIATION_SEED_DATA = {
  unitInfo: {
    command: "EJÉRCITO NACIONAL DE COLOMBIA",
    division: "DIVISIÓN DE AVIACIÓN ASALTO AÉREO (DAVAA)",
    brigade: "BRIGADA DE AVIACIÓN No. 32",
    battalion: "BATALLÓN DE ABASTECIMIENTOS AERONÁUTICOS No. 1 (BAA)",
    base: "Campo Aéreo General Gustavo Rojas Pinilla - Fuerte Militar Tolemaida",
    location: "Nilo, Cundinamarca",
    motto: "Gloria Sobre las Alas - Valor y Victoria",
    systemName: "SISTEMA INTEGRAL DE INSPECCIÓN TÉCNICA Y ABASTECIMIENTOS AERONÁUTICOS (SIITA)",
    inspectorOnDuty: {
      rank: "Sargento Primero",
      name: "Víctor M. Gómez Sandoval",
      code: "INSP-AERO-0428",
      specialty: "Inspector Técnico de Mantenimiento y Abastecimientos Aeronáuticos (TMA)"
    }
  },

  fleets: [
    { id: "UH60", name: "UH-60L / S-70i Black Hawk", type: "Helicóptero de Maniobra / Asalto" },
    { id: "MI17", name: "Mi-17 1V / MD Hip", type: "Helicóptero de Transporte Mediano" },
    { id: "B212", name: "Bell 212 / UH-1N Twin Huey", type: "Helicóptero Utilitario / Escolta" },
    { id: "HUEY2", name: "Bell UH-1H II Huey II", type: "Helicóptero de Asalto Aéreo" },
    { id: "C208", name: "Cessna 208B Grand Caravan", type: "Avión de Transporte / Enlace" }
  ],

  categories: [
    "Clase IX - Rotables Dinámicos (Transmisión / Rotores)",
    "Clase IX - Motores y Turbinas (T700 / TV3-117)",
    "Clase IX - Aviónica, Radar e Instrumentos de Vuelo",
    "Clase IX - Mandos de Vuelo y Servos Hidráulicos",
    "Clase IX - Estructuras, Conos y Palas Compuestas",
    "Clase IX - Consumibles Críticos y Sellos (O-Rings)",
    "Clase III - Lubricantes de Turbina y Fluidos Aeronáuticos",
    "Herramientas Especiales y Equipos de Calibración AOG"
  ],

  conditions: [
    { code: "FN", label: "Factory New (Nuevo de Fábrica)", badge: "bg-emerald-500", desc: "Cero horas de vuelo, empaque hermético sellado original." },
    { code: "OH", label: "Overhauled (Recorrido / Mayor)", badge: "bg-blue-500", desc: "Inspección mayor ejecutada en taller certificado con 8130-3." },
    { code: "RP", label: "Repaired (Reparado / Certificado)", badge: "bg-cyan-500", desc: "Reparación menor certificada según manual de fabricante." },
    { code: "AR", label: "As Removed (Desinstalado / A Prueba)", badge: "bg-amber-500", desc: "Removido de aeronave, pendiente de prueba de banco o taller." },
    { code: "BER", label: "Beyond Economical Repair (Baja/Scrap)", badge: "bg-red-500", desc: "Inservible, daño estructural o vida límite consumida." }
  ],

  certificateTypes: [
    "FAA Form 8130-3 (Airworthiness Approval Tag)",
    "EASA Form 1 (Authorized Release Certificate)",
    "Certificado de Conformidad Militar (CoC Militar)",
    "Certificado de Calibración Trazable NIST/ONAC",
    "Tarjeta Histórica Militar de Componente (Log Card)"
  ],

  suppliers: [
    {
      id: "sup-aero-1",
      name: "Sikorsky Aircraft / Lockheed Martin Support",
      origin: "Stratford, CT, EE.UU.",
      contact: "James R. Miller - Logistics Manager",
      phone: "+1 (203) 386-4000",
      cageCode: "78286",
      complianceRating: 98,
      status: "Certificado / Proveedor Primario",
      specialty: "Flota UH-60 Black Hawk"
    },
    {
      id: "sup-aero-2",
      name: "Mil Moscow Helicopter Plant / JSC Russian Helicopters",
      origin: "Moscú, Federación Rusa",
      contact: "Aleksei Ivanov - Spares Dispatch",
      phone: "+7 (495) 663-7700",
      cageCode: "H0042",
      complianceRating: 89,
      status: "Certificado / Homologado",
      specialty: "Flota Mi-17 1V / MD"
    },
    {
      id: "sup-aero-3",
      name: "StandardAero Aviation Services",
      origin: "San Antonio, TX, EE.UU.",
      contact: "David Carter - Engine Overhaul Support",
      phone: "+1 (210) 334-6000",
      cageCode: "9V321",
      complianceRating: 96,
      status: "Certificado FAA 145",
      specialty: "Overhaul Motores T700-GE-701D"
    },
    {
      id: "sup-aero-4",
      name: "Bell Textron Inc.",
      origin: "Fort Worth, TX, EE.UU.",
      contact: "Sarah Jenkins - Military Logistics",
      phone: "+1 (817) 280-2011",
      cageCode: "97499",
      complianceRating: 95,
      status: "Certificado / Fabricante",
      specialty: "Flotas Bell 212 / Huey II"
    },
    {
      id: "sup-aero-5",
      name: "Batallón de Mantenimiento de Aviación No. 1 (BAMAV-1)",
      origin: "Tolemaida, Colombia",
      contact: "Mayor Pedro Solano - Jefe Talleres de Componentes",
      phone: "(+57) 311 450 7891",
      cageCode: "COL-EJ-01",
      complianceRating: 99,
      status: "Taller Orgánico Militar de Aviación",
      specialty: "Banco de Pruebas Hidráulicas, Palas y Aviónica"
    },
    {
      id: "sup-aero-6",
      name: "Eastman Aviation Chemical / Skydrol Distribution",
      origin: "Kingsport, TN, EE.UU.",
      contact: "Carlos Arango - Rep. Cono Sur",
      phone: "+1 (800) 327-8626",
      cageCode: "0B281",
      complianceRating: 94,
      status: "Distribuidor Aprobado",
      specialty: "Fluidos MIL-PRF-23699 y MIL-PRF-83282"
    }
  ],

  parts: [
    {
      id: "part-001",
      pn: "70400-08101-045",
      sn: "SN-994182-B",
      nsn: "1560-01-284-4412",
      description: "Actuador Hidráulico de Paso Colectivo (Main Rotor Boost)",
      category: "Clase IX - Mandos de Vuelo y Servos Hidráulicos",
      fleet: "UH-60L / S-70i Black Hawk",
      condition: "OH",
      certificateType: "FAA Form 8130-3",
      certificateNumber: "W8130-99412",
      inspectorCertifier: "FAA D-RPE # 44921",
      tsn: "1420.5 hrs",
      tso: "0.0 hrs",
      shelfLifeDate: "2031-06-30",
      status: "Serviciable",
      location: "H1-P03-E02-G05",
      stock: 2,
      minStock: 1,
      supplier: "Sikorsky Aircraft / Lockheed Martin Support",
      unitValueUsd: 18500,
      packagingESD: true,
      nitrogenSealed: true,
      lastInspectionDate: "2026-11-20T14:30:00"
    },
    {
      id: "part-002",
      pn: "51-1100-00-11",
      sn: "SN-RU-44810",
      nsn: "1615-01-499-1230",
      description: "Pala de Rotor de Cola en Material Compuesto",
      category: "Clase IX - Estructuras, Conos y Palas Compuestas",
      fleet: "Mi-17 1V / MD Hip",
      condition: "FN",
      certificateType: "EASA Form 1",
      certificateNumber: "EASA-099231",
      inspectorCertifier: "JSC Russian Helis QA-12",
      tsn: "0.0 hrs",
      tso: "0.0 hrs",
      shelfLifeDate: "2032-12-31",
      status: "Serviciable",
      location: "H2-P01-E05-G01",
      stock: 4,
      minStock: 2,
      supplier: "Mil Moscow Helicopter Plant / JSC Russian Helicopters",
      unitValueUsd: 24000,
      packagingESD: false,
      nitrogenSealed: false,
      lastInspectionDate: "2026-11-18T10:15:00"
    },
    {
      id: "part-003",
      pn: "5010T700-01",
      sn: "GE-T700-9114",
      nsn: "2840-01-131-4198",
      description: "Módulo Generador de Gas Motor T700-GE-701D",
      category: "Clase IX - Motores y Turbinas (T700 / TV3-117)",
      fleet: "UH-60L / S-70i Black Hawk",
      condition: "OH",
      certificateType: "FAA Form 8130-3",
      certificateNumber: "SA-8130-449",
      inspectorCertifier: "StandardAero Inspector # 881",
      tsn: "2850.0 hrs",
      tso: "0.0 hrs",
      shelfLifeDate: "N/A",
      status: "Serviciable",
      location: "H1-P05-E01-G01",
      stock: 1,
      minStock: 1,
      supplier: "StandardAero Aviation Services",
      unitValueUsd: 145000,
      packagingESD: false,
      nitrogenSealed: true,
      lastInspectionDate: "2026-11-15T09:00:00"
    },
    {
      id: "part-004",
      pn: "MIL-PRF-23699-GAL",
      sn: "LOTE-BP-2026-08",
      nsn: "9150-00-985-7236",
      description: "Aceite Sintético de Turbina Eastman Turbo Oil 2380 (Galón)",
      category: "Clase III - Lubricantes de Turbina y Fluidos Aeronáuticos",
      fleet: "Todas las Flotas (UH-60 / Mi-17 / Bell)",
      condition: "FN",
      certificateType: "Certificado de Conformidad Militar (CoC Militar)",
      certificateNumber: "COC-MIL-2026-441",
      inspectorCertifier: "Eastman Lab Quality Chemist",
      tsn: "N/A",
      tso: "N/A",
      shelfLifeDate: "2027-04-15", // Próximo a vencer
      status: "Serviciable",
      location: "BOD-LIQ-E02",
      stock: 24,
      minStock: 10,
      supplier: "Eastman Aviation Chemical / Skydrol Distribution",
      unitValueUsd: 95,
      packagingESD: false,
      nitrogenSealed: false,
      lastInspectionDate: "2026-11-21T16:00:00"
    },
    {
      id: "part-005",
      pn: "AS3582-014",
      sn: "LOT-ORING-26B",
      nsn: "5331-00-580-9281",
      description: "Empaque O-Ring Elastomérico de Nitrilo para Servomando",
      category: "Clase IX - Consumibles Críticos y Sellos (O-Rings)",
      fleet: "UH-60L / S-70i Black Hawk",
      condition: "FN",
      certificateType: "Certificado de Conformidad Militar (CoC Militar)",
      certificateNumber: "COC-PARKER-8812",
      inspectorCertifier: "Parker Aerospace QA # 19",
      tsn: "N/A",
      tso: "N/A",
      shelfLifeDate: "2026-12-15", // ¡Crítico! Vence en menos de 25 días
      status: "Alerta Vencimiento",
      location: "H1-P02-E01-G14",
      stock: 45,
      minStock: 20,
      supplier: "Aero-Dine Military Parts Inc.",
      unitValueUsd: 14,
      packagingESD: true,
      nitrogenSealed: false,
      lastInspectionDate: "2026-11-22T11:20:00"
    },
    {
      id: "part-006",
      pn: "212-040-001-009",
      sn: "SN-BL-8723",
      nsn: "1615-00-138-8921",
      description: "Mástil y Ensamble de Rotor Principal",
      category: "Clase IX - Rotables Dinámicos (Transmisión / Rotores)",
      fleet: "Bell 212 / UH-1N Twin Huey",
      condition: "RP",
      certificateType: "FAA Form 8130-3",
      certificateNumber: "BELL-8130-771",
      inspectorCertifier: "Bell Military Overhaul Insp. # 02",
      tsn: "1890.0 hrs",
      tso: "120.0 hrs",
      shelfLifeDate: "N/A",
      status: "Serviciable",
      location: "H3-P02-E04-G02",
      stock: 2,
      minStock: 1,
      supplier: "Bell Textron Inc.",
      unitValueUsd: 42000,
      packagingESD: false,
      nitrogenSealed: true,
      lastInspectionDate: "2026-11-10T13:40:00"
    },
    {
      id: "part-007",
      pn: "KNS-81-01",
      sn: "SN-AV-33921",
      nsn: "5826-01-229-8741",
      description: "Unidad Receptora de Navegación VOR / RNAV",
      category: "Clase IX - Aviónica, Radar e Instrumentos de Vuelo",
      fleet: "Cessna 208B Grand Caravan",
      condition: "OH",
      certificateType: "FAA Form 8130-3",
      certificateNumber: "AV-8130-551",
      inspectorCertifier: "BendixKing Aviation Repair # 55",
      tsn: "980.0 hrs",
      tso: "0.0 hrs",
      shelfLifeDate: "N/A",
      status: "Serviciable",
      location: "H1-AVIONICA-G03",
      stock: 3,
      minStock: 1,
      supplier: "Aero-Dine Military Parts Inc.",
      unitValueUsd: 12800,
      packagingESD: true,
      nitrogenSealed: false,
      lastInspectionDate: "2026-11-19T08:30:00"
    },
    {
      id: "part-008",
      pn: "70305-02100-041",
      sn: "SN-T700-PMP-11",
      nsn: "2915-01-105-8822",
      description: "Bomba Principal Hidromecánica de Combustible (HMU)",
      category: "Clase IX - Motores y Turbinas (T700 / TV3-117)",
      fleet: "UH-60L / S-70i Black Hawk",
      condition: "OH",
      certificateType: "FAA Form 8130-3",
      certificateNumber: "SA-8130-1092",
      inspectorCertifier: "StandardAero Lead Inspector # 34",
      tsn: "2100.0 hrs",
      tso: "0.0 hrs",
      shelfLifeDate: "2029-10-31",
      status: "Serviciable",
      location: "H1-P04-E02-G08",
      stock: 2,
      minStock: 1,
      supplier: "StandardAero Aviation Services",
      unitValueUsd: 28500,
      packagingESD: true,
      nitrogenSealed: true,
      lastInspectionDate: "2026-11-23T11:00:00"
    }
  ],

  // Ítems actualmente retenidos en Cuarentena Aeronáutica
  quarantineParts: [
    {
      id: "quar-001",
      pn: "70107-08401-042",
      sn: "SN-998214-PEND",
      nsn: "1560-01-384-9910",
      description: "Amortiguador Viscoso de Rotor Principal (Lead-Lag Damper)",
      fleet: "UH-60L / S-70i Black Hawk",
      supplier: "Sikorsky Aircraft / Lockheed Martin Support",
      entryDate: "2026-11-22T15:20:00",
      reason: "Certificado FAA 8130-3 presenta tachadura en bloque 14a y falta firma del inspector autorizado.",
      retentionType: "Falta de Trazabilidad Documental",
      inspectorNotes: "Pieza físicamente en óptimo estado. Se requiere reemisión de formato 8130-3 por el taller proveedor antes de liberar a Almacén Serviciable.",
      status: "Retenido en Cuarentena",
      physicalLocation: "ZONA-CUARENTENA-JAULA-01",
      actionRequired: "Contactar a Sikorsky QA para reemplazo de certificado electrónico."
    },
    {
      id: "quar-002",
      pn: "212-010-400-005",
      sn: "SN-BELL-DAÑO-09",
      nsn: "1615-01-220-4491",
      description: "Yugo Central de Rotor Bipala",
      fleet: "Bell 212 / UH-1N Twin Huey",
      supplier: "Aero-Dine Military Parts Inc.",
      entryDate: "2026-11-21T09:45:00",
      reason: "Empaque primario de madera roto durante transporte aéreo. Mella visual de 1.5mm en zona no crítica.",
      retentionType: "Avería / Inspección No Destructiva (NDI) Requerida",
      inspectorNotes: "Enviado a BAMAV-1 para inspección por líquidos penetrantes y ultrasonido antes de dictaminar.",
      status: "En Prueba de Taller (NDI)",
      physicalLocation: "TALLER-NDI-BAMAV1",
      actionRequired: "Esperar informe técnico de ensayos no destructivos de BAMAV-1."
    }
  ],

  // Actas Históricas de Recepción e Inspección Técnica (RIT)
  initialInspections: [
    {
      id: "RIT-2026-0038",
      actNumber: "ACTA-RIT-DAVAA-2026-0038",
      date: "2026-11-20T14:15:00",
      orderNumber: "OS-AERO-2026-8841",
      supplier: "Sikorsky Aircraft / Lockheed Martin Support",
      fleet: "UH-60L / S-70i Black Hawk",
      flightOrWaybill: "Vuelo Logístico C-130 FAC-1004 / Guía MIL-9921",
      carrier: {
        rank: "Técnico Subjefe",
        name: "Alonso Cárdenas Reyes",
        id: "CC 79.482.109 FAC"
      },
      inspector: {
        rank: "Sargento Primero",
        name: "Víctor M. Gómez Sandoval",
        code: "INSP-AERO-0428"
      },
      generalStatus: "CONFORME_TOTAL",
      itemsCount: 1,
      items: [
        {
          pn: "70400-08101-045",
          sn: "SN-994182-B",
          nsn: "1560-01-284-4412",
          description: "Actuador Hidráulico de Paso Colectivo",
          condition: "OH",
          certType: "FAA Form 8130-3",
          certNumber: "W8130-99412",
          quantityReceived: 1,
          quantityAccepted: 1,
          quantityRejected: 0,
          dictum: "APROBADO_SERVICIABLE",
          assignedLocation: "H1-P03-E02-G05",
          notes: "Sellos de nitrógeno intactos. Presión verificada en 25 PSI. Empaque ESD conforme."
        }
      ],
      signatures: {
        inspectorSigned: true,
        inspectorSignatureText: "SFC. V. GÓMEZ - INSP. BAA #0428",
        carrierSigned: true,
        carrierSignatureText: "TS. ALONSO CÁRDENAS - FAC LOG",
        timestamp: "2026-11-20T14:45:00"
      }
    },
    {
      id: "RIT-2026-0039",
      actNumber: "ACTA-RIT-DAVAA-2026-0039",
      date: "2026-11-22T15:00:00",
      orderNumber: "OS-AERO-2026-8877",
      supplier: "Sikorsky Aircraft / Lockheed Martin Support",
      fleet: "UH-60L / S-70i Black Hawk",
      flightOrWaybill: "Carga DHL Express Aviation AWB # 992817263",
      carrier: {
        rank: "Conductor Comercial",
        name: "Nelson Beltrán Mora",
        id: "CC 80.123.456 DHL"
      },
      inspector: {
        rank: "Sargento Primero",
        name: "Víctor M. Gómez Sandoval",
        code: "INSP-AERO-0428"
      },
      generalStatus: "CONFORME_CON_OBSERVACIONES",
      itemsCount: 1,
      items: [
        {
          pn: "70107-08401-042",
          sn: "SN-998214-PEND",
          nsn: "1560-01-384-9910",
          description: "Amortiguador Viscoso de Rotor Principal",
          condition: "OH",
          certType: "FAA Form 8130-3",
          certNumber: "8130-DISCREPANCIA",
          quantityReceived: 1,
          quantityAccepted: 0,
          quantityRejected: 0,
          dictum: "CUARENTENA",
          assignedLocation: "ZONA-CUARENTENA-JAULA-01",
          notes: "Certificado con borrón en fecha de calibración. Retenido en jaula de cuarentena."
        }
      ],
      signatures: {
        inspectorSigned: true,
        inspectorSignatureText: "SFC. V. GÓMEZ - INSP. BAA #0428",
        carrierSigned: true,
        carrierSignatureText: "NELSON BELTRÁN - DHL CARGA",
        timestamp: "2026-11-22T15:40:00"
      }
    }
  ],

  // Ubicaciones de Almacenamiento Aeronáutico en Hangares
  hangarLocations: [
    { code: "H1-P01-E01-G01", hangar: "Hangar 1 (UH-60 Black Hawk)", rack: "E01", aisle: "P01", bin: "G01", type: "Piezas Pequeñas / Aviónica", occupied: true, currentPn: "70400-08101-045" },
    { code: "H1-P02-E01-G14", hangar: "Hangar 1 (UH-60 Black Hawk)", rack: "E01", aisle: "P02", bin: "G14", type: "Consumibles Sellados / O-Rings", occupied: true, currentPn: "AS3582-014" },
    { code: "H1-P03-E02-G05", hangar: "Hangar 1 (UH-60 Black Hawk)", rack: "E02", aisle: "P03", bin: "G05", type: "Rotables Hidráulicos", occupied: true, currentPn: "70400-08101-045" },
    { code: "H1-P05-E01-G01", hangar: "Hangar 1 (UH-60 Black Hawk)", rack: "E01", aisle: "P05", bin: "G01", type: "Plataforma Motores Turbina", occupied: true, currentPn: "5010T700-01" },
    { code: "H1-AVIONICA-G03", hangar: "Hangar 1 (Taller Aviónica)", rack: "ESD-01", aisle: "P01", bin: "G03", type: "Caja Antiestática Blindada", occupied: true, currentPn: "KNS-81-01" },
    { code: "H2-P01-E05-G01", hangar: "Hangar 2 (Mi-17 Hip)", rack: "E05", aisle: "P01", bin: "G01", type: "Racks Largos Palas Compuestas", occupied: true, currentPn: "51-1100-00-11" },
    { code: "H3-P02-E04-G02", hangar: "Hangar 3 (Bell 212 / Huey II)", rack: "E04", aisle: "P02", bin: "G02", type: "Estructuras Dinámicas", occupied: true, currentPn: "212-040-001-009" },
    { code: "BOD-LIQ-E02", hangar: "Depósito de Líquidos e Inflamables", rack: "E02", aisle: "P01", bin: "Nivel 1", type: "Contención de Derrames / Aceites", occupied: true, currentPn: "MIL-PRF-23699-GAL" },
    { code: "BOD-LIQ-E03", hangar: "Depósito de Líquidos e Inflamables", rack: "E03", aisle: "P01", bin: "Nivel 1", type: "Fluidos Hidráulicos", occupied: true, currentPn: "MIL-PRF-83282-CAN" },
    { code: "ZONA-CUARENTENA-JAULA-01", hangar: "Área de Cuarentena Aeronáutica", rack: "JAULA-01", aisle: "Q01", bin: "Lote A", type: "Material Retenido / Discrepancia", occupied: true, currentPn: "70107-08401-042" }
  ]
};
