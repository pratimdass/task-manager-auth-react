
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
  useNavigate,
  useParams,
} from "react-router-dom";
import "./App.css";

const TASK_KEY = "taskmanager_tasks";
const USER_KEY = "taskmanager_remembered_user";

function readToken() {
  return localStorage.getItem("demo_jwt") ||
    sessionStorage.getItem("demo_jwt");
}

function createDemoToken(username) {
  const header = btoa(JSON.stringify({ alg: "none", typ: "JWT" }));
  const payload = btoa(JSON.stringify({
    username,
    issuedAt: new Date().toISOString(),
  }));
  return `${header}.${payload}.demo-signature`;
}

function getSavedTasks() {
  try {
    return JSON.parse(localStorage.getItem(TASK_KEY)) || [];
  } catch {
    return [];
  }
}

function ProtectedRoute({ token, children }) {
  return token ? children : <Navigate to="/login" replace />;
}

function Login({ onLogin }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState(
    localStorage.getItem(USER_KEY) || ""
  );
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(
    Boolean(localStorage.getItem(USER_KEY))
  );
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const strength = (() => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  })();

  const strengthLabel = ["", "Very weak", "Weak", "Fair", "Good", "Strong"];

  function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!username.trim()) {
      setError("Username is required.");
      return;
    }

    if (!password) {
      setError("Password is required.");
      return;
    }

    const token = createDemoToken(username.trim());

    if (remember) {
      localStorage.setItem("demo_jwt", token);
      localStorage.setItem(USER_KEY, username.trim());
      sessionStorage.removeItem("demo_jwt");
    } else {
      sessionStorage.setItem("demo_jwt", token);
      localStorage.removeItem("demo_jwt");
      localStorage.removeItem(USER_KEY);
    }

    onLogin(token, username.trim());
    navigate("/dashboard");
  }

  return (
    <main className="login-page">
      <div className="login-decoration decoration-one" />
      <div className="login-decoration decoration-two" />

      <section className="login-card">
        <div className="brand-mark">TM</div>
        <p className="eyebrow">TASK MANAGER · ASSIGNMENT 07</p>
        <h1>Welcome <span>back.</span></h1>
        <p className="muted login-description">
          Sign in to manage your tasks and stay focused.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />

          <div className="label-row">
            <label htmlFor="password">Password</label>
            <span className="required-note">Required</span>
          </div>

          <div className="password-wrap">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            <button
              className="show-password"
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {password && (
            <div className="strength-area">
              <div className="strength-bars">
                {[1, 2, 3, 4, 5].map((bar) => (
                  <span
                    key={bar}
                    className={bar <= strength ? "filled" : ""}
                  />
                ))}
              </div>
              <div className="strength-caption">
                Password strength:
                <strong>{strengthLabel[strength]}</strong>
              </div>
            </div>
          )}

          <label className="remember-row">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <span>Remember me</span>
          </label>

          {error && <p className="error-message">{error}</p>}

          <button className="primary-button login-button" type="submit">
            Sign in <span>→</span>
          </button>
        </form>

        <p className="login-footnote">
          Demo authentication · Any non-empty username and password
        </p>
      </section>
    </main>
  );
}

function Sidebar({ username, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-mark small-mark">TM</div>
        <div>
          <strong>Task Manager</strong>
          <span>WORKSPACE</span>
        </div>
      </div>

      <p className="nav-heading">MENU</p>
      <nav className="side-nav">
        <NavLink to="/dashboard">◈ <span>Dashboard</span></NavLink>
        <NavLink to="/tasks">▤ <span>All Tasks</span></NavLink>
        <NavLink to="/add-task">＋ <span>Add New Task</span></NavLink>
        <NavLink to="/completed">✓ <span>Completed</span></NavLink>
      </nav>

      <div className="sidebar-bottom">
        <div className="profile">
          <div className="avatar">
            {username?.charAt(0).toUpperCase() || "U"}
          </div>
          <div className="profile-info">
            <strong>{username}</strong>
            <span>Signed in</span>
          </div>
        </div>
        <button className="logout-button" onClick={onLogout}>
          ↪ <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

function Layout({ username, onLogout, children }) {
  return (
    <div className="app-shell">
      <Sidebar username={username} onLogout={onLogout} />
      <main className="main-content">
        <header className="topbar">
          <span>MY WORKSPACE</span>
          <span className="secure-label">● SESSION ACTIVE</span>
        </header>
        {children}
      </main>
    </div>
  );
}

function Dashboard({ tasks }) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;

  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Your Dashboard</h1>
          <p className="muted">A clear view of everything on your list.</p>
        </div>
        <NavLink className="primary-button" to="/add-task">
          + Create task
        </NavLink>
      </div>

      <div className="stats-grid">
        <StatCard title="Total tasks" value={total} symbol="▤" />
        <StatCard title="Pending" value={pending} symbol="◷" />
        <StatCard title="Completed" value={completed} symbol="✓" />
      </div>

      <div className="panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">YOUR WORK</p>
            <h2>Recent tasks</h2>
          </div>
          <NavLink to="/tasks" className="text-link">View all →</NavLink>
        </div>
        {tasks.length === 0 ? (
          <EmptyState text="No tasks yet. Create your first task." />
        ) : (
          tasks.slice(0, 5).map((task) => (
            <TaskRow key={task.id} task={task} />
          ))
        )}
      </div>
    </section>
  );
}

function StatCard({ title, value, symbol }) {
  return (
    <div className="stat-card">
      <div className="stat-symbol">{symbol}</div>
      <p>{title}</p>
      <h2>{value}</h2>
    </div>
  );
}

function EmptyState({ text }) {
  return <div className="empty-state">{text}</div>;
}

