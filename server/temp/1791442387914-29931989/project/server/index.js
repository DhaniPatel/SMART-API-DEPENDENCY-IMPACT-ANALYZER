import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { MongoClient } from 'mongodb';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// MongoDB connection
let db;
const client = new MongoClient('mongodb+srv://23dit046_db_user:qj67BYUz6U1eHFlg@cluster0.zva6mnk.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0');

async function connectDB() {
  try {
    await client.connect();
    db = client.db('daily_requirements');
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('MongoDB connection error:', error);
  }
}

// Mock data for different categories
const mockData = {
  accommodation: [
    { id: 1, name: "OYO Life - Tech Park", type: "PG", price: 6500, rating: 4.2, distance: 2.5, amenities: ["WiFi", "Meals", "AC"], contact: "+91-9876543210" },
    { id: 2, name: "NestAway - Koramangala", type: "Apartment", price: 8000, rating: 4.5, distance: 3.2, amenities: ["Furnished", "WiFi", "Security"], contact: "+91-9876543211" },
    { id: 3, name: "Zolo Stays - BTM Layout", type: "Co-living", price: 7200, rating: 4.1, distance: 4.1, amenities: ["Housekeeping", "WiFi", "Community"], contact: "+91-9876543212" }
  ],
  food: [
    { id: 1, name: "Ruchi Tiffin Service", type: "Tiffin", price: 120, rating: 4.3, distance: 1.2, cuisine: "South Indian", contact: "+91-9876543220" },
    { id: 2, name: "Swiggy Daily", type: "Subscription", price: 150, rating: 4.0, distance: 0.5, cuisine: "Multi-cuisine", contact: "swiggy.com" },
    { id: 3, name: "Local Mess - Jayanagar", type: "Mess", price: 100, rating: 4.4, distance: 2.8, cuisine: "North Indian", contact: "+91-9876543221" }
  ],
  transport: [
    { id: 1, name: "Bounce Bike Rental", type: "Bike", price: 15, rating: 4.1, distance: 0.3, features: ["Hourly", "GPS"], contact: "bounce.bike" },
    { id: 2, name: "Metro Card", type: "Public Transport", price: 25, rating: 4.5, distance: 0.8, features: ["Daily Pass", "Clean"], contact: "bmrcl.com" },
    { id: 3, name: "Rapido Bike Taxi", type: "Taxi", price: 35, rating: 4.2, distance: 0.1, features: ["On-demand", "Quick"], contact: "rapido.bike" }
  ],
  coworking: [
    { id: 1, name: "WeWork - Brigade Road", type: "Premium", price: 500, rating: 4.6, distance: 1.5, amenities: ["WiFi", "Coffee", "Meeting Rooms"], contact: "wework.com" },
    { id: 2, name: "91springboard - Koramangala", type: "Community", price: 350, rating: 4.3, distance: 2.1, amenities: ["Events", "WiFi", "Printing"], contact: "91springboard.com" },
    { id: 3, name: "Awfis - Whitefield", type: "Flexible", price: 280, rating: 4.0, distance: 5.2, amenities: ["Day Pass", "WiFi", "Cafe"], contact: "awfis.com" }
  ],
  utilities: [
    { id: 1, name: "UrbanClap Laundry", type: "Laundry", price: 80, rating: 4.2, distance: 1.0, services: ["Wash & Fold", "Pickup"], contact: "urbancompany.com" },
    { id: 2, name: "BigBasket Grocery", type: "Groceries", price: 200, rating: 4.4, distance: 0.5, services: ["Fresh Produce", "Delivery"], contact: "bigbasket.com" },
    { id: 3, name: "Jio Mobile Recharge", type: "Mobile", price: 399, rating: 4.1, distance: 0.0, services: ["28 Days", "2GB/day"], contact: "jio.com" }
  ]
};

// API Routes
app.get('/api/search', async (req, res) => {
  try {
    const { city, categories, budget } = req.query;
    
    let results = {};
    const requestedCategories = categories ? categories.split(',') : Object.keys(mockData);
    
    requestedCategories.forEach(category => {
      if (mockData[category]) {
        results[category] = mockData[category].filter(item => 
          !budget || item.price <= parseInt(budget)
        );
      }
    });

    res.json({
      success: true,
      city,
      results,
      totalOptions: Object.values(results).flat().length
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/cities', (req, res) => {
  const cities = [
    'Bangalore', 'Delhi', 'Mumbai', 'Chennai', 'Hyderabad', 
    'Pune', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Surat'
  ];
  res.json({ cities });
});

app.post('/api/save-preferences', async (req, res) => {
  try {
    const preferences = req.body;
    // In a real app, save to MongoDB
    res.json({ success: true, message: 'Preferences saved successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});