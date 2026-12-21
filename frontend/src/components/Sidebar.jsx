import { NavLink, useNavigate } from "react-router-dom";

import { Button } from "./Button";
import { useAuth } from "../features/auth";

function Sidebar({ isOpen, onClose, topOffset = 72 }) {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const isLoggedIn = Boolean(user);

  const navLinkClass = ({ isActive }) =>
    isActive
      ? "w-full px-4 py-2.5 rounded-button font-semibold text-body bg-light-pink text-dark-pink"
      : "w-full px-4 py-2.5 rounded-button text-body text-black hover:text-dark-pink hover:bg-gray transition-colors";

  const handleMobileNavigate = (path) => {
    onClose?.();
    navigate(path);
  };

  const handleMobileLogout = async () => {
    await logout();
    onClose?.();
    navigate("/");
  };

  return (
    <aside
      style={{ top: `${topOffset}px` }}
      className={`${
        isOpen ? "block" : "hidden"
      } sticky z-40 w-full md:w-60 bg-white border-b md:border-b-0 md:border-r border-dark-gray shadow-sm md:shadow-none md:h-[calc(100dvh-4.5rem)] shrink-0`}
    >
      <nav className="p-4 flex flex-col gap-2">
        <NavLink to="/" end className={navLinkClass} onClick={onClose}>
          Home
        </NavLink>
        <NavLink
          to="/coworking-spaces"
          className={navLinkClass}
          onClick={onClose}
        >
          Co-working Spaces
        </NavLink>
        {isLoggedIn && (
          <>
            <NavLink
              to="/reservations"
              className={navLinkClass}
              onClick={onClose}
            >
              Reservations
            </NavLink>
            <NavLink
              to="/invitations"
              className={navLinkClass}
              onClick={onClose}
            >
              Invitations
            </NavLink>
          </>
        )}

        {/* Mobile Auth Section (< md) */}
        {!isLoading && (
          <div className="md:hidden pt-3 mt-2 border-t border-dark-gray flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <span className="px-4 py-1 text-small font-semibold text-dark-pink truncate">
                  {user?.name}
                </span>
                <Button
                  fullRound
                  hideShadow
                  color="white"
                  className="w-full justify-center"
                  onClick={handleMobileLogout}
                >
                  Logout
                </Button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button
                  fullRound
                  hideShadow
                  color="white"
                  className="w-full justify-center"
                  onClick={() => handleMobileNavigate("/register")}
                >
                  Register
                </Button>
                <Button
                  fullRound
                  hideShadow
                  className="w-full justify-center"
                  onClick={() => handleMobileNavigate("/login")}
                >
                  Login
                </Button>
              </div>
            )}
          </div>
        )}
      </nav>
    </aside>
  );
}

export default Sidebar;
