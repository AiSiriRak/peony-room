import { Link, NavLink, useNavigate } from "react-router-dom";
import { logout } from "../features/auth";
import { Button } from "./Button";

function Navbar() {
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    isActive
      ? "font-semibold text-body color-primary-pink"
      : "text-body color-dark-gray-700 hover::text-dark-pink transition-colors";

  return (
    <header className="w-full bg-white border-b border-gray-200 sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="text-h1 font-bold text-dark-pink">
          Peony Room
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center gap-6">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/coworking-spaces" end className={navLinkClass}>
            Spaces
          </NavLink>

          {isLoggedIn ? (
            <Button onClick={handleLogout}>Logout</Button>
          ) : (
            <Button onClick={() => navigate("/login")}>Login</Button>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
