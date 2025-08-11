import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

const AuthContext = React.createContext(null);
const BankContext = React.createContext(null);

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));
let mockBalance = 1250.75;
let mockTxns = [
  { id: "1", date: "2024-08-01", description: "Salary", amount: 2500, type: "credit" },
  { id: "2", date: "2024-08-04", description: "Coffee", amount: -4.5, type: "debit" },
];
const api = {
  login: async (u, p) => {
    await delay();
    if (u === "user@example.com" && p === "password123") {
      return { id: "u1", name: "Jone Doe", email: u };
    }
    throw new Error("Invalid credentials");
  },

  login: async (u, p) => {
    await delay();
    if (u === "b.vigovskiy@ukr.net" && p === "password123") {
      return { id: "u1", name: "Bohdan Vyhovskyi", email: u };
    }
    throw new Error("Invalid credentials");
  },

  login: async (u, p) => {
    await delay();
    if (u === "sofiayer@gmail.com" && p === "password123") {
      return { id: "u1", name: "Sofia Yermolenko", email: u };
    }
    throw new Error("Invalid credentials");
  },

  login: async (u, p) => {
    await delay();
    if (u === "admin@gmail.com" && p === "admin") {
      return { id: "u1", name: "Admin Admin", email: u };
    }
    throw new Error("Invalid credentials");
  },

  fetchBalance: async () => {
    await delay();
    return mockBalance;
  },
  fetchTransactions: async () => {
    await delay();
    return [...mockTxns];
  },
  transferMoney: async ({ toAccount, amount, description }) => {
    await delay();
    if (amount > mockBalance) throw new Error("Insufficient funds");
    mockBalance -= amount;
    const txn = {
      id: `t${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      description: description || `Transfer to ${toAccount}`,
      amount: -amount,
      type: "debit",
    };
    mockTxns.unshift(txn);
    return txn;
  },
};

// ---------- Auth Provider ----------
function AuthProvider({ children }) {
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);
  const login = async (username, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.login(username, password);
      setUser(data);
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setLoading(false);
    }
  };
  const logout = () => setUser(null);
  return (
    <AuthContext.Provider value={{ user, login, logout, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
}
function useAuth() {
  return React.useContext(AuthContext);
}

// ---------- Bank Provider ----------
function BankProvider({ children }) {
  const [balance, setBalance] = React.useState(0);
  const [transactions, setTransactions] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const load = async () => {
    setLoading(true);
    const [b, tx] = await Promise.all([api.fetchBalance(), api.fetchTransactions()]);
    setBalance(b);
    setTransactions(tx);
    setLoading(false);
  };
  React.useEffect(() => {
    load();
  }, []);

  const makeTransfer = async ({ toAccount, amount, description }) => {
    // optimistic UI
    const oldBal = balance;
    setBalance((b) => b - amount);
    try {
      const txn = await api.transferMoney({ toAccount, amount, description });
      setTransactions((prev) => [txn, ...prev]);
    } catch (e) {
      setBalance(oldBal);
      throw e;
    }
  };

  return (
    <BankContext.Provider
      value={{ balance, transactions, loading, makeTransfer, reload: load }}
    >
      {children}
    </BankContext.Provider>
  );
}
function useBank() {
  return React.useContext(BankContext);
}

// ---------- Pages & Components ----------
function LoginPage() {
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();
  const [creds, setCreds] = React.useState({ username: "", password: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCreds((c) => ({ ...c, [name]: value }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await login(creds.username, creds.password);
    if (ok) navigate("/", { replace: true });
  };

  return (
    <div style={styles.centerBox}>
      <h2>Bank App – Sign In</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <label>
          Email
          <input
            type="email"
            name="username"
            value={creds.username}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            value={creds.password}
            onChange={handleChange}
            required
          />
        </label>
        {error && <p style={{ color: "#c00" }}>{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "Signing in…" : "Sign In"}
        </button>
      </form>
    </div>
  );
}

function Dashboard() {
  const { user, logout } = useAuth();
  const { balance, loading, transactions } = useBank();

  return (
    <div style={styles.pageWrapper}>
      <header style={styles.header}>
        <h1>Hello, {user?.name ?? "Customer"}!</h1>
        <button onClick={logout} style={styles.logoutBtn}>
          Log out
        </button>
      </header>

      <section style={styles.balanceSection}>
        <h2>Current Balance</h2>
        {loading ? <p>Loading…</p> : <p style={styles.balance}>${balance.toFixed(2)}</p>}
      </section>

      <section style={styles.transferSection}>
        <h2>Make a Transfer</h2>
        <TransferForm />
      </section>

      <section style={styles.txnSection}>
        <h2>Recent Transactions</h2>
        {loading ? (
          <p>Loading transactions…</p>
        ) : transactions.length ? (
          <table style={styles.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th style={{ textAlign: "right" }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} style={t.type === "credit" ? styles.creditRow : styles.debitRow}>
                  <td>{t.date}</td>
                  <td>{t.description}</td>
                  <td style={{ textAlign: "right" }}>
                    {t.type === "debit" ? "-" : "+"}${Math.abs(t.amount).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No recent activity.</p>
        )}
      </section>
    </div>
  );
}

function TransferForm() {
  const { makeTransfer } = useBank();
  const [state, setState] = React.useState({ toAccount: "", amount: "", description: "" });
  const [status, setStatus] = React.useState({ loading: false, error: null, success: null });

  const onChange = (e) => {
    const { name, value } = e.target;
    setState((s) => ({ ...s, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: null, success: null });
    const amount = parseFloat(state.amount);
    if (isNaN(amount) || amount <= 0) {
      setStatus({ loading: false, error: "Invalid amount", success: null });
      return;
    }
    try {
      await makeTransfer({
        toAccount: state.toAccount,
        amount,
        description: state.description,
      });
      setStatus({ loading: false, error: null, success: "Transfer completed!" });
      setState({ toAccount: "", amount: "", description: "" });
    } catch (e) {
      setStatus({ loading: false, error: e.message, success: null });
    }
  };

  return (
    <form onSubmit={onSubmit} style={styles.transferForm}>
      <label>
        Recipient Account #
        <input name="toAccount" value={state.toAccount} onChange={onChange} required />
      </label>
      <label>
        Amount ($)
        <input name="amount" type="number" step="0.01" value={state.amount} onChange={onChange} required />
      </label>
      <label>
        Description (optional)
        <input name="description" value={state.description} onChange={onChange} />
      </label>

      {status.error && <p style={{ color: "#c00" }}>{status.error}</p>}
      {status.success && <p style={{ color: "#090" }}>{status.success}</p>}

      <button type="submit" disabled={status.loading}>
        {status.loading ? "Processing…" : "Send Money"}
      </button>
    </form>
  );
}

// ---------- Router ----------
import { useNavigate } from "react-router-dom";

function RequireAuth({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <Dashboard />
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// ---------- Render ----------
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <BankProvider>
          <App />
        </BankProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);

// ---------- Inline styles (replace with CSS modules for real project) ----------
const styles = {
  centerBox: {
    maxWidth: "360px",
    margin: "4rem auto",
    padding: "2rem",
    border: "1px solid #e0e0e0",
    borderRadius: "8px",
    background: "#fafafa",
    fontFamily: "sans-serif",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },
  pageWrapper: {
    maxWidth: "900px",
    margin: "2rem auto",
    padding: "0 1rem",
    fontFamily: "sans-serif",
    display: "flex",
    flexDirection: "column",
    gap: "2rem",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logoutBtn: {
    background: "#c33",
    color: "#fff",
    border: "none",
    padding: "0.5rem 1rem",
    borderRadius: "4px",
    cursor: "pointer",
  },
  balanceSection: {
    background: "#e9f5ff",
    padding: "1rem",
    borderRadius: "8px",
    textAlign: "center",
  },
  balance: {
    fontSize: "2rem",
    fontWeight: "600",
    marginTop: "0.5rem",
  },
  transferSection: {
    background: "#fff",
    padding: "1rem",
    borderRadius: "8px",
    border: "1px solid #e0e0e0",
  },
  txnSection: {
    background: "#fff",
    padding: "1rem",
    borderRadius: "8px",
    border: "1px solid #e0e0e0",
  },
  transferForm: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  creditRow: {
    color: "#090",
  },
  debitRow: {
    color: "#c00",
  },
};