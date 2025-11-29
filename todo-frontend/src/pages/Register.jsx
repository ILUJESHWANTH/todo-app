import { useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5001/api/auth/register";

export default function Register({ onRegister }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(API_URL, {
        name,
        email,
        password,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      onRegister(res.data.user);
      setError("");
    } catch (err) {
      setError("Email already registered");
    }
  };

  return (
    <div
      style={{
        backgroundColor: "rgba(15,23,42,0.9)",
        borderRadius: "16px",
        border: "1px solid rgba(148,163,184,0.4)",
        padding: "24px",
        boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
        backdropFilter: "blur(8px)",
      }}
    >
      <h2 style={{ marginBottom: "16px", fontSize: "1.4rem" }}>Register</h2>

      {error && (
        <p style={{ color: "#f97373", marginBottom: "8px", fontSize: "0.9rem" }}>
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "10px" }}>
          <input
            type="text"
            placeholder="Name (optional)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: "10px",
              border: "1px solid #4b5563",
              backgroundColor: "rgba(15,23,42,0.8)",
              color: "#e5e7eb",
              fontSize: "0.95rem",
            }}
          />
        </div>

        <div style={{ marginBottom: "10px" }}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: "10px",
              border: "1px solid #4b5563",
              backgroundColor: "rgba(15,23,42,0.8)",
              color: "#e5e7eb",
              fontSize: "0.95rem",
            }}
          />
        </div>

        <div style={{ marginBottom: "16px" }}>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: "10px",
              border: "1px solid #4b5563",
              backgroundColor: "rgba(15,23,42,0.8)",
              color: "#e5e7eb",
              fontSize: "0.95rem",
            }}
          />
        </div>

        <button
          type="submit"
          style={{
            width: "100%",
            padding: "10px 0",
            borderRadius: "999px",
            border: "none",
            cursor: "pointer",
            fontWeight: 600,
            fontSize: "0.95rem",
            background:
              "linear-gradient(135deg, #22c55e, #a3e635, #eab308)",
            color: "#0f172a",
          }}
        >
          Register
        </button>
      </form>
    </div>
  );
}
