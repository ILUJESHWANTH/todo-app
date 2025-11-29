// src/App.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";

const API_BASE_URL = "http://localhost:5001/api/todos";

function App() {
  const [todos, setTodos] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [newDueDate, setNewDueDate] = useState("");
  const [newPriority, setNewPriority] = useState("medium");

  // auth
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });

  // For editing
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");

  // For filtering
  const [filter, setFilter] = useState("all"); // 'all' | 'active' | 'completed'

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  useEffect(() => {
    if (user) {
      fetchTodos();
    }
  }, [user]);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_BASE_URL, {
        headers: getAuthHeaders(),
      });
      setTodos(res.data);
    } catch (err) {
      console.error("Error fetching todos:", err);
      alert("Failed to load todos");
    } finally {
      setLoading(false);
    }
  };

  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const res = await axios.post(
        API_BASE_URL,
        {
          title: newTitle,
          due_date: newDueDate || null,
          priority: newPriority,
        },
        {
          headers: getAuthHeaders(),
        }
      );

      setTodos((prev) => [res.data, ...prev]);
      setNewTitle("");
      setNewDueDate("");
      setNewPriority("medium");
    } catch (err) {
      console.error("Error adding todo:", err);
      alert("Failed to add todo");
    }
  };

  const toggleComplete = async (todo) => {
    try {
      const res = await axios.put(
        `${API_BASE_URL}/${todo.id}`,
        {
          is_completed: todo.is_completed ? 0 : 1,
        },
        {
          headers: getAuthHeaders(),
        }
      );

      setTodos((prev) =>
        prev.map((t) => (t.id === todo.id ? res.data : t))
      );
    } catch (err) {
      console.error("Error updating todo:", err);
      alert("Failed to update todo");
    }
  };

  const deleteTodo = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/${id}`, {
        headers: getAuthHeaders(),
      });
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error("Error deleting todo:", err);
      alert("Failed to delete todo");
    }
  };

  // Start editing a todo
  const startEditing = (todo) => {
    setEditingId(todo.id);
    setEditingTitle(todo.title);
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingId(null);
    setEditingTitle("");
  };

  // Save edited todo (only title for now)
  const saveEditing = async (todo) => {
    const trimmed = editingTitle.trim();
    if (!trimmed) {
      alert("Title cannot be empty");
      return;
    }

    try {
      const res = await axios.put(
        `${API_BASE_URL}/${todo.id}`,
        {
          title: trimmed,
        },
        {
          headers: getAuthHeaders(),
        }
      );

      setTodos((prev) =>
        prev.map((t) => (t.id === todo.id ? res.data : t))
      );
      setEditingId(null);
      setEditingTitle("");
    } catch (err) {
      console.error("Error saving todo:", err);
      alert("Failed to save todo");
    }
  };

  // ----- FILTERING LOGIC -----

  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return todo.is_completed === 0;
    if (filter === "completed") return todo.is_completed === 1;
    return true; // 'all'
  });

  const remainingCount = todos.filter((t) => t.is_completed === 0).length;

  const filterButtonStyle = (key) => ({
    padding: "4px 8px",
    borderRadius: "12px",
    border: "1px solid #ccc",
    cursor: "pointer",
    fontSize: "0.85rem",
    backgroundColor: filter === key ? "#333" : "#fff",
    color: filter === key ? "#fff" : "#000",
  });

  // ----- AUTH VIEW -----

  if (!user) {
    return (
      <div
        style={{
          maxWidth: "800px",
          margin: "40px auto",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "24px",
          fontFamily:
            "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        }}
      >
        <Login
          onLogin={(u) => {
            setUser(u);
          }}
        />
        <Register
          onRegister={(u) => {
            setUser(u);
          }}
        />
      </div>
    );
  }

  // ----- MAIN TODO UI -----

  return (
    <div
      style={{
        maxWidth: "500px",
        margin: "40px auto",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "16px",
        }}
      >
        <h1>Todo List</h1>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "0.9rem" }}>
            Signed in as <strong>{user.email}</strong>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              setUser(null);
              setTodos([]);
            }}
            style={{
              marginTop: "4px",
              padding: "4px 8px",
              borderRadius: "4px",
              border: "none",
              cursor: "pointer",
              fontSize: "0.8rem",
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Top card */}
      <div
        style={{
          padding: "16px",
          borderRadius: "8px",
          border: "1px solid #eee",
          boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
          marginBottom: "20px",
          background: "#fafafa",
        }}
      >
        <form
          onSubmit={handleAddTodo}
          style={{
            marginBottom: "12px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <div style={{ display: "flex" }}>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Add a new task..."
              style={{
                padding: "8px",
                flex: 1,
                marginRight: "8px",
                borderRadius: "4px",
                border: "1px solid #ccc",
              }}
            />
            <button
              type="submit"
              style={{
                padding: "8px 16px",
                borderRadius: "4px",
                border: "none",
                cursor: "pointer",
              }}
            >
              Add
            </button>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: "0.8rem", display: "block" }}>
                Due date
              </label>
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                style={{
                  width: "100%",
                  padding: "6px",
                  borderRadius: "4px",
                  border: "1px solid #ccc",
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: "0.8rem", display: "block" }}>
                Priority
              </label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                style={{
                  padding: "6px",
                  borderRadius: "4px",
                  border: "1px solid #ccc",
                }}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
        </form>

        {/* Filters + count */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "0.9rem",
          }}
        >
          <span>{remainingCount} task(s) remaining</span>
          <div style={{ display: "flex", gap: "6px" }}>
            <button
              type="button"
              style={filterButtonStyle("all")}
              onClick={() => setFilter("all")}
            >
              All
            </button>
            <button
              type="button"
              style={filterButtonStyle("active")}
              onClick={() => setFilter("active")}
            >
              Active
            </button>
            <button
              type="button"
              style={filterButtonStyle("completed")}
              onClick={() => setFilter("completed")}
            >
              Completed
            </button>
          </div>
        </div>
      </div>

      {loading && <p>Loading...</p>}

      {!loading && filteredTodos.length === 0 && (
        <p style={{ textAlign: "center" }}>No todos in this view.</p>
      )}

      <ul style={{ listStyle: "none", padding: 0 }}>
        {filteredTodos.map((todo) => {
          const isEditing = editingId === todo.id;

          return (
            <li
              key={todo.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "8px",
                padding: "8px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                gap: "8px",
              }}
            >
              {/* Left section: text or input */}
              <div style={{ flex: 1 }}>
                {isEditing ? (
                  <input
                    type="text"
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "4px 6px",
                      borderRadius: "4px",
                      border: "1px solid #ccc",
                    }}
                  />
                ) : (
                  <>
                    <span
                      onClick={() => toggleComplete(todo)}
                      style={{
                        textDecoration: todo.is_completed
                          ? "line-through"
                          : "none",
                        cursor: "pointer",
                        display: "block",
                        fontWeight: 500,
                      }}
                    >
                      {todo.title}
                    </span>

                    <small
                      style={{
                        fontSize: "0.75rem",
                        color: "#555",
                      }}
                    >
                      {todo.due_date ? `📅 Due: ${todo.due_date} ` : ""}
                      • 🔥 Priority: {todo.priority || "medium"}
                    </small>
                  </>
                )}
              </div>

              {/* Buttons */}
              <div style={{ display: "flex", gap: "4px" }}>
                {isEditing ? (
                  <>
                    <button
                      onClick={() => saveEditing(todo)}
                      style={{
                        borderRadius: "4px",
                        border: "none",
                        padding: "4px 8px",
                        cursor: "pointer",
                      }}
                    >
                      Save
                    </button>
                    <button
                      onClick={cancelEditing}
                      style={{
                        borderRadius: "4px",
                        border: "none",
                        padding: "4px 8px",
                        cursor: "pointer",
                      }}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => startEditing(todo)}
                    style={{
                      borderRadius: "4px",
                      border: "none",
                      padding: "4px 8px",
                      cursor: "pointer",
                    }}
                  >
                    Edit
                  </button>
                )}

                <button
                  onClick={() => deleteTodo(todo.id)}
                  style={{
                    borderRadius: "4px",
                    border: "none",
                    padding: "4px 8px",
                    cursor: "pointer",
                  }}
                >
                  Delete
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default App;
