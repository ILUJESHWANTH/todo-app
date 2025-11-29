// controllers/todoController.js
import pool from "../db.js";

// Get all todos for logged-in user
export const getTodos = async (req, res) => {
  try {
    const userId = req.user.id;

    const [rows] = await pool.query(
      "SELECT * FROM todos WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );
    res.json(rows);
  } catch (err) {
    console.error("Fetch error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Create a new todo for logged-in user
export const createTodo = async (req, res) => {
  const { title, due_date, priority } = req.body;
  const userId = req.user.id;

  if (!title || title.trim() === "") {
    return res.status(400).json({ message: "Title is required" });
  }

    try {
    const validPriorities = ["low", "medium", "high"];
    const finalPriority = validPriorities.includes(priority)
      ? priority
      : "medium";

    const [result] = await pool.query(
      "INSERT INTO todos (title, user_id, due_date, priority) VALUES (?, ?, ?, ?)",
      [title.trim(), userId, due_date || null, finalPriority]
    );

    const [rows] = await pool.query("SELECT * FROM todos WHERE id = ?", [
      result.insertId,
    ]);

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("Insert error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateTodo = async (req, res) => {
  const { id } = req.params;
  const { title, is_completed, due_date, priority } = req.body;
  const userId = req.user.id;

  try {
    const [existing] = await pool.query(
      "SELECT * FROM todos WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: "Todo not found" });
    }

          const current = existing[0];

    const updatedTitle = title ?? current.title;
    const updatedStatus =
      is_completed ?? current.is_completed;
    const updatedDueDate =
      due_date !== undefined ? due_date : current.due_date;

    const validPriorities = ["low", "medium", "high"];
    let updatedPriority = current.priority;
    if (priority !== undefined && validPriorities.includes(priority)) {
      updatedPriority = priority;
    }

    await pool.query(
      "UPDATE todos SET title = ?, is_completed = ?, due_date = ?, priority = ? WHERE id = ?",
      [updatedTitle, updatedStatus, updatedDueDate, updatedPriority, id]
    );

    const [updated] = await pool.query("SELECT * FROM todos WHERE id = ?", [
      id,
    ]);

    res.json(updated[0]);

  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteTodo = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    await pool.query("DELETE FROM todos WHERE id = ? AND user_id = ?", [
      id,
      userId,
    ]);
    res.json({ message: "Todo deleted" });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
