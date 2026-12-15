import { Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage"

import MainLayout from "./layouts/MainLayout";
import HomePage from "./pages/home/HomePage";

import CoworkingSpacePage from "./pages/coworkingspaces/CoworkingSpacePage";
import CoworkingSpaceDetailPage from "./pages/coworkingspaces/CoworkingSpaceDetailPage";

function App() {
  return (
    <Routes>
      {/* Public route without the main layout (header / footer) */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Route wrapped in MainLayout (header / footer) */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/coworking-spaces" element={<CoworkingSpacePage />} />
        <Route
          path="/coworking-spaces/:coSpaceId"
          element={<CoworkingSpaceDetailPage />}
        />
      </Route>

      {/* Catch-all fallback for unknown URLs */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
