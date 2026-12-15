import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "./Button";
import { TextInput } from "./TextInput";
import { useAuth } from "../features/auth";

function Header() {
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
    navigate("/login");
  };

  return (
    <header className="w-full bg-white border-b border-dark-gray sticky top-0 z-50">
      <div className="w-full mx-auto px-8 h-18 flex items-center justify-between gap-4">
        {/* Left: Logo (Home link only) */}
        <Link to="/" className="text-h2 font-bold text-dark-pink shrink-0">
          Peony Room
        </Link>

        {/* Center: Search Box (press Enter to navigate) */}
        <form onSubmit={handleGoToSpace} className="w-full max-w-sm">
          <TextInput
            value={spaceName}
            onChange={setSpaceName}
            placeholder="Search Co-working Space"
            className="w-full"
          />
        </form>

        {/* Right: Auth Actions */}
        <div className="flex items-center gap-3 shrink-0">
          {isLoading ? null : isAuthenticated ? (
            <>
              <Link
                to="/"
                className="hidden sm:inline-block text-small font-semibold text-dark-pink hover:underline px-2"
              >
                {user?.name}
              </Link>
              <Button fullRound hideShadow color="white" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button
                fullRound
                hideShadow
                color="white"
                onClick={() => navigate("/register")}
              >
                Register
              </Button>
              <Button fullRound hideShadow onClick={() => navigate("/login")}>
                Login
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
