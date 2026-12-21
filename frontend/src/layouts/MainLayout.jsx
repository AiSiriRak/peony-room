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

  const initialIsDetail = isDetailRoute(pathname);
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    if (
      typeof window !== "undefined" &&
      window.innerWidth < MOBILE_BREAKPOINT
    ) {
      return false;
    }
    return !initialIsDetail;
  });
  const prevIsDetailRef = useRef(initialIsDetail);

  // Measure real header height so mobile sticky sidebar never hides beneath it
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

  // Route change behavior:
  // - Narrow screens (< 768px): always close on every navigation
  // - Desktop screens (>= 768px): auto-close on detail pages, auto-open on list/home pages
  useEffect(() => {
    const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
    const currentIsDetail = isDetailRoute(pathname);

    if (isMobile) {
      setIsSidebarOpen(false);
    } else {
      const prevIsDetail = prevIsDetailRef.current;
      if (!prevIsDetail && currentIsDetail) {
        setIsSidebarOpen(false);
      } else if (prevIsDetail && !currentIsDetail) {
        setIsSidebarOpen(true);
      }
    }

    prevIsDetailRef.current = currentIsDetail;
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Persistent Top Header */}
      <Header
        ref={headerRef}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
      />

      {/* Middle Shell: Side Navigation + Active Page */}
      <div className="min-h-[calc(100dvh-4.5rem)] flex flex-col md:flex-row">
        <Sidebar
          isOpen={isSidebarOpen}
          topOffset={headerHeight}
          onClose={() => {
            if (window.innerWidth < MOBILE_BREAKPOINT) {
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
