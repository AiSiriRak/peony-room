import { Routes, Route, Navigate } from "react-router-dom";

// Auth Pages
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";

// Main Page
import MainLayout from "./layouts/MainLayout";
import HomePage from "./pages/home/HomePage";

// Co-working Space Pages
import CoworkingSpacePage from "./pages/coworkingspaces/CoworkingSpacePage";
import CoworkingSpaceDetailPage from "./pages/coworkingspaces/CoworkingSpaceDetailPage";
import CoworkingSpaceFormPage from "./pages/coworkingspaces/CoworkingSpaceFormPage";

// Reservation Pages
import ReservationsPage from "./pages/reservations/ReservationsPage";
import ReservationDetailPage from "./pages/reservations/ReservationDetailPage";
import ReservationCreatePage from "./pages/reservations/ReservationCreatePage";

// Invitation Page
import InvitationsPage from "./pages/invitations/InvitationsPage";

function App() {
  return (
    <Routes>
      {/* Public routes without the main layout (header / sidebar) */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Route wrapped in MainLayout (header / footer) */}
      <Route element={<MainLayout />}>
        {/* Home / Personal Profile */}
        <Route path="/" element={<HomePage />} />

        {/* Co-working Spaces (Public list/detail + Admin create/edit) */}
        <Route path="/coworking-spaces" element={<CoworkingSpacePage />} />
        <Route
          path="/coworking-spaces/new"
          element={<CoworkingSpaceFormPage />}
        />
        <Route
          path="/coworking-spaces/:coSpaceId"
          element={<CoworkingSpaceDetailPage />}
        />
        <Route
          path="/coworking-spaces/:coSpaceId/edit"
          element={<CoworkingSpaceFormPage />}
        />

        {/* Nested Booking Route for a Co-working Space */}
        <Route
          path="/coworking-spaces/:coSpaceId/book"
          element={<ReservationCreatePage />}
        />

        {/* Reservations */}
        <Route path="/reservations" element={<ReservationsPage />} />
        <Route
          path="/reservations/:reserveId"
          element={<ReservationDetailPage />}
        />

        {/* Invitations */}
        <Route path="/invitations" element={<InvitationsPage />} />
      </Route>

      {/* Catch-all fallback for unknown URLs */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
