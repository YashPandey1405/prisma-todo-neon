# **Prisma Command & CRUD Guide**

This document provides a step-by-step guide to setting up Prisma with a Node.js project and performing basic CRUD operations.

---

## **1. Initialize Prisma in Your Project**

```bash
npx prisma init
```

- This command creates the following:

  - `prisma/` folder with `schema.prisma`
  - `.env` file for environment variables

---

## **2. Configure Database URL**

Open `prisma/schema.prisma` and ensure your database URL is defined:

```prisma
url = env("DATABASE_URL")
```

- If missing, add it exactly like above.
- Update `.env` with your database credentials:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/mydb"
```

---

## **3. Define Your Database Schema**

Edit `prisma/schema.prisma` to define your models. Example for a Todo app:

```prisma
model Todo {
  id          Int      @id @default(autoincrement())
  title       String
  description String?
  isCompleted Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

---

## **4. Import `.env` in Prisma Config (if using TypeScript)**

- In `prisma.config.ts`, import dotenv to use environment variables:

```ts
import { config } from "dotenv";
config();
```

> ✅ Very Important: This ensures `DATABASE_URL` is loaded when running Prisma commands in TS files.

---

## **5. Run Database Migrations**

```bash
npx prisma migrate dev --name init
```

- `--name init` is the migration name.
- This generates migration files and updates your database schema.

Optional commands:

```bash
npx prisma migrate status        # Check migration status
npx prisma migrate reset         # Reset DB and reapply migrations
```

---

## **6. Prisma CRUD Operations**

Example routes using Express:

### **Get all Todos**

```js
app.get("/todo", async (req, res) => {
  const todos = await prisma.todo.findMany({ orderBy: { id: "asc" } });
  res.json(todos);
});
```

### **Get a single Todo by ID**

```js
app.get("/todo/:id", async (req, res) => {
  const { id } = req.params;
  const todo = await prisma.todo.findUnique({ where: { id: parseInt(id) } });
  res.json(todo);
});
```

### **Create a new Todo**

```js
app.post("/todo", async (req, res) => {
  const { title, description, isCompleted = false } = req.body;
  const todo = await prisma.todo.create({
    data: { title, description, isCompleted },
  });
  res.json(todo);
});
```

### **Update Todo by ID**

```js
app.put("/todo/:id", async (req, res) => {
  const { id } = req.params;
  const { title, description, isCompleted } = req.body;

  const updatedTodo = await prisma.todo.update({
    where: { id: parseInt(id) },
    data: { title, description, isCompleted },
  });

  res.json(updatedTodo);
});
```

### **Delete Todo by ID**

```js
app.delete("/todo/:id", async (req, res) => {
  const { id } = req.params;

  await prisma.todo.delete({ where: { id: parseInt(id) } });
  res.json({ status: "Success", message: `Todo with id ${id} deleted` });
});
```

---

## **7. View Data in Prisma Studio**

```bash
npx prisma studio
```

- Opens a GUI to inspect and manipulate your database.

---

## **8. Additional Useful Prisma Commands**

```bash
npx prisma generate             # Generate Prisma client (auto after migrations)
npx prisma db pull              # Introspect existing DB schema
npx prisma db push              # Push schema changes without migrations
npx prisma migrate deploy       # Deploy migrations in production
npx prisma -v                   # Check Prisma version
```

---

## **Tips & Best Practices**

- Always commit your `prisma/migrations` folder to version control.
- Use `.env` for credentials, never hardcode database URLs.
- Use `try-catch` in your routes for proper error handling.
- Keep your Prisma client instance global in larger apps to prevent connection issues.
