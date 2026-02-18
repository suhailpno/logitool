/* ===================================================
   LSOP — Data Layer
   Vehicle Master, Container Master, Rate Card,
   Location Master, Permit Rules
   =================================================== */

// ---- LOCATION MASTER ----
const LOCATIONS = [
    // UAE
    "JAFZA – Jebel Ali Free Zone",
    "KIZAD – Khalifa Industrial Zone",
    "Hamriyah Free Zone – Sharjah",
    "Dubai – Al Quoz Industrial",
    "Dubai – DIP (Dubai Investment Park)",
    "Dubai – Jebel Ali Port",
    "Abu Dhabi – Musaffah",
    "Abu Dhabi – ICAD",
    "Ras Al Khaimah – RAK Free Zone",
    "Fujairah – Port Area",
    "Sharjah – Industrial Area",
    "Ajman – Industrial Area",
    "Umm Al Quwain – Industrial Area",
    // Saudi Arabia
    "Dammam – King Abdulaziz Port",
    "Jubail – Industrial City",
    "Riyadh – Dry Port",
    "Jeddah – Islamic Port",
    // International Ports
    "Mumbai – JNPT",
    "Singapore – PSA Terminal",
    "Rotterdam – Europoort",
    "Houston – Port of Houston",
    "Shanghai – Yangshan Port",
    // Project Sites
    "Project Site – Ruwais",
    "Project Site – DUQM Oman",
    "Project Site – Sohar Oman",
    "Project Site – Bahrain",
    "LSOP – Sharjah Yard",
    "LSOP – Hamriyah Yard",
    "LSOP – JAFZA Yard",
];

// ---- VEHICLE MASTER ----
const VEHICLES = [
    {
        name: "1 Ton Pickup",
        payload: 1000,
        deckLength: 3.0,
        deckWidth: 1.8,
        deckHeight: 0.8,  // height from ground to deck surface
        maxHeight: 4.2,
        type: "light",
        notes: "Ideal for small parts, urgent deliveries"
    },
    {
        name: "3 Ton Truck",
        payload: 3000,
        deckLength: 4.2,
        deckWidth: 2.1,
        deckHeight: 1.0,
        maxHeight: 4.2,
        type: "light",
        notes: "Suitable for medium parts, general cargo"
    },
    {
        name: "7 Ton Truck",
        payload: 7000,
        deckLength: 6.0,
        deckWidth: 2.4,
        deckHeight: 1.2,
        maxHeight: 4.2,
        type: "medium",
        notes: "Multi-purpose freight vehicle"
    },
    {
        name: "10 Ton Truck",
        payload: 10000,
        deckLength: 7.2,
        deckWidth: 2.4,
        deckHeight: 1.2,
        maxHeight: 4.2,
        type: "medium",
        notes: "For heavier consolidated cargo"
    },
    {
        name: "40ft Flatbed Trailer",
        payload: 28000,
        deckLength: 12.0,
        deckWidth: 2.5,
        deckHeight: 1.5,
        maxHeight: 4.2,
        type: "heavy",
        notes: "Standard long cargo transport"
    },
    {
        name: "40ft Flatbed with Side Grill",
        payload: 26000,
        deckLength: 12.0,
        deckWidth: 2.4,
        deckHeight: 1.5,
        maxHeight: 4.2,
        type: "heavy",
        notes: "Cargo protection with side rails. Width limited by grill."
    },
    {
        name: "45ft Flatbed",
        payload: 30000,
        deckLength: 13.6,
        deckWidth: 2.5,
        deckHeight: 1.5,
        maxHeight: 4.2,
        type: "heavy",
        notes: "Extended length for long cargo"
    },
    {
        name: "80ft Extendable Trailer",
        payload: 40000,
        deckLength: 24.0,
        deckWidth: 2.8,
        deckHeight: 1.5,
        maxHeight: 4.2,
        type: "special",
        notes: "For extra-long cargo. RTA permit required for movements."
    },
    {
        name: "Low Bed Trailer",
        payload: 60000,
        deckLength: 15.0,
        deckWidth: 3.0,
        deckHeight: 0.6,
        maxHeight: 4.2,
        type: "special",
        notes: "For heavy & tall cargo. Lower deck height maximizes transport height clearance."
    },
    {
        name: "20ft Flatbed",
        payload: 18000,
        deckLength: 6.09,
        deckWidth: 2.44,
        deckHeight: 1.5,
        maxHeight: 4.2,
        type: "medium",
        notes: "Standard 20ft trailer for density loads."
    },
    {
        name: "40ft HC Container (Static)",
        payload: 28000,
        deckLength: 12.03,
        deckWidth: 2.35,
        deckHeight: 1.5, // Loaded on trailer
        maxHeight: 4.2,
        type: "container",
        notes: "Internal dimensions for container stuffing simulation."
    },
    {
        name: "Super Low Bed (Double Drop)",
        payload: 80000,
        deckLength: 10.0,
        deckWidth: 3.2,
        deckHeight: 0.4,
        maxHeight: 4.2,
        type: "special",
        notes: "Ultra-low deck for oversized plant equipment."
    },
    {
        name: "Multi-Axle Hydraulic Trailer",
        payload: 250000,
        deckLength: 20.0,
        deckWidth: 3.5,
        deckHeight: 1.2,
        maxHeight: 8.0, // Special permits assumed
        type: "heavy-lift",
        notes: "Modular goldhofer type specialized for extreme project cargo."
    }
];

