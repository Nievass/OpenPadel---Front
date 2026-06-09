import React, { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage/LoginPage";
import MainPage from "./pages/MainPage/MainPage";
import ReservationPage from "./pages/ReservationPage";
import RegisterPage from "./pages/RegisterPage/RegisterPage";
import ProfilePage from "./pages/ProfilePage/ProfilePage";
import AdminConfirmationPage from "./pages/AdminConfirmationPage/AdminConfirmationPage";
import { PublicRoute, JugadorRoute, AdminRoute } from "./utils/ProtectedRoute.jsx";
import HistorialPage from "./pages/HistorialPage/HistorialPage";

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" />;
};

export default function App() {

  useEffect(() => {
    localStorage.removeItem("token");
  }, []);

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />

      <Route
        path="/register"
        element={
          <PublicRoute>
            <RegisterPage />
          </PublicRoute>
        }
      />

      <Route
        path="/home"
        element={
          <JugadorRoute>
            <MainPage />
          </JugadorRoute>
        }
      />

      <Route
        path="/admin/confirmations"
        element={
          <AdminRoute>
            <AdminConfirmationPage />
          </AdminRoute>
        }
      />

      <Route
        path="/reserva/:clubName/:canchaName"
        element={
          <JugadorRoute>
            <ReservationPage />
          </JugadorRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <PrivateRoute>
            <ProfilePage />
          </PrivateRoute>
        }
      />

      <Route
        path="/historial"
        element={
          <JugadorRoute>
            <HistorialPage />
          </JugadorRoute>
        }
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}