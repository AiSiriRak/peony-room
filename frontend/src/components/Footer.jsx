import { Link } from "react-router-dom";

import { useAuth } from "../features/auth";

function Footer() {
  const { user } = useAuth();
  const isLoggedIn = Boolean(user);

  return (
    <footer className="w-full bg-gray-50 border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500">
        <p>© {new Date().getFullYear()} Peony Room. All rights reserved.</p>

        <div className="flex items-center gap-6">
          <Link to="/" className="hover:text-dark-pink transition-colors">
            Home
          </Link>
          <Link
            to="/coworking-spaces"
            className="hover:text-dark-pink transition-colors"
          >
            Co-working Spaces
          </Link>

          {isLoggedIn ? (
            <>
              <Link
                to="/reservations"
                className="hover:text-dark-pink transition-colors"
              >
                Reservations
              </Link>
              <Link
                to="/invitations"
                className="hover:text-dark-pink transition-colors"
              >
                Invitations
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="hover:text-dark-pink transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="hover:text-dark-pink transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}

export default Footer;
