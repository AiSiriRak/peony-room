import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const isDetailRoute = (pathname) => {
  return /^\/(coworking-spaces|reservations|invitations)\/[^/]+(\/edit)?$/.test(
    pathname
  );
};

function MainLayout() {
  const { pathname } = useLocation();
  const initialIsDetail = isDetailRoute(pathname);

  const [isSidebarOpen, setIsSidebarOpen] = useState(!initialIsDetail);
  const prevIsDetailRef = useRef(initialIsDetail);

  useEffect(() => {
    const currentIsDetail = isDetailRoute(pathname);
    const prevIsDetail = prevIsDetailRef.current;

    if (!prevIsDetail && currentIsDetail) {
      // Non-detail -> Detail: force close
      setIsSidebarOpen(false);
    } else if (prevIsDetail && !currentIsDetail) {
      // Detail -> Non-detail: force open
      setIsSidebarOpen(true);
    }

    prevIsDetailRef.current = currentIsDetail;
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Persistent Top Header */}
      <Header
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
      />

      {/* Middle Shell: Side Navigation + Active Page */}
      <div className="min-h-[calc(100dvh-4.5rem)] flex flex-col md:flex-row">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => {
            if (window.innerWidth < 768) {
              setIsSidebarOpen(false);
            }
          }}
        />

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