// ---- CONTAINER MASTER ----
const CONTAINERS = [
    {
        name: "20GP",
        type: "standard",
        intLength: 5.9,
        intWidth: 2.35,
        intHeight: 2.39,
        payload: 21770,
        doorWidth: 2.34,
        doorHeight: 2.28,
        tare: 2230,
        cbm: 33.2,
        notes: "Standard 20ft General Purpose"
    },
    {
        name: "40GP",
        type: "standard",
        intLength: 12.03,
        intWidth: 2.35,
        intHeight: 2.39,
        payload: 26680,
        doorWidth: 2.34,
        doorHeight: 2.28,
        tare: 3750,
        cbm: 67.7,
        notes: "Standard 40ft General Purpose"
    },
    {
        name: "40HC",
        type: "standard",
        intLength: 12.03,
        intWidth: 2.35,
        intHeight: 2.69,
        payload: 26460,
        doorWidth: 2.34,
        doorHeight: 2.58,
        tare: 3940,
        cbm: 76.3,
        notes: "40ft High Cube – extra height"
    },
    {
        name: "45HC",
        type: "standard",
        intLength: 13.55,
        intWidth: 2.35,
        intHeight: 2.69,
        payload: 25600,
        doorWidth: 2.34,
        doorHeight: 2.58,
        tare: 4800,
        cbm: 85.7,
        notes: "45ft High Cube – max standard length"
    },
    {
        name: "Open Top",
        type: "special",
        intLength: 12.03,
        intWidth: 2.35,
        intHeight: 2.35,
        payload: 26350,
        doorWidth: 2.34,
        doorHeight: 2.28,
        tare: 4050,
        cbm: 66.5,
        notes: "Top-loading capability. Tarpaulin cover. OOG height possible."
    },
    {
        name: "Flat Rack",
        type: "special",
        intLength: 11.83,
        intWidth: 2.40,
        intHeight: 2.14,
        payload: 39200,
        doorWidth: null,
        doorHeight: null,
        tare: 5000,
        cbm: null,
        notes: "No sides/roof. Ideal for OOG, heavy lifts, and project cargo."
    },
    {
        name: "Breakbulk",
        type: "special",
        intLength: 999,  // no fixed limit
        intWidth: 999,
        intHeight: 999,
        payload: 100000,
        doorWidth: null,
        doorHeight: null,
        tare: 0,
        cbm: null,
        notes: "Conventional vessel. No container constraints. Subject to vessel specs."
    }
];

