import express from "express";
import userRoutes from "./routes/user.routes.js";
import productRoutes from "./routes/product.routes.js";
const app = express();
app.use(express.json());
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.listen(3000, () => console.log("API running on port 3000"));