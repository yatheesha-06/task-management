import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import api from "./api";

function AuthPage({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const path = mode === "login" ? "/auth/login" : "/auth/register";
      const { data } = await api.post(path, form);
      localStorage.setItem("taskflow_token", data.token);
      onAuth(data.user);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to connect to the server.");
    } finally { setBusy(false); }
  }

  return <main className="auth-wrap">
    <section className="auth-card">
      <div className="brand-mark">✓</div>
      <p className="eyebrow">TASKFLOW WORKSPACE</p>
      <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
      <p className="muted">Plan clearly. Get things done.</p>
      <div className="switcher">
        <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Login</button>
        <button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Register</button>
      </div>
      <form onSubmit={submit} className="form-stack">
        {mode === "register" && <label>Full name<input required minLength="2" placeholder="Your name" value={form.name} onChange={e => setForm({...form, name:e.target.value})}/></label>}
        <label>Email address<input required type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({...form, email:e.target.value})}/></label>
        <label>Password<input required minLength="8" type="password" placeholder="At least 8 characters" value={form.password} onChange={e => setForm({...form, password:e.target.value})}/></label>
        {error && <p className="error">{error}</p>}
        <button className="primary full" disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}</button>
      </form>
      <p className="tiny muted">Your tasks are private to your account.</p>
    </section>
  </main>;
}

function Dashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({total:0,pending:0,inProgress:0,completed:0});
  const [filters, setFilters] = useState({search:"",status:"",priority:""});
  const [form, setForm] = useState({title:"",description:"",priority:"Medium",status:"Pending",dueDate:""});
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([,v]) => v));
      const [taskRes, statsRes] = await Promise.all([
        api.get("/tasks", {params}), api.get("/tasks/stats")
      ]);
      setTasks(taskRes.data.tasks); setStats(statsRes.data.stats); setError("");
    } catch (err) { setError(err.response?.data?.message || "Could not load tasks."); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [filters.search, filters.status, filters.priority]);

  function resetForm() {
    setForm({title:"",description:"",priority:"Medium",status:"Pending",dueDate:""});
    setEditing(null); setShowForm(false);
  }
  function startEdit(task) {
    setEditing(task._id);
    setForm({
      title:task.title, description:task.description || "",
      priority:task.priority, status:task.status,
      dueDate:task.dueDate ? new Date(task.dueDate).toISOString().slice(0,10) : ""
    });
    setShowForm(true);
    window.scrollTo({top:0,behavior:"smooth"});
  }
  async function saveTask(e) {
    e.preventDefault(); setError("");
    try {
      if (editing) await api.put(`/tasks/${editing}`, form);
      else await api.post("/tasks", form);
      resetForm(); await load();
    } catch (err) { setError(err.response?.data?.message || "Could not save task."); }
  }
  async function removeTask(id) {
    if (!window.confirm("Delete this task?")) return;
    try { await api.delete(`/tasks/${id}`); await load(); }
    catch (err) { setError(err.response?.data?.message || "Could not delete task."); }
  }
  async function changeStatus(task, status) {
    try { await api.put(`/tasks/${task._id}`, {status}); await load(); }
    catch (err) { setError(err.response?.data?.message || "Could not update status."); }
  }

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><span className="brand-mark small">✓</span><span>TaskFlow</span></div>
      <div className="user-area"><span className="avatar">{user.name?.[0]?.toUpperCase() || "U"}</span><span className="user-name">{user.name}</span><button className="ghost" onClick={onLogout}>Log out</button></div>
    </header>
    <main className="content">
      <div className="welcome-row">
        <div><p className="eyebrow">YOUR WORKSPACE</p><h1>My tasks</h1><p className="muted">A clear view of what needs your attention.</p></div>
        <button className="primary" onClick={() => {setEditing(null);setForm({title:"",description:"",priority:"Medium",status:"Pending",dueDate:""});setShowForm(!showForm);}}>＋ New task</button>
      </div>

      <section className="stats-grid">
        <Stat label="All tasks" value={stats.total} icon="▤"/>
        <Stat label="Pending" value={stats.pending} icon="◷"/>
        <Stat label="In progress" value={stats.inProgress} icon="↗"/>
        <Stat label="Completed" value={stats.completed} icon="✓"/>
      </section>

      {showForm && <section className="panel task-form-panel">
        <div className="panel-heading"><div><h2>{editing ? "Edit task" : "Create a task"}</h2><p className="muted">Add the details below.</p></div><button className="icon-btn" onClick={resetForm}>×</button></div>
        <form onSubmit={saveTask} className="task-form">
          <label className="wide">Task title<input required minLength="2" maxLength="100" placeholder="e.g. Prepare project presentation" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
          <label className="wide">Description<textarea rows="3" placeholder="Add a few details..." value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
          <label>Priority<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label>
          <label>Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>Pending</option><option>In Progress</option><option>Completed</option></select></label>
          <label>Due date<input type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})}/></label>
          <div className="form-actions"><button type="button" className="secondary" onClick={resetForm}>Cancel</button><button className="primary">{editing ? "Save changes" : "Add task"}</button></div>
        </form>
      </section>}

      {error && <p className="error banner">{error}</p>}
      <section className="panel">
        <div className="list-heading"><div><h2>Task list</h2><p className="muted">{tasks.length} task{tasks.length===1?"":"s"} shown</p></div></div>
        <div className="filters">
          <input aria-label="Search tasks" placeholder="Search tasks..." value={filters.search} onChange={e=>setFilters({...filters,search:e.target.value})}/>
          <select aria-label="Filter by status" value={filters.status} onChange={e=>setFilters({...filters,status:e.target.value})}><option value="">All statuses</option><option>Pending</option><option>In Progress</option><option>Completed</option></select>
          <select aria-label="Filter by priority" value={filters.priority} onChange={e=>setFilters({...filters,priority:e.target.value})}><option value="">All priorities</option><option>Low</option><option>Medium</option><option>High</option></select>
        </div>
        {loading ? <div className="empty">Loading tasks...</div> : tasks.length === 0 ? <div className="empty"><div className="empty-icon">✓</div><h3>No tasks found</h3><p className="muted">Create a task or adjust your filters.</p></div> :
          <div className="task-list">{tasks.map(task=><article className="task-row" key={task._id}>
            <div className="task-main">
              <div className="task-title-line"><h3 className={task.status==="Completed"?"done":""}>{task.title}</h3><span className={`pill priority-${task.priority.toLowerCase()}`}>{task.priority}</span></div>
              {task.description && <p className="task-description">{task.description}</p>}
              <div className="task-meta"><span>{task.dueDate ? `Due ${new Date(task.dueDate).toLocaleDateString()}` : "No due date"}</span><span className={`pill status-${task.status.toLowerCase().replace(" ","-")}`}>{task.status}</span></div>
            </div>
            <div className="task-actions">
              <select aria-label={`Change status for ${task.title}`} value={task.status} onChange={e=>changeStatus(task,e.target.value)}><option>Pending</option><option>In Progress</option><option>Completed</option></select>
              <button className="text-btn" onClick={()=>startEdit(task)}>Edit</button>
              <button className="text-btn danger-text" onClick={()=>removeTask(task._id)}>Delete</button>
            </div>
          </article>)}</div>}
      </section>
      <footer>TaskFlow · Stay focused, one task at a time.</footer>
    </main>
  </div>;
}

function Stat({label,value,icon}) {
  return <div className="stat-card"><div className="stat-icon">{icon}</div><div><p>{label}</p><strong>{value}</strong></div></div>;
}

export default function App() {
  const [user,setUser] = useState(null);
  const [checking,setChecking] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function verify() {
      const token = localStorage.getItem("taskflow_token");
      if (!token) { setChecking(false); return; }
      try {
        const {data} = await api.get("/auth/me");
        setUser(data.user);
      } catch { localStorage.removeItem("taskflow_token"); }
      finally { setChecking(false); }
    }
    verify();
  }, []);

  function logout() {
    localStorage.removeItem("taskflow_token"); setUser(null); navigate("/");
  }

  if (checking) return <div className="loading-screen">Loading TaskFlow...</div>;
  return <Routes>
    <Route path="/" element={user ? <Dashboard user={user} onLogout={logout}/> : <AuthPage onAuth={setUser}/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>;
}
