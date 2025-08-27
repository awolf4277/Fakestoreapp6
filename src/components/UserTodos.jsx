// src/components/UserTodos.jsx
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const BASE = "https://jsonplaceholder.typicode.com";

export default function UserTodos() {
  const { userId } = useParams();
  const [todos, setTodos] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();

    (async () => {
      try {
        setLoading(true);
        setError("");

        const [userRes, todosRes] = await Promise.all([
          axios.get(`${BASE}/users/${userId}`, { signal: controller.signal }),
          axios.get(`${BASE}/users/${userId}/todos`, { signal: controller.signal }),
        ]);

        if (!userRes.data || !userRes.data.id) {
          setUser(null);
          setTodos([]);
          setError("User not found.");
          return;
        }

        setUser(userRes.data);
        setTodos(Array.isArray(todosRes.data) ? todosRes.data : []);
      } catch (e) {
        // Ignore abort errors; show everything else
        if (e.name !== "CanceledError") {
          setError(`Failed to fetch: ${e.message}`);
        }
      } finally {
        setLoading(false);
      }
    })();

    // Cancel in-flight requests if userId changes or component unmounts
    return () => controller.abort();
  }, [userId]);

  if (loading) return <p>Loading User Todos...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <h2>Todos for: {user?.name ?? `User #${userId}`}</h2>
      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>
            <p><b>Title:</b> {todo.title}</p>
            <p><b>Completed:</b> {todo.completed ? "✅" : "❌"}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
