const express = require('express');
const cors =require('cors');
const { MongoClient, ServerApiVersion } = require('mongodb');
require('dotenv').config();
const app =express();
const port =process.env.PORT || 3000;

app.use(cors());
app.use(express.json());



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

    //GET products by category name
    app.get('/products/category/:name', async (req, res) => {
      try {
        const categoryName = req.params.name;
        const products = await productsCollection
          .find({ category: categoryName })
          .toArray();

        res.send(products);
      } catch (err) {
        console.error("Error fetching products by category:", err);
        res.status(500).send({ error: 'Failed to fetch products' });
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
