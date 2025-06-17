const express = require('express');
const cors =require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();
const app =express();
const port =process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// myproduct

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.nfpioi1.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

let categoriesCollection;
let productsCollection;
let cartCollection;



async function run() {
  try {
    await client.connect();
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");

    //bulkCartel database
    const db = client.db("bulkCartel");
     categoriesCollection = db.collection("categories");
     productsCollection = db.collection("products");
     await productsCollection.createIndex({ name: 1, brand: 1 }, { unique: true });
     cartCollection = db.collection("cart");

     // GET all categories
    app.get('/categories', async (req, res) => {
      try {
        const categories = await categoriesCollection.find().toArray();
        res.send(categories);
      } catch (err) {
        console.error("Error fetching categories:", err);
        res.status(500).send({ error: 'Internal Server Error' });
      }
    });


    // GET all products or user-specific products by email
    app.get('/products', async (req, res) => {
      try {
        const email = req.query.email;
        const query = email ? { email } : {};
        const products = await productsCollection.find(query).toArray();
        res.send(products);
      } catch (err) {
        console.error("Error fetching products:", err);
        res.status(500).send({ error: 'Failed to fetch products' });
      }
    });

    // get product by ID
     app.get('/products/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const product = await productsCollection.findOne({ _id: new ObjectId(id) });
        if (!product) {
          return res.status(404).send({ error: 'Product not found' });
        }
        res.send(product);
      } catch (err) {
        console.error("Error fetching product by ID:", err);
        res.status(500).send({ error: 'Failed to fetch product' });
      }
    });


     //  Get products by category name
    app.get('/products/category/:name', async (req, res) => {
      try {
        const categoryName = req.params.name;
        const products = await productsCollection.find({ category: categoryName }).toArray();
        res.send(products);
      } catch (err) {
        console.error("Error fetching products by category:", err);
        res.status(500).send({ error: 'Failed to fetch products' });
      }
    });

    // POST add new product
    app.post('/products', async (req, res) => {
      try {
        const product = req.body;

        const existing = await productsCollection.findOne({
          name: product.name,
          brand: product.brand
        });

        if (existing) {
          return res.status(409).send({
            success: false,
            message: 'Product already exists'
          });
        }
        const result = await productsCollection.insertOne(product);
        res.send({
          success: true,
          message: 'Product added',
          insertedId: result.insertedId
        });
      } catch (err) {
        console.error('Error adding product:', err);
        res.status(500).send({
          success: false,
          message: 'Server error'
        });
      }
    });

     //  PATCH update product
    app.patch('/products/update/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const updatedProduct = req.body;

        const result = await productsCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: updatedProduct }
        );

        if (result.modifiedCount === 0) {
          return res.status(404).send({ success: false, message: 'Product not found or no changes' });
        }

        res.send({ success: true, message: 'Product updated successfully', result });
      } catch (err) {
        console.error("Error updating product:", err);
        res.status(500).send({ success: false, message: 'Server error' });
      }
    });




    // decrement product quantity by patch
     app.patch('/products/decrement/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const { quantity } = req.body;

        const product = await productsCollection.findOne({ _id: new ObjectId(id) });

        if (!product) {
          return res.status(404).send({ success: false, message: 'Product not found' });
        }

        if (quantity < product.minimum_selling_quantity) {
          return res.status(400).send({
            success: false,
            message: `Minimum order quantity is ${product.minimum_selling_quantity}`
          });
        }

        if (product.available_quantity < quantity) {
          return res.status(400).send({
            success: false,
            message: 'Insufficient stock available'
          });
        }

        const result = await productsCollection.updateOne(
          { _id: new ObjectId(id) },
          { $inc: { available_quantity: -quantity } }
        );

        res.send({ success: true, message: 'Quantity updated', result });
      } catch (err) {
        console.error("Error updating product quantity:", err);
        res.status(500).send({ success: false, message: 'Server error' });
      }
    });


// Get cart items
app.get('/cart/:userEmail', async (req, res) => {
  try {
    const items = await cartCollection.find({ userEmail: req.params.userEmail }).toArray();
    res.send(items);
  } catch (err) {
    console.error(err);
    res.status(500).send({ success: false });
  }
});

// Add to cart
app.post('/cart', async (req, res) => {
  try {
    const record = { ...req.body, purchasedAt: new Date() };
    await cartCollection.insertOne(record);
    res.send({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).send({ success: false });
  }
});


app.delete('/cart/:id', async (req, res) => {
  const id = req.params.id;

  if (!ObjectId.isValid(id)) {
    return res.status(400).send({ success: false, message: "Invalid ObjectId" });
  }

  try {
    const cartItem = await cartCollection.findOne({ _id: new ObjectId(id) });

    if (!cartItem) {
      return res.status(404).send({ success: false, message: "Cart item not found" });
    }

    await productsCollection.updateOne(
      { _id: new ObjectId(cartItem.productId) },
      { $inc: { available_quantity: cartItem.quantity } }
    );

    await cartCollection.deleteOne({ _id: new ObjectId(id) });

    res.send({ success: true });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).send({ success: false, message: "Server error" });
  }
});


  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);
  }
}
run().catch(console.dir);


app.get('/', (req,res)=>{
    res.send('Bulk cartel API is running.')
});

app.listen(port, ()=>{
    console.log(`Bulk cartel server is running on port ${port}`)
})
