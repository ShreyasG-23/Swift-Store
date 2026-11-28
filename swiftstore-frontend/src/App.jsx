import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";
import Profile from "./pages/Profile";
import AdminPanel from "./pages/AdminPanel";
import Checkout from "./pages/Checkout";
import AdminOrders from "./pages/AdminOrders";
import ProtectedRoute from "./components/ProtectedRoute";
import ToastContainer from "./components/Toast";
import "./styles/global.css";

// Helper component to redirect admins away from student shopping routes
const StudentOnlyRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = user?.role === "ADMIN" || user?.role === "SHOPKEEPER";
  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }
  return children;
};

// Helper component to redirect students away from admin routes
const AdminOnlyRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = user?.role === "ADMIN" || user?.role === "SHOPKEEPER";
  if (!isAdmin) {
    return <Navigate to="/home" replace />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <ToastContainer />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Student Routes */}
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <StudentOnlyRoute>
                <Home />
              </StudentOnlyRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/shop"
          element={
            <ProtectedRoute>
              <StudentOnlyRoute>
                <Shop />
              </StudentOnlyRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <StudentOnlyRoute>
                <Cart />
              </StudentOnlyRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <StudentOnlyRoute>
                <Checkout />
              </StudentOnlyRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <StudentOnlyRoute>
                <Orders />
              </StudentOnlyRoute>
            </ProtectedRoute>
          }
        />

        {/* Shared Profile */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Shopkeeper Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminOnlyRoute>
                <AdminPanel />
              </AdminOnlyRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-orders"
          element={
            <ProtectedRoute>
              <AdminOnlyRoute>
                <AdminOrders />
              </AdminOnlyRoute>
            </ProtectedRoute>
          }
        />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
