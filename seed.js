const { MongoClient, ServerApiVersion } = require("mongodb");
require("dotenv").config();

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.nfpioi1.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

const categories = [
  {
    name: "Electronics & Gadgets",
    image: "https://i.ibb.co/60r2N93r/electronics.jpg",
  },
  {
    name: "Home & Kitchen Appliances",
    image: "https://i.ibb.co/Q7mDhq1M/home-and-kitchen.jpg",
  },
  {
    name: "Fashion & Apparel",
    image: "https://i.ibb.co/mk7ynn0/clothes.jpg",
  },
  {
    name: "Industrial Machinery & Tools",
    image: "https://i.ibb.co/KzmzMtBb/industrial.jpg",
  },
  {
    name: "Health & Beauty",
    image: "https://i.ibb.co/VpttkQ8p/health.jpg",
  },
  {
    name: "Automotive Parts & Accessories",
    image: "https://i.ibb.co/nqb3PVjz/automotive.jpg",
  },
  {
    name: "Office Supplies & Stationery",
    image: "https://i.ibb.co/bRYNZMMc/office.jpg",
  },
];

const products = [
  {
    name: "Wireless Headphones",
    brand: "SoundMax",
    category: "Electronics & Gadgets",
    minimum_selling_quantity: 100,
    description: "High-quality Bluetooth headphones with noise cancellation.",
    price: 59.99,
    rating: 4.5,
    image: "https://i.ibb.co/SX50Z7P8/headphone.jpg",
    available_quantity:2000,
  },
  {
    name: "Smartphone Charger",
    brand: "VoltEdge",
    category: "Electronics & Gadgets",
    minimum_selling_quantity: 200,
    description: "Fast-charging USB-C charger for Android & iOS.",
    price: 14.99,
    rating: 4.2,
    image: "https://i.ibb.co/4ZLd54Pf/charger.jpg",
    available_quantity:2000,
  },

  {
    name: "iPhone 14 Pro",
    image: "https://i.ibb.co/TNvcSts/iphone.jpg",
    brand: "Apple",
    category: "Electronics & Gadgets",
    price: 1099,
    rating: 4.8,
    description: "Latest iPhone with A16 Bionic chip and 48MP camera.",
    minimum_selling_quantity: 15,
    available_quantity:1200,
  },
  {
    name: "Samsung Galaxy S23",
    image: "https://i.ibb.co/gFy4ghkc/s23.jpg",
    brand: "Samsung",
    category: "Electronics & Gadgets",
    price: 899,
    rating: 4.6,
    description: "Flagship phone with AMOLED display and triple camera.",
    minimum_selling_quantity: 25,
    available_quantity:200,
  },
  {
    name: "Air Fryer",
    image: "https://i.ibb.co/ccBKsVrL/air-fryer.jpg",
    brand: "Philips",
    category: "Home & Kitchen Appliances",
    price: 150,
    rating: 4.5,
    description: "Oil-free air fryer with digital controls.",
    minimum_selling_quantity: 100,
    available_quantity:2200,
  },
  {
    name: "Blender",
    brand: "MixIt",
    category: "Home & Kitchen Appliances",
    minimum_selling_quantity: 80,
    description: "Multi-speed blender with stainless steel blades.",
    price: 39.99,
    rating: 4.3,
    image: "https://i.ibb.co/RTy281Ft/blender.jpg",
    available_quantity:3200,
  },
  {
    name: "Men's Denim Jacket",
    brand: "UrbanWear",
    category: "Fashion & Apparel",
    minimum_selling_quantity: 120,
    description: "Classic blue denim jacket for men.",
    price: 49.99,
    rating: 4.4,
    image: "https://i.ibb.co/7JFpgsqd/jacket.jpg",
    available_quantity:1200,
  },
  {
    name: "Women's Sneakers",
    brand: "FitStep",
    category: "Fashion & Apparel",
    minimum_selling_quantity: 100,
    description: "Lightweight running shoes for everyday use.",
    price: 29.99,
    rating: 4.1,
    image: "https://i.ibb.co/xtvDbTTy/women-snekers.jpg",
    available_quantity:1000,
  },
  {
    name: "Men's Leather Jacket",
    image: "https://i.ibb.co/KpkdbMkX/leather-jaacket.jpg",
    brand: "Zara",
    category: "Fashion & Apparel",
    price: 250,
    rating: 4.7,
    description: "Genuine leather biker jacket for men.",
    minimum_selling_quantity: 30,
    available_quantity:200,
  },
  {
    name: "Industrial Drill Machine",
    image: "https://i.ibb.co/gFSN7KFB/drill-machine.jpg",
    brand: "Bosch",
    category: "Industrial Machinery & Tools",
    price: 780,
    rating: 4.4,
    description: "Heavy-duty drill machine with multiple speed settings.",
    minimum_selling_quantity: 20,
    available_quantity:200,
  },
  {
    name: "Electric Drill",
    brand: "ToolPro",
    category: "Industrial Machinery & Tools",
    minimum_selling_quantity: 30,
    description: "Cordless electric drill with multiple heads.",
    price: 129.99,
    rating: 4.7,
    image: "https://i.ibb.co/vrNdTKL/electric-drill.jpg",
    available_quantity:200,
  },
  {
    name: "Welding Machine",
    brand: "WeldCraft",
    category: "Industrial Machinery & Tools",
    minimum_selling_quantity: 50,
    description: "Portable MIG welding machine for heavy-duty use.",
    price: 299.99,
    rating: 4.6,
    image: "https://i.ibb.co/21g1VvZx/welding.jpg",
    available_quantity:900,
  },
   {
    name: "Facial Cleanser",
    brand: "GlowSkin",
    category: "Health & Beauty",
    minimum_selling_quantity: 150,
    description: "Organic face wash suitable for all skin types.",
    price: 12.99,
    rating: 4.3,
    image: "https://i.ibb.co/7NN6Xr8L/facial-cleaning.jpg",
    available_quantity:2500,
  },
  {
    name: "Hair Dryer",
    brand: "StylePro",
    category: "Health & Beauty",
    minimum_selling_quantity: 50,
    description: "Compact hair dryer with ionic technology.",
    price: 24.99,
    rating: 4.4,
    image: "https://i.ibb.co/21pTw8tZ/hair-dryer.jpg",
    available_quantity:200,
  },
  {
    name: "Organic Face Serum",
    image: "https://i.ibb.co/GQwqL5rd/face-serum.jpg",
    brand: "The Ordinary",
    category: "Health & Beauty",
    price: 45,
    rating: 4.9,
    description: "Hydrating and anti-aging face serum.",
    minimum_selling_quantity: 120,
    available_quantity:1500,
  },
  {
    name: "Car Air Filter",
    brand: "AutoAir",
    category: "Automotive Parts & Accessories",
    minimum_selling_quantity: 50,
    description: "High-performance air filter for cars.",
    price: 19.99,
    rating: 4.2,
    image: "https://i.ibb.co/DdvXVVk/car-air-filtre.jpg",
    available_quantity:500,
  },
  {
    name: "LED Headlights",
    brand: "BrightRide",
    category: "Automotive Parts & Accessories",
    minimum_selling_quantity: 40,
    description: "Bright and energy-efficient car headlights.",
    price: 34.99,
    rating: 4.5,
    image: "https://i.ibb.co/zVFsFzdx/led-headlights.jpg",
    available_quantity:800,
  },
   {
    name: "A4 Notebooks (Pack of 10)",
    brand: "NoteX",
    category: "Office Supplies & Stationery",
    minimum_selling_quantity: 100,
    description: "Lined notebooks for school or office use.",
    price: 15.99,
    rating: 4.0,
    image: "https://i.ibb.co/k655L43n/a4.jpg",
    available_quantity:1200,
  },
  {
    name: "Ballpoint Pens (Box of 50)",
    brand: "WriteWell",
    category: "Office Supplies & Stationery",
    minimum_selling_quantity: 200,
    description: "Smooth writing ballpoint pens.",
    price: 9.99,
    rating: 4.3,
    image: "https://i.ibb.co/hJC6y5Z0/pen.jpg",
    available_quantity:2500,
  },
];


async function run() {
  try {
    await client.connect();
    const db = client.db("bulkCartel");
    const categoryCollection = db.collection("categories");
    const productCollection = db.collection("products");

    
    for (const category of categories) {
      const existingCategory = await categoryCollection.findOne({ name: category.name });
      if (!existingCategory) {
        await categoryCollection.insertOne(category);
        console.log(`Inserted category: ${category.name}`);
      } else {
        console.log(`Category already exists: ${category.name}`);
      }
    }

   
    for (const product of products) {
      const existingProduct = await productCollection.findOne({
        name: product.name,
        brand: product.brand,
      });
      if (!existingProduct) {
        await productCollection.insertOne(product);
        console.log(`Inserted product: ${product.name} (${product.brand})`);
      } else {
        console.log(`Product already exists: ${product.name} (${product.brand})`);
      }
    }
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    await client.close();
  }
}

run();