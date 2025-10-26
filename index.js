import express from "express";
import "dotenv/config";
import cookieParser from "cookie-parser";
import cors from "cors";
import { PrismaClient } from "@prisma/client";

const app = express();
const PORT = process.env.PORT || 8000;

const prisma = new PrismaClient();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("./public"));
app.use(cookieParser());
app.use(cors());

// ✅ Welcome route
app.get("/", (req, res) => {
  res.json({ status: "Success", message: "Welcome to the Express Server!" });
});

// ✅ Get all Todos
app.get("/todo", async (req, res) => {
  const todos = await prisma.todo.findMany({ orderBy: { id: "asc" } });
  res.json(todos);
});

// ✅ Get single Todo by ID
app.get("/todo/:id", async (req, res) => {
  const { id } = req.params;
  const todo = await prisma.todo.findUnique({ where: { id: parseInt(id) } });
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  res.json(todo);
});

// ✅ Create new Todo
app.post("/todo", async (req, res) => {
  const { title, description, isCompleted = false } = req.body;
  const todo = await prisma.todo.create({
    data: { title, description, isCompleted },
  });
  res.json(todo);
});

// ✅ Update Todo by ID
app.put("/todo/:id", async (req, res) => {
  const { id } = req.params;
  const { title, description, isCompleted } = req.body;

  try {
    const updatedTodo = await prisma.todo.update({
      where: { id: parseInt(id) },
      data: { title, description, isCompleted },
    });
    res.json(updatedTodo);
  } catch (err) {
    res.status(404).json({ error: "Todo not found or update failed" });
  }
});

// ✅ Delete Todo by ID
app.delete("/todo/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await prisma.todo.delete({ where: { id: parseInt(id) } });
    res.json({ status: "Success", message: `Todo with id ${id} deleted` });
  } catch (err) {
    res.status(404).json({ error: "Todo not found or delete failed" });
  }
});

// ✅ Start server
app.listen(PORT, () => {
  console.log(`The Server Is Listening On PORT - ${PORT}`);
});
