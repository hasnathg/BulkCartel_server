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
    image: "https://images.unsplash.com/photo-1620783770629-122b7f187703?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    name: "Home & Kitchen Appliances",
    image: "https://images.unsplash.com/photo-1740803292349-c7e53f7125b2?q=80&w=1502&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    name: "Fashion & Apparel",
    image: "https://images.unsplash.com/photo-1499971856191-1a420a42b498?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTN8fEZhc2hpb24lMjAlMjYlMjBBcHBhcmVsfGVufDB8fDB8fHww",
  },
  {
    name: "Industrial Machinery & Tools",
    image: "https://images.unsplash.com/photo-1513828646384-e4d8ec30d2bb?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    name: "Health & Beauty",
    image: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    name: "Automotive Parts & Accessories",
    image: "https://plus.unsplash.com/premium_photo-1672723447001-52a2e9f7f58d?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    name: "Office Supplies & Stationery",
    image: "https://plus.unsplash.com/premium_photo-1685287730155-67d1c3740c7b?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
];

const products = [
  {
    name: "Wireless Headphones",
    brand: "SoundMax",
    category: "Electronics & Gadgets",
    minimum_selling_quantity: 10,
    description: "High-quality Bluetooth headphones with noise cancellation.",
    price: 59.99,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1585386959984-a415522e3f57?q=80",
    available_quantity:200,
  },
  {
    name: "Smartphone Charger",
    brand: "VoltEdge",
    category: "Electronics & Gadgets",
    minimum_selling_quantity: 20,
    description: "Fast-charging USB-C charger for Android & iOS.",
    price: 14.99,
    rating: 4.2,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80",
    available_quantity:200,
  },

  {
    name: "iPhone 14 Pro",
    image: "https://images.unsplash.com/photo-1670773451104-1c5c0c3dc6cf",
    brand: "Apple",
    category: "Electronics & Gadgets",
    price: 1099,
    rating: 4.8,
    description: "Latest iPhone with A16 Bionic chip and 48MP camera.",
    minimum_selling_quantity: 5,
    available_quantity:200,
  },
  {
    name: "Samsung Galaxy S23",
    image: "https://images.unsplash.com/photo-1606813902472-d5175e8f2af5",
    brand: "Samsung",
    category: "Electronics & Gadgets",
    price: 899,
    rating: 4.6,
    description: "Flagship phone with AMOLED display and triple camera.",
    minimum_selling_quantity: 5,
    available_quantity:200,
  },
  {
    name: "Air Fryer",
    image: "https://images.unsplash.com/photo-1612178991214-83656f5a9873",
    brand: "Philips",
    category: "Home & Kitchen Appliances",
    price: 150,
    rating: 4.5,
    description: "Oil-free air fryer with digital controls.",
    minimum_selling_quantity: 10,
    available_quantity:200,
  },
  {
    name: "Blender",
    brand: "MixIt",
    category: "Home & Kitchen Appliances",
    minimum_selling_quantity: 8,
    description: "Multi-speed blender with stainless steel blades.",
    price: 39.99,
    rating: 4.3,
    image: "https://images.unsplash.com/photo-1601049911999-3a8e2299c2e8?q=80",
    available_quantity:200,
  },
  {
    name: "Men's Denim Jacket",
    brand: "UrbanWear",
    category: "Fashion & Apparel",
    minimum_selling_quantity: 12,
    description: "Classic blue denim jacket for men.",
    price: 49.99,
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1530847887473-83eaa6e6f65d?q=80",
    available_quantity:200,
  },
  {
    name: "Women's Sneakers",
    brand: "FitStep",
    category: "Fashion & Apparel",
    minimum_selling_quantity: 10,
    description: "Lightweight running shoes for everyday use.",
    price: 29.99,
    rating: 4.1,
    image: "https://images.unsplash.com/photo-1528701800489-20be38b3b5f1?q=80",
    available_quantity:200,
  },
  {
    name: "Men's Leather Jacket",
    image: "https://images.unsplash.com/photo-1542062703-4fca982edc27",
    brand: "Zara",
    category: "Fashion & Apparel",
    price: 250,
    rating: 4.7,
    description: "Genuine leather biker jacket for men.",
    minimum_selling_quantity: 3,
    available_quantity:200,
  },
  {
    name: "Industrial Drill Machine",
    image: "https://images.unsplash.com/photo-1581091870613-fd1f92b8f042",
    brand: "Bosch",
    category: "Industrial Machinery & Tools",
    price: 780,
    rating: 4.4,
    description: "Heavy-duty drill machine with multiple speed settings.",
    minimum_selling_quantity: 2,
    available_quantity:200,
  },
  {
    name: "Electric Drill",
    brand: "ToolPro",
    category: "Industrial Machinery & Tools",
    minimum_selling_quantity: 3,
    description: "Cordless electric drill with multiple heads.",
    price: 129.99,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1595433562696-19bdb148d3f5?q=80",
    available_quantity:200,
  },
  {
    name: "Welding Machine",
    brand: "WeldCraft",
    category: "Industrial Machinery & Tools",
    minimum_selling_quantity: 2,
    description: "Portable MIG welding machine for heavy-duty use.",
    price: 299.99,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1618886614639-6e1b82d5c497?q=80",
    available_quantity:200,
  },
   {
    name: "Facial Cleanser",
    brand: "GlowSkin",
    category: "Health & Beauty",
    minimum_selling_quantity: 15,
    description: "Organic face wash suitable for all skin types.",
    price: 12.99,
    rating: 4.3,
    image: "https://images.unsplash.com/photo-1626178796604-f692c8d52b76?q=80",
    available_quantity:200,
  },
  {
    name: "Hair Dryer",
    brand: "StylePro",
    category: "Health & Beauty",
    minimum_selling_quantity: 5,
    description: "Compact hair dryer with ionic technology.",
    price: 24.99,
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1611075382289-b3e3a0c16976?q=80",
    available_quantity:200,
  },
  {
    name: "Organic Face Serum",
    image: "https://images.unsplash.com/photo-1604909053273-51ae9dc2f78f",
    brand: "The Ordinary",
    category: "Health & Beauty",
    price: 45,
    rating: 4.9,
    description: "Hydrating and anti-aging face serum.",
    minimum_selling_quantity: 20,
    available_quantity:200,
  },
  {
    name: "Car Air Filter",
    brand: "AutoAir",
    category: "Automotive Parts & Accessories",
    minimum_selling_quantity: 10,
    description: "High-performance air filter for cars.",
    price: 19.99,
    rating: 4.2,
    image: "https://images.unsplash.com/photo-1589939705384-5185137d7c3b?q=80",
    available_quantity:200,
  },
  {
    name: "LED Headlights",
    brand: "BrightRide",
    category: "Automotive Parts & Accessories",
    minimum_selling_quantity: 4,
    description: "Bright and energy-efficient car headlights.",
    price: 34.99,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1614440659304-c239a9a9a3d5?q=80",
    available_quantity:200,
  },
   {
    name: "A4 Notebooks (Pack of 10)",
    brand: "NoteX",
    category: "Office Supplies & Stationery",
    minimum_selling_quantity: 10,
    description: "Lined notebooks for school or office use.",
    price: 15.99,
    rating: 4.0,
    image: "https://images.unsplash.com/photo-1589829545856-cb8a9d78ea3b?q=80",
    available_quantity:200,
  },
  {
    name: "Ballpoint Pens (Box of 50)",
    brand: "WriteWell",
    category: "Office Supplies & Stationery",
    minimum_selling_quantity: 20,
    description: "Smooth writing ballpoint pens.",
    price: 9.99,
    rating: 4.3,
    image: "https://images.unsplash.com/photo-1596813679931-3d512fd6e9c5?q=80",
    available_quantity:200,
  },
];


async function run() {
  try {
    await client.connect();
    const db = client.db("bulkCartel");

    const categoryCollection = db.collection("categories");
    const productCollection = db.collection("products");

    // Clean collections
    await categoryCollection.deleteMany({});
    await productCollection.deleteMany({});

    // Insert categories
    const catResult = await categoryCollection.insertMany(categories);
    console.log(`${catResult.insertedCount} categories inserted.`);

    // Insert products
    const productResult = await productCollection.insertMany(products);
    console.log(`${productResult.insertedCount} products inserted.`);
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    // await client.close();
  }
}

run();
