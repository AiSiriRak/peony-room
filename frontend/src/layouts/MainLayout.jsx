import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const MOBILE_BREAKPOINT = 768;

const isDetailRoute = (pathname) => {
  return /^\/(coworking-spaces|reservations)\/[^/]+(\/(edit|book))?$/.test(
    pathname
  );
};

function MainLayout() {
  const { pathname } = useLocation();
  const headerRef = useRef(null);
  const [headerHeight, setHeaderHeight] = useState(72);

  // Stores `{ pathname, isOpen }` only when the user manually toggles on the current route
  const [manualToggle, setManualToggle] = useState(null);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const updateHeight = () => {
      setHeaderHeight(el.getBoundingClientRect().height);
    };

    updateHeight();

    const observer = new ResizeObserver(updateHeight);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isMobile =
    typeof window !== "undefined" && window.innerWidth < MOBILE_BREAKPOINT;

  // Default state when the user hasn't manually toggled on the active `pathname`:
  // - Narrow screens (< 768px): always closed on every page
  // - Desktop screens (>= 768px): closed on detail routes, open on list/home routes
  const defaultIsOpen = isMobile ? false : !isDetailRoute(pathname);
  const isSidebarOpen =
    manualToggle?.pathname === pathname ? manualToggle.isOpen : defaultIsOpen;

  const handleToggleSidebar = () => {
    setManualToggle({ pathname, isOpen: !isSidebarOpen });
  };

  const handleCloseSidebar = () => {
    if (window.innerWidth < MOBILE_BREAKPOINT) {
      setManualToggle({ pathname, isOpen: false });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Persistent Top Header */}
      <Header
        ref={headerRef}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={handleToggleSidebar}
      />

      {/* Middle Shell: Side Navigation + Active Page */}
      <div className="min-h-[calc(100dvh-4.5rem)] flex flex-col md:flex-row">
        <Sidebar
          isOpen={isSidebarOpen}
          topOffset={headerHeight}
          onClose={handleCloseSidebar}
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
