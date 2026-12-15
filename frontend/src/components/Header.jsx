import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "./Button";
import { TextInput } from "./TextInput";

import { logout } from "../features/auth";

function Header() {
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem("token"));
  const [coSpaceName, setCoSpaceName] = useState("");

  const handleGoToSpace = (e) => {
    e.preventDefault();
    const trimmedName = coSpaceName.trim();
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
    <header className="w-full bg-white border-b border-dark-gray sticky top-0 z-50 justify-center">
      <div className="w-full mx-auto px-8 h-18 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="text-h2 font-bold text-dark-pink shrink-0">
          Peony Room
        </Link>

        {/* Search Box (press Enter to navigate) */}
        <form onSubmit={handleGoToSpace} className="w-full max-w-sm">
          <TextInput
            value={coSpaceName}
            onChange={setCoSpaceName}
            placeholder="Search Co-working Space ID"
            className="w-full"
          />
        </form>

        {/* Auth Action */}
        <div className="flex items-center gap-4 shrink-0">
          {isLoggedIn ? (
            <Button fullRound hideShadow onClick={handleLogout}>
              Logout
            </Button>
          ) : (
            <Button fullRound hideShadow onClick={() => navigate("/login")}>
              Login
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
