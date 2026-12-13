import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Persistent Top Header */}
      <Header />

      {/* Middle Shell: Side Navigation + Active Page */}
      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar />

        <main className="flex-1">
          <Outlet />
        </main>
      </div>

      {/* Persistent Footer */}
      <Footer />
    </div>
  );
}

export default MainLayout;
