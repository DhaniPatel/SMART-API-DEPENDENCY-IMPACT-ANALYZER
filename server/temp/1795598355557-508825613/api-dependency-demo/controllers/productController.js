import { productService } from "../services/productService.js";
export async function getProducts(req,res){ res.json(await productService.getAll()); }
export async function getProductById(req,res){ res.json(await productService.getById(req.params.id)); }