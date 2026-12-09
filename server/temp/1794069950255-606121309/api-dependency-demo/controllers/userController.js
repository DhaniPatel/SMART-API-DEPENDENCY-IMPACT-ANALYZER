import { userService } from "../services/userService.js";
export async function getUsers(req,res){ res.json(await userService.getAll()); }
export async function getUserById(req,res){ res.json(await userService.getById(req.params.id)); }
export async function createUser(req,res){ res.status(201).json(await userService.create(req.body)); }