// ---- RATE CARD TABLE ----
const RATE_CARDS = [
    // Road — UAE Internal
    { partId: "RD-001", from: "JAFZA – Jebel Ali Free Zone", to: "LSOP – Hamriyah Yard", service: "Road", equipment: "40ft Flatbed Trailer", rate: 1800, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Standard route" },
    { partId: "RD-002", from: "JAFZA – Jebel Ali Free Zone", to: "LSOP – Hamriyah Yard", service: "Road", equipment: "45ft Flatbed", rate: 2200, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Extended trailer" },
    { partId: "RD-003", from: "JAFZA – Jebel Ali Free Zone", to: "LSOP – Hamriyah Yard", service: "Road", equipment: "Low Bed Trailer", rate: 3500, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Heavy cargo" },
    { partId: "RD-004", from: "Dubai – Jebel Ali Port", to: "LSOP – Hamriyah Yard", service: "Road", equipment: "40ft Flatbed Trailer", rate: 1650, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Port to yard" },
    { partId: "RD-005", from: "Dubai – Jebel Ali Port", to: "LSOP – Sharjah Yard", service: "Road", equipment: "40ft Flatbed Trailer", rate: 1500, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "" },
    { partId: "RD-006", from: "Dubai – Al Quoz Industrial", to: "LSOP – Hamriyah Yard", service: "Road", equipment: "3 Ton Truck", rate: 650, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Small parts" },
    { partId: "RD-007", from: "Dubai – Al Quoz Industrial", to: "LSOP – Hamriyah Yard", service: "Road", equipment: "7 Ton Truck", rate: 900, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "" },
    { partId: "RD-008", from: "Sharjah – Industrial Area", to: "LSOP – Hamriyah Yard", service: "Road", equipment: "1 Ton Pickup", rate: 350, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Urgent parts" },
    { partId: "RD-009", from: "Sharjah – Industrial Area", to: "LSOP – Hamriyah Yard", service: "Road", equipment: "10 Ton Truck", rate: 950, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "" },
    { partId: "RD-010", from: "Abu Dhabi – Musaffah", to: "LSOP – Hamriyah Yard", service: "Road", equipment: "40ft Flatbed Trailer", rate: 2800, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Long haul" },
    { partId: "RD-011", from: "Abu Dhabi – ICAD", to: "KIZAD – Khalifa Industrial Zone", service: "Road", equipment: "40ft Flatbed Trailer", rate: 1200, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "" },
    { partId: "RD-012", from: "KIZAD – Khalifa Industrial Zone", to: "LSOP – Hamriyah Yard", service: "Road", equipment: "Low Bed Trailer", rate: 4200, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Heavy + long distance" },
    { partId: "RD-013", from: "Ras Al Khaimah – RAK Free Zone", to: "LSOP – Hamriyah Yard", service: "Road", equipment: "7 Ton Truck", rate: 1100, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "" },
    { partId: "RD-014", from: "Hamriyah Free Zone – Sharjah", to: "LSOP – Hamriyah Yard", service: "Road", equipment: "1 Ton Pickup", rate: 200, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Local movement" },
    { partId: "RD-015", from: "Hamriyah Free Zone – Sharjah", to: "LSOP – Hamriyah Yard", service: "Road", equipment: "3 Ton Truck", rate: 350, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Local movement" },
    { partId: "RD-016", from: "Dubai – DIP (Dubai Investment Park)", to: "LSOP – Hamriyah Yard", service: "Road", equipment: "40ft Flatbed Trailer", rate: 2000, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "" },
    { partId: "RD-017", from: "LSOP – JAFZA Yard", to: "LSOP – Hamriyah Yard", service: "Road", equipment: "80ft Extendable Trailer", rate: 5500, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Permit required" },
    { partId: "RD-018", from: "Fujairah – Port Area", to: "LSOP – Hamriyah Yard", service: "Road", equipment: "40ft Flatbed Trailer", rate: 2400, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "" },

    // Sea Freight
    { partId: "SF-001", from: "Dubai – Jebel Ali Port", to: "Dammam – King Abdulaziz Port", service: "Sea", equipment: "20GP", rate: 2800, currency: "USD", validFrom: "2026-01-01", validTo: "2026-06-30", remarks: "FCL rate" },
    { partId: "SF-002", from: "Dubai – Jebel Ali Port", to: "Dammam – King Abdulaziz Port", service: "Sea", equipment: "40GP", rate: 4200, currency: "USD", validFrom: "2026-01-01", validTo: "2026-06-30", remarks: "FCL rate" },
    { partId: "SF-003", from: "Dubai – Jebel Ali Port", to: "Dammam – King Abdulaziz Port", service: "Sea", equipment: "40HC", rate: 4600, currency: "USD", validFrom: "2026-01-01", validTo: "2026-06-30", remarks: "FCL rate" },
    { partId: "SF-004", from: "Dubai – Jebel Ali Port", to: "Dammam – King Abdulaziz Port", service: "Sea", equipment: "Flat Rack", rate: 7500, currency: "USD", validFrom: "2026-01-01", validTo: "2026-06-30", remarks: "OOG surcharge may apply" },
    { partId: "SF-005", from: "Dubai – Jebel Ali Port", to: "Mumbai – JNPT", service: "Sea", equipment: "20GP", rate: 550, currency: "USD", validFrom: "2026-01-01", validTo: "2026-06-30", remarks: "Spot rate" },
    { partId: "SF-006", from: "Dubai – Jebel Ali Port", to: "Mumbai – JNPT", service: "Sea", equipment: "40HC", rate: 950, currency: "USD", validFrom: "2026-01-01", validTo: "2026-06-30", remarks: "Spot rate" },
    { partId: "SF-007", from: "Dubai – Jebel Ali Port", to: "Singapore – PSA Terminal", service: "Sea", equipment: "40HC", rate: 1800, currency: "USD", validFrom: "2026-01-01", validTo: "2026-06-30", remarks: "" },
    { partId: "SF-008", from: "Dubai – Jebel Ali Port", to: "Shanghai – Yangshan Port", service: "Sea", equipment: "40HC", rate: 2200, currency: "USD", validFrom: "2026-01-01", validTo: "2026-06-30", remarks: "" },
    { partId: "SF-009", from: "Dubai – Jebel Ali Port", to: "Rotterdam – Europoort", service: "Sea", equipment: "40HC", rate: 3200, currency: "USD", validFrom: "2026-01-01", validTo: "2026-06-30", remarks: "" },
    { partId: "SF-010", from: "Dubai – Jebel Ali Port", to: "Houston – Port of Houston", service: "Sea", equipment: "Flat Rack", rate: 9500, currency: "USD", validFrom: "2026-01-01", validTo: "2026-06-30", remarks: "Project cargo rate" },
    { partId: "SF-011", from: "Dubai – Jebel Ali Port", to: "Project Site – Sohar Oman", service: "Sea", equipment: "Breakbulk", rate: 85, currency: "USD", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Per freight ton (W/M)" },
    { partId: "SF-012", from: "Dubai – Jebel Ali Port", to: "Project Site – DUQM Oman", service: "Sea", equipment: "Breakbulk", rate: 120, currency: "USD", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Per freight ton (W/M)" },
    { partId: "SF-013", from: "Dubai – Jebel Ali Port", to: "Jubail – Industrial City", service: "Sea", equipment: "40GP", rate: 4800, currency: "USD", validFrom: "2026-01-01", validTo: "2026-06-30", remarks: "" },

    // Crane Services
    { partId: "CR-001", from: "LSOP – Hamriyah Yard", to: "LSOP – Hamriyah Yard", service: "Crane", equipment: "25T Mobile Crane", rate: 1500, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "8-hour shift" },
    { partId: "CR-002", from: "LSOP – Hamriyah Yard", to: "LSOP – Hamriyah Yard", service: "Crane", equipment: "50T Mobile Crane", rate: 3200, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "8-hour shift" },
    { partId: "CR-003", from: "LSOP – Hamriyah Yard", to: "LSOP – Hamriyah Yard", service: "Crane", equipment: "100T Mobile Crane", rate: 6500, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "8-hour shift" },
    { partId: "CR-004", from: "LSOP – Hamriyah Yard", to: "LSOP – Hamriyah Yard", service: "Crane", equipment: "200T Crawler Crane", rate: 12000, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Daily rate" },
    { partId: "CR-005", from: "JAFZA – Jebel Ali Free Zone", to: "JAFZA – Jebel Ali Free Zone", service: "Crane", equipment: "50T Mobile Crane", rate: 3500, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Includes mobilization" },

    // Special Services
    { partId: "SP-001", from: "LSOP – Hamriyah Yard", to: "LSOP – Hamriyah Yard", service: "Special", equipment: "Forklift 3T", rate: 400, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Per shift" },
    { partId: "SP-002", from: "LSOP – Hamriyah Yard", to: "LSOP – Hamriyah Yard", service: "Special", equipment: "Forklift 7T", rate: 650, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Per shift" },
    { partId: "SP-003", from: "LSOP – Hamriyah Yard", to: "LSOP – Hamriyah Yard", service: "Special", equipment: "SPMT (Self-Propelled Modular Transporter)", rate: 25000, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Per day, per axle line" },
    { partId: "SP-004", from: "Dubai – Jebel Ali Port", to: "LSOP – Hamriyah Yard", service: "Special", equipment: "Escort Vehicle", rate: 800, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Per trip" },
    { partId: "SP-005", from: "JAFZA – Jebel Ali Free Zone", to: "LSOP – Hamriyah Yard", service: "Special", equipment: "RTA Permit Processing", rate: 1200, currency: "AED", validFrom: "2026-01-01", validTo: "2026-12-31", remarks: "Varies by cargo size" },
];

// ---- PERMIT RULES ----
const PERMIT_RULES = {
    overwidth: {
        threshold: 2.55,
        label: "Overwidth",
        rtaPermit: true,
        description: "Cargo exceeds standard road width (2.55m)"
    },
    overheight: {
        threshold: 4.2,
        label: "Overheight",
        rtaPermit: true,
        description: "Total transport height exceeds 4.2m"
    },
    escortRequired: {
        widthThreshold: 3.0,
        label: "Escort Required",
        description: "Cargo width exceeds 3.0m — police/escort vehicle required"
    },
    routeSurvey: {
        widthThreshold: 3.5,
        heightThreshold: 4.5,
        label: "Route Survey Required",
        description: "Extreme OOG — route survey mandatory"
    },
    nightMovement: {
        widthThreshold: 4.0,
        heightThreshold: 5.0,
        weightThreshold: 50000,
        label: "Night Movement Only",
        description: "Extreme OOG — movement restricted to night hours"
    }
};

// ---- EQUIPMENT LIST (for Rate Finder dropdown) ----
const EQUIPMENT_LIST = [
    // Road
    "1 Ton Pickup",
    "3 Ton Truck",
    "7 Ton Truck",
    "10 Ton Truck",
    "40ft Flatbed Trailer",
    "40ft Flatbed with Side Grill",
    "45ft Flatbed",
    "80ft Extendable Trailer",
    "Low Bed Trailer",
    // Sea
    "20GP",
    "40GP",
    "40HC",
    "45HC",
    "Open Top",
    "Flat Rack",
    "Breakbulk",
    // Crane
    "25T Mobile Crane",
    "50T Mobile Crane",
    "100T Mobile Crane",
    "200T Crawler Crane",
    // Special
    "Forklift 3T",
    "Forklift 7T",
    "SPMT (Self-Propelled Modular Transporter)",
    "Escort Vehicle",
    "RTA Permit Processing",
];

// ---- UNIT CONVERSION FACTORS ---- 
const DIM_TO_METERS = {
    mm: 0.001,
    cm: 0.01,
    m: 1,
    ft: 0.3048,
    in: 0.0254
};

const WEIGHT_TO_KG = {
    kg: 1,
    ton: 1000,
    lbs: 0.453592
};
