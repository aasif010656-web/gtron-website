import mysql from "mysql2/promise";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to load verified legacy GTRON specification records.");
}

const categories = [
  { name: "Washing Machines", slug: "washing-machines", displayOrder: 2 },
];

const products = [
  {
    categorySlug: "washing-machines",
    modelNumber: "GT-3001SWM",
    title: "GTRON GT-3001SWM Twin Tub Washing Machine",
    description: "GTRON GT-3001SWM twin-tub washing machine for family laundry care, with a 10 kg wash capacity.",
    specifications: ["Twin-tub washing machine", "10 kg wash capacity"],
    price: "49.990 KD",
    imageUrl: "/manus-storage/washing_machine_10kg_hd_3839bcf6.jpg",
    displayOrder: 1,
  },
  {
    categorySlug: "washing-machines",
    modelNumber: "GT-3000SWM",
    title: "GTRON GT-3000SWM Twin Tub Washing Machine",
    description: "GTRON GT-3000SWM twin-tub washing machine for compact everyday laundry care, with a 7 kg wash capacity.",
    specifications: ["Twin-tub washing machine", "7 kg wash capacity"],
    price: "37.990 KD",
    imageUrl: null,
    displayOrder: 2,
  },
  {
    categorySlug: "grinders",
    modelNumber: "GT-1115",
    title: "GTRON GT-1115 3-in-1 Mixer Grinder",
    description: "GTRON GT-1115 3-in-1 mixer grinder with a 1000W copper motor, three stainless-steel jars, and practical protection features for everyday blending and grinding.",
    specifications: [
      "1000W Indian blender with 100% copper motor",
      "Three stainless-steel jars: 1.5L liquidising, 1.2L dry, and 0.5L chutney jar",
      "Double oil seal and inbuilt flow breakers",
      "Three-speed rotary control with incher",
      "Replaceable blades and overload protection for the motor",
      "Made in India · designed in Japan",
    ],
    price: "24.990 KD",
    imageUrl: null,
    displayOrder: 20,
  },
  {
    categorySlug: "infrared-cookers-and-ovens",
    modelNumber: "GT-2350",
    title: "GTRON GT-2350 Microwave Oven",
    description: "GTRON GT-2350 countertop microwave oven with a compact 20L capacity, multi-level power control, and mirror-glass styling.",
    specifications: [
      "20L oven capacity",
      "220–240V operating voltage · 50Hz",
      "700W output power · 1100W input power",
      "Five power levels",
      "Mirror-glass door finish",
      "Product dimensions: 445 × 259 × 321 mm",
    ],
    price: "16.990 KD",
    imageUrl: null,
    displayOrder: 20,
  },
  {
    categorySlug: "infrared-cookers-and-ovens",
    modelNumber: "GT-2302IRC",
    title: "GTRON GT-2302IRC Infrared Cooker",
    description: "GTRON GT-2302IRC portable infrared cooker with touch controls, LED display, multi-level heat selection, and safety protection.",
    specifications: [
      "Portable infrared cooker · 220–240V · 50–60Hz",
      "2000W power output with touch control and digital LED display",
      "Eight power and temperature levels",
      "A-grade black crystal glass cooking surface",
      "Compatible with pots of any material",
      "High/low voltage and heating protection",
      "Three-hour timer and child lock",
    ],
    price: "12.990 KD",
    imageUrl: "/manus-storage/gtron-gt2302irc-product_3e619fd4.jpeg",
    displayOrder: 21,
  },
  {
    categorySlug: "infrared-cookers-and-ovens",
    modelNumber: "GT-2303IRC",
    title: "GTRON GT-2303IRC Infrared Cooker",
    description: "GTRON GT-2303IRC portable infrared cooker with touch controls, LED display, multi-level heat selection, and safety protection.",
    specifications: [
      "Portable infrared cooker · 220–240V · 50–60Hz",
      "2000W power output with touch control and digital LED display",
      "Eight power and temperature levels",
      "A-grade black crystal glass cooking surface",
      "Compatible with pots of any material",
      "High/low voltage and heating protection",
      "Three-hour timer and child lock",
    ],
    price: "11.990 KD",
    imageUrl: null,
    displayOrder: 22,
  },
  {
    categorySlug: "irons",
    modelNumber: "GT-2003STI",
    title: "GTRON GT-2003STI Steam Iron",
    description: "GTRON GT-2003STI steam iron for dry ironing, spray and steam performance, with practical safety and temperature controls.",
    specifications: [
      "Dry ironing, spray and steam functions",
      "Self-cleaning system and soft-grip handle",
      "Powerful burst steam and vertical steam",
      "Adjustable thermostat and variable steam control",
      "Flexible 360° swivel cord guard",
      "Overheat safety protection and indicator light",
      "220–240V · 50–60Hz",
    ],
    price: "6.990 KD",
    imageUrl: "/manus-storage/gtron-gt2003sti-product_5af96eb7.jpeg",
    displayOrder: 20,
  },
  {
    categorySlug: "irons",
    modelNumber: "GT-2001STI",
    title: "GTRON GT-2001STI Steam Iron",
    description: "GTRON GT-2001STI steam iron for dry ironing, spray and steam performance, with practical safety and temperature controls.",
    specifications: [
      "Dry ironing, spray and steam functions",
      "Self-cleaning system and soft-grip handle",
      "Powerful burst steam and vertical steam",
      "Adjustable thermostat and variable steam control",
      "Flexible 360° swivel cord guard",
      "Overheat safety protection and indicator light",
      "220–240V · 50–60Hz",
    ],
    price: "4.990 KD",
    imageUrl: null,
    displayOrder: 21,
  },
  {
    categorySlug: "kettles",
    modelNumber: "GT-2501DKT",
    title: "GTRON GT-2501DKT Double-Layer Kettle",
    description: "GTRON GT-2501DKT double-layer kettle with a 1.7L capacity, cool-touch body, and automatic boiling safety features.",
    specifications: [
      "1.7L capacity", "1800–2150W · 220–240V · 50–60Hz", "Double-wall cool-touch kettle body",
      "Dry-boil protection and automatic switch-off", "Food-grade SS 304 inner body", "CB standard · Japan Technology",
    ],
    price: "7.990 KD",
    imageUrl: null,
    displayOrder: 20,
  },
  {
    categorySlug: "kettles",
    modelNumber: "GT-2500DKT",
    title: "GTRON GT-2500DKT Double-Layer Kettle",
    description: "GTRON GT-2500DKT double-layer kettle with a 1.2L capacity, cool-touch body, and automatic boiling safety features.",
    specifications: [
      "1.2L capacity", "1500–1800W · 220–240V · 50–60Hz", "Double-wall cool-touch kettle body",
      "Dry-boil protection and automatic switch-off", "Food-grade SS 304 inner body", "CB standard · Japan Technology",
    ],
    price: "6.990 KD",
    imageUrl: null,
    displayOrder: 21,
  },
  {
    categorySlug: "irons",
    modelNumber: "GT-2006HDI",
    title: "GTRON GT-2006HDI Heavy Duty Iron",
    description: "GTRON GT-2006HDI heavy duty iron with a ceramic soleplate, temperature control, and overheat safety protection.",
    specifications: [
      "Heavy-weight body", "Ceramic soleplate", "Pilot lamp", "Temperature control knob",
      "High-quality thermostat controller", "Overheat protection", "Japan Technology",
    ],
    price: "7.490 KD",
    imageUrl: null,
    displayOrder: 22,
  },
  {
    categorySlug: "irons",
    modelNumber: "GT-2004HDI",
    title: "GTRON GT-2004HDI Heavy Duty Iron",
    description: "GTRON GT-2004HDI heavy duty iron with a ceramic soleplate, temperature control, and overheat safety protection.",
    specifications: [
      "Heavy-weight body", "Ceramic soleplate", "Plastic handle", "Temperature control knob",
      "High-quality thermostat controller", "Overheat protection", "Japan Technology",
    ],
    price: "6.990 KD",
    imageUrl: null,
    displayOrder: 23,
  },
  {
    categorySlug: "torches-and-flashlights",
    modelNumber: "GT-56FL",
    title: "GTRON GT-56FL Flashlight",
    description: "GTRON GT-56FL high-output flashlight with XHP70 LED, multi-mode lighting, and waterproof protection.",
    specifications: [
      "XHP70 LED · 3000 lumens · 30W", "High 7 hr · Medium 10 hr · Low 15 hr runtime",
      "Three 18650 3.7V 10000mAh batteries", "High · Medium · Low · Flash · SOS modes",
      "Intelligent overcharge/discharge protection", "Waterproof design", "GTRON Technology · Japan",
    ],
    price: "9.990 KD",
    imageUrl: null,
    displayOrder: 20,
  },
  {
    categorySlug: "torches-and-flashlights",
    modelNumber: "GT-55FL",
    title: "GTRON GT-55FL Flashlight",
    description: "GTRON GT-55FL flashlight with XHP50 LED, multi-mode lighting, and waterproof protection.",
    specifications: [
      "XHP50 LED · 2000 lumens · 20W", "High 4 hr · Medium 7 hr · Low 10 hr runtime",
      "18650 3.7V 4500mAh battery", "High · Medium · Low · Flash · SOS modes",
      "Intelligent overcharge/discharge protection", "Waterproof design", "GTRON Technology · Japan",
    ],
    price: "8.490 KD",
    imageUrl: null,
    displayOrder: 21,
  },
];

