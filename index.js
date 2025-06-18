require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const jwt = require('jsonwebtoken');
const admin = require("firebase-admin");

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.nfpioi1.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// firebase admin

const serviceAccount = require("./bulkcartel-client-firebase-admin.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

// jwt route

app.post('/jwt', async (req, res) => {
  const { idToken } = req.body;

  if (!idToken) {
    return res.status(400).json({ error: 'ID token required' });
  }

  try {
    // Verify Firebase ID token
    const decodedToken = await admin.auth().verifyIdToken(idToken);

    const token = jwt.sign(
      { 
        uid: decodedToken.uid,
        email: decodedToken.email,
        name: decodedToken.name || '',
        picture: decodedToken.picture || ''
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({ token });
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Invalid Firebase ID token' });
  }
});

// JWT verification middleware
function verifyJWT(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split(' ')[1]; //  "Bearer <token>"

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Forbidden: Invalid token' });
    }
    req.user = decoded; // attach decoded token payload to req.user
    next();
  });
}


let categoriesCollection;
let productsCollection;
let cartCollection;

async function run() {
  try {
    await client.connect();
    console.log("Connected to MongoDB");

    const db = client.db("bulkCartel");
    categoriesCollection = db.collection("categories");
    productsCollection = db.collection("products");
    cartCollection = db.collection("cart");

    await productsCollection.createIndex({ name: 1, brand: 1 }, { unique: true });

    // Routes

    // Get all categories
    app.get('/categories', async (req, res) => {
      try {
        const categories = await categoriesCollection.find().toArray();
        res.json(categories);
      } catch (error) {
        console.error("Error fetching categories:", error);
        res.status(500).json({ error: 'Internal Server Error' });
      }
    });

    // Get all products 
    app.get('/products', verifyJWT, async (req, res) => {
      try {
        const email = req.query.email;

        // If email query is present, will check if it matches JWT user email
        if (email && req.user.email !== email) {
          return res.status(403).json({ error: 'Forbidden access' });
        }

        const query = email ? { email } : {};
        const products = await productsCollection.find(query).toArray();
        res.json(products);
      } catch (error) {
        console.error("Error fetching products:", error);
        res.status(500).json({ error: 'Failed to fetch products' });
      }
    });

    // Get product by ID
    app.get('/products/:id', async (req, res) => {
      try {
        const id = req.params.id;
        if (!ObjectId.isValid(id)) {
          return res.status(400).json({ error: 'Invalid product ID' });
        }
        const product = await productsCollection.findOne({ _id: new ObjectId(id) });
        if (!product) {
          return res.status(404).json({ error: 'Product not found' });
        }
        res.json(product);
      } catch (error) {
        console.error("Error fetching product:", error);
        res.status(500).json({ error: 'Failed to fetch product' });
      }
    });

    // Get products by category name
    app.get('/products/category/:name', async (req, res) => {
      try {
        const categoryName = req.params.name;
        const products = await productsCollection.find({ category: categoryName }).toArray();
        res.json(products);
      } catch (error) {
        console.error("Error fetching products by category:", error);
        res.status(500).json({ error: 'Failed to fetch products' });
      }
    });

    // Add new product
    app.post('/products', verifyJWT, async (req, res) => {
      try {
        const product = req.body;

        
        if (product.email && product.email !== req.user.email) {
          return res.status(403).json({ success: false, message: 'Forbidden: email mismatch' });
        }

        const existing = await productsCollection.findOne({ name: product.name, brand: product.brand });
        if (existing) {
          return res.status(409).json({ success: false, message: 'Product already exists' });
        }

        const result = await productsCollection.insertOne(product);
        res.json({ success: true, message: 'Product added', insertedId: result.insertedId });
      } catch (error) {
        console.error("Error adding product:", error);
        res.status(500).json({ success: false, message: 'Server error' });
      }
    });

    // Update product
   app.patch('/products/update/:id', verifyJWT, async (req, res) => {
      try {
        const id = req.params.id;
        if (!ObjectId.isValid(id)) {
          return res.status(400).json({ success: false, message: 'Invalid product ID' });
        }
        const updatedProduct = req.body;

        const result = await productsCollection.updateOne({ _id: new ObjectId(id) }, { $set: updatedProduct });

        if (result.matchedCount === 0) {
          return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.json({ success: true, message: 'Product updated successfully' });
      } catch (error) {
        console.error("Error updating product:", error);
        res.status(500).json({ success: false, message: 'Server error' });
      }
    });

    // Decrement product quantity
    app.patch('/products/decrement/:id', verifyJWT, async (req, res) => {
      try {
        const id = req.params.id;
        const { quantity } = req.body;

        if (!ObjectId.isValid(id)) {
          return res.status(400).json({ success: false, message: 'Invalid product ID' });
        }

        const product = await productsCollection.findOne({ _id: new ObjectId(id) });
        if (!product) {
          return res.status(404).json({ success: false, message: 'Product not found' });
        }

        if (quantity < product.minimum_selling_quantity) {
          return res.status(400).json({ success: false, message: `Minimum order quantity is ${product.minimum_selling_quantity}` });
        }

        if (product.available_quantity < quantity) {
          return res.status(400).json({ success: false, message: 'Insufficient stock available' });
        }

        await productsCollection.updateOne({ _id: new ObjectId(id) }, { $inc: { available_quantity: -quantity } });
        res.json({ success: true, message: 'Quantity updated' });
      } catch (error) {
        console.error("Error updating product quantity:", error);
        res.status(500).json({ success: false, message: 'Server error' });
      }
    });


    // Get cart items for user
    app.get('/cart/:userEmail', verifyJWT, async (req, res) => {
      try {
        const userEmail = req.params.userEmail;

        if (req.user.email !== userEmail) {
          return res.status(403).json({ success: false, message: "Forbidden access" });
        }

        const items = await cartCollection.find({ userEmail }).toArray();
        console.log("Cart items for", userEmail, ":", items);
        res.json(items);
      } catch (error) {
        console.error(error);
        res.status(500).json({ success: false });
      }
    });

    // Add to cart
     app.post('/cart', verifyJWT, async (req, res) => {
      try {
        if (req.body.userEmail !== req.user.email) {
          return res.status(403).json({ success: false, message: 'Forbidden: email mismatch' });
        }
        const record = { ...req.body, purchasedAt: new Date() };
        await cartCollection.insertOne(record);
        res.json({ success: true });
      } catch (error) {
        console.error(error);
        res.status(500).json({ success: false });
      }
    });

    // Delete from cart
    app.delete('/cart/:id', verifyJWT, async (req, res) => {
      const id = req.params.id;

      if (!ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: "Invalid ObjectId" });
      }

      try {
        const cartItem = await cartCollection.findOne({ _id: new ObjectId(id) });
        if (!cartItem) {
          return res.status(404).json({ success: false, message: "Cart item not found" });
        }

        if (cartItem.userEmail !== req.user.email) {
          return res.status(403).json({ success: false, message: "Forbidden: can't delete other's cart item" });
        }

        await productsCollection.updateOne(
          { _id: new ObjectId(cartItem.productId) },
          { $inc: { available_quantity: cartItem.quantity } }
        );

        await cartCollection.deleteOne({ _id: new ObjectId(id) });
        res.json({ success: true });
      } catch (error) {
        console.error("Delete error:", error);
        res.status(500).json({ success: false, message: "Server error" });
      }
    });


    // Base route
    app.get('/', (req, res) => {
      res.send('Bulk cartel API is running.');
    });

    // Start the server after DB connection is ready
    app.listen(port, () => {
      console.log(`Bulk cartel server is running on port ${port}`);
    });

  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);
  }
}

run().catch(console.dir);