function TaskRow({ task, onToggle, onDelete }) {
  return (
    <div className="task-row">
      <button
        className={`task-check ${task.completed ? "checked" : ""}`}
        onClick={() => onToggle?.(task.id)}
        aria-label="Toggle task completion"
      >
        {task.completed ? "✓" : ""}
      </button>
      <div className="task-row-info">
        <strong className={task.completed ? "completed-text" : ""}>
          {task.title}
        </strong>
        <span>{task.category} · {task.priority} priority</span>
      </div>
      <span className={`status-pill ${task.completed ? "closed" : "pending"}`}>
        {task.completed ? "Closed" : "Pending"}
      </span>
      {onDelete && (
        <button className="delete-button" onClick={() => onDelete(task.id)}>
          ×
        </button>
      )}
    </div>
  );
}

function Tasks({ tasks, onToggle, onDelete, completedOnly = false }) {
  const visible = tasks.filter((task) =>
    completedOnly ? task.completed : !task.completed
  );

  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">TASK MANAGEMENT</p>
          <h1>{completedOnly ? "Completed Tasks" : "All Tasks"}</h1>
          <p className="muted">Organise your work, one task at a time.</p>
        </div>
        <NavLink className="primary-button" to="/add-task">
          + Add task
        </NavLink>
      </div>

      <div className="panel">
        {visible.length === 0 ? (
          <EmptyState text="Nothing to display here yet." />
        ) : (
          visible.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onToggle={onToggle}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </section>
  );
}

function AddTask({ onAdd }) {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [category, setCategory] = useState("Academic");
  const [dueDate, setDueDate] = useState("2026-08-28");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Task title is required.");
      return;
    }

    onAdd({
      id: Date.now().toString(),
      title: title.trim(),
      description,
      priority,
      category,
      dueDate,
      raisedAt: new Date().toISOString(),
      completed: false,
    });

    navigate("/tasks");
  }

  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">TASK MANAGEMENT</p>
          <h1>Create a task</h1>
          <p className="muted">Add a new item to your workspace.</p>
        </div>
      </div>

      <form className="panel task-form" onSubmit={handleSubmit}>
        <label>Task title *</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
        />

        <label>Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add some details..."
          rows="4"
        />

        <div className="form-grid">
          <div>
            <label>Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>
          <div>
            <label>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Academic</option>
              <option>Personal</option>
            </select>
          </div>
        </div>

        <label>Due date</label>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />

        {error && <p className="error-message">{error}</p>}
        <button className="primary-button" type="submit">Save task →</button>
      </form>
    </section>
  );
}

function TaskDetails({ tasks }) {
  const { id } = useParams();
  const task = tasks.find((item) => item.id === id);

  if (!task) {
    return (
      <section className="page-content">
        <h1>Task not found</h1>
        <NavLink to="/tasks" className="text-link">← Back to tasks</NavLink>
      </section>
    );
  }

  return (
    <section className="page-content">
      <p className="eyebrow">TASK DETAILS</p>
      <h1>{task.title}</h1>
      <div className="panel details-panel">
        <p>{task.description || "No description provided."}</p>
        <p><strong>Priority:</strong> {task.priority}</p>
        <p><strong>Category:</strong> {task.category}</p>
        <p><strong>Due date:</strong> {task.dueDate}</p>
        <p><strong>Status:</strong> {task.completed ? "Closed" : "Pending"}</p>
        <NavLink to="/tasks" className="text-link">← Back to tasks</NavLink>
      </div>
    </section>
  );
}

function AppContent() {
  const [token, setToken] = useState(readToken);
  const [username, setUsername] = useState(() => {
    const savedUser = localStorage.getItem(USER_KEY);
    if (savedUser) return savedUser;

    const storedToken = readToken();
    try {
      return storedToken ? JSON.parse(atob(storedToken.split(".")[1])).username : "";
    } catch {
      return "";
    }
  });
  const [tasks, setTasks] = useState(getSavedTasks);

  useEffect(() => {
    localStorage.setItem(TASK_KEY, JSON.stringify(tasks));
  }, [tasks]);

  function handleLogin(newToken, newUsername) {
    setToken(newToken);
    setUsername(newUsername);
  }

  function handleLogout() {
    localStorage.removeItem("demo_jwt");
    sessionStorage.removeItem("demo_jwt");
    setToken(null);
    setUsername("");
  }

  function addTask(task) {
    setTasks((previous) => [task, ...previous]);
  }

  function toggleTask(id) {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }

  function deleteTask(id) {
    setTasks((previous) => previous.filter((task) => task.id !== id));
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={token ? <Navigate to="/dashboard" replace /> : <Login onLogin={handleLogin} />}
      />

      <Route
        path="/"
        element={<Navigate to={token ? "/dashboard" : "/login"} replace />}
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute token={token}>
            <Layout username={username} onLogout={handleLogout}>
              <Dashboard tasks={tasks} />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tasks"
        element={
          <ProtectedRoute token={token}>
            <Layout username={username} onLogout={handleLogout}>
              <Tasks tasks={tasks} onToggle={toggleTask} onDelete={deleteTask} />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/completed"
        element={
          <ProtectedRoute token={token}>
            <Layout username={username} onLogout={handleLogout}>
              <Tasks tasks={tasks} onToggle={toggleTask} onDelete={deleteTask} completedOnly />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/add-task"
        element={
          <ProtectedRoute token={token}>
            <Layout username={username} onLogout={handleLogout}>
              <AddTask onAdd={addTask} />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tasks/:id"
        element={
          <ProtectedRoute token={token}>
            <Layout username={username} onLogout={handleLogout}>
              <TaskDetails tasks={tasks} />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