const connection = await mysql.createConnection({ uri: databaseUrl });

try {
  await connection.beginTransaction();

  for (const category of categories) {
    await connection.execute(
      `INSERT INTO categories (name, slug, displayOrder, isVisible)
       VALUES (?, ?, ?, TRUE)
       ON DUPLICATE KEY UPDATE name = VALUES(name), displayOrder = VALUES(displayOrder), isVisible = TRUE`,
      [category.name, category.slug, category.displayOrder],
    );
  }

  const [categoryRows] = await connection.query("SELECT id, slug FROM categories");
  const categoryIdBySlug = new Map(categoryRows.map(row => [row.slug, row.id]));

  for (const product of products) {
    const categoryId = categoryIdBySlug.get(product.categorySlug);
    if (!categoryId) throw new Error(`Missing category: ${product.categorySlug}`);

    await connection.execute(
      `INSERT INTO products (categoryId, modelNumber, title, description, specifications, price, imageUrl, isVisible, displayOrder)
       VALUES (?, ?, ?, ?, ?, ?, ?, TRUE, ?)
       ON DUPLICATE KEY UPDATE
         categoryId = VALUES(categoryId),
         title = VALUES(title),
         description = VALUES(description),
         specifications = VALUES(specifications),
         price = VALUES(price),
         imageUrl = COALESCE(products.imageUrl, VALUES(imageUrl)),
         isVisible = TRUE,
         displayOrder = VALUES(displayOrder)`,
      [
        categoryId,
        product.modelNumber,
        product.title,
        product.description,
        JSON.stringify(product.specifications),
        product.price,
        product.imageUrl,
        product.displayOrder,
      ],
    );
  }

  await connection.commit();
  console.log(`Imported ${products.length} source-verifiable GTRON product specifications.`);
} catch (error) {
  await connection.rollback();
  throw error;
} finally {
  await connection.end();
}
