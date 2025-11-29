// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./db.js";
import todoRoutes from "./routes/todoRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import { protect } from "./middleware/authMiddleware.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Root test
app.get("/", (req, res) => {
  res.send("Todo API is running ✅");
});

// DB test
app.get("/test-db", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 + 1 AS result");
    res.json({ db: "ok", result: rows[0].result });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ db: "error", message: err.message });
  }
});

// Auth routes
app.use("/api/auth", authRoutes);

// Todo routes (protected)
app.use("/api/todos", protect, todoRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
