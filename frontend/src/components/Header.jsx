import { forwardRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "./Button";
import { TextInput } from "./TextInput";

import { useAuth } from "../features/auth";

import MenuIcon from "../assets/images/Menu.svg";
import SearchIcon from "../assets/images/Search.svg";

const Header = forwardRef(function Header(
  { isSidebarOpen, onToggleSidebar },
  ref
) {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [spaceName, setSpaceName] = useState("");

  const handleGoToSpace = (e) => {
    e.preventDefault();
    const trimmedName = spaceName.trim();
    if (trimmedName) {
      navigate(`/coworking-spaces?name=${encodeURIComponent(trimmedName)}`);
    } else {
      navigate("/coworking-spaces");
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header
      ref={ref}
      className="w-full bg-white border-b border-dark-gray sticky top-0 z-50"
    >
      <div className="w-full mx-auto px-4 sm:px-8 py-3 md:py-0 md:h-18 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
        {/* Left: Sidebar Toggle + Logo */}
        <div className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle sidebar"
            aria-expanded={isSidebarOpen}
            className="shrink-0 w-10 h-10 rounded-full border-2 border-black bg-white hover:bg-light-pink transition cursor-pointer flex items-center justify-center"
          >
            <img src={MenuIcon} alt="Menu" className="w-5 h-5 object-contain" />
          </button>

          <Link to="/" className="text-h2 font-bold text-dark-pink shrink-0">
            Peony Room
          </Link>
        </div>

        {/* Center: Search Box */}
        <form
          onSubmit={handleGoToSpace}
          className="w-full sm:max-w-sm flex items-center gap-2"
        >
          <TextInput
            value={spaceName}
            onChange={setSpaceName}
            placeholder="Search Co-working Space"
            className="w-full"
          />
          <button
            type="submit"
            aria-label="Search co-working space"
            className="shrink-0 p-2.5 rounded-full bg-dark-pink hover:opacity-90 transition cursor-pointer flex items-center justify-center"
          >
            <img
              src={SearchIcon}
              alt="Search"
              className="w-5 h-5 object-contain brightness-0 invert"
            />
          </button>
        </form>

        {/* Right: Auth Actions (Desktop / Tablet >= md only) */}
        <div className="hidden md:block shrink-0">
          {isLoading ? null : isAuthenticated ? (
            <div className="flex items-center justify-end gap-3">
              <Link
                to="/"
                className="text-small font-semibold text-dark-pink hover:underline px-2 truncate max-w-[140px]"
              >
                {user?.name}
              </Link>
              <Button
                fullRound
                hideShadow
                color="white"
                className="justify-center"
                onClick={handleLogout}
              >
                Logout
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Button
                fullRound
                hideShadow
                color="white"
                className="w-full justify-center"
                onClick={() => navigate("/register")}
              >
                Register
              </Button>
              <Button
                fullRound
                hideShadow
                className="w-full justify-center"
                onClick={() => navigate("/login")}
              >
                Login
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
});

export default Header;
