import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./components/LoginPage/LoginPage";
import Dashboard from "./components/Dashboard/Dashboard";
import { useAuth } from "./context/AuthContext";

function App() {
  const { user } = useAuth();

  const RequireAuth = ({ children }) => {
    return user ? children : <Navigate to="/login" replace />;
  };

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
      {/* Future routes e.g. /transfer could be added here */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;