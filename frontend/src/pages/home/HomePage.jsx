import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../components/Button";
import { useAuth } from "../../features/auth";
import { createLinkCode } from "../../features/line";

function HomePage() {
  const navigate = useNavigate();
  const { user, isLoading, logout } = useAuth();

  const [lineCode, setLineCode] = useState("");
  const [lineError, setLineError] = useState("");
  const [isGeneratingLine, setIsGeneratingLine] = useState(false);

  const isLineLinked = Boolean(user?.lineUserId);

  const handleCreateLinkCode = async () => {
    try {
      setLineError("");
      setIsGeneratingLine(true);
      const response = await createLinkCode();
      setLineCode(response.code);
    } catch (error) {
      setLineError(
        error?.response?.data?.message || "Failed to generate LINE link code."
      );
    } finally {
      setIsGeneratingLine(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  if (isLoading) {
    return (
      <div className="w-full min-h-[calc(100dvh-8rem)] px-6 py-8 flex items-center justify-center">
        <p className="text-body text-black/70">Loading profile...</p>
      </div>
    );
  }

  // Guest view when not logged in
  if (!user) {
    return (
      <div className="w-full min-h-[calc(100dvh-8rem)] flex items-center justify-center px-6 py-8">
        <div className="w-full max-w-xl bg-white rounded-card border border-dark-pink p-8 flex flex-col items-center text-center gap-5">
          <h1 className="text-h1 font-bold text-dark-pink">Peony Room</h1>
          <div className="w-full border-t border-dark-gray pt-5 flex flex-col gap-4">
            <p className="max-w-md mx-auto text-body text-black/80 text-center">
              Sign in to view your personal profile, manage reservations, and
              link your LINE account.
            </p>

            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button
                fullRound
                hideShadow
                className="w-full justify-center"
                onClick={() => navigate("/login")}
              >
                Login
              </Button>
              <Button
                fullRound
                hideShadow
                color="white"
                className="w-full justify-center"
                onClick={() => navigate("/register")}
              >
                Register
              </Button>
            </div>
          </div>
          <div className="w-full border-t border-dark-gray pt-5">
            <Button
              fullRound
              hideShadow
              color="black"
              className="w-full justify-center"
              onClick={() => navigate("/coworking-spaces")}
            >
              Browse Spaces
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Logged-in Personal Profile Page (from getMe)
  return (
    <div className="w-full min-h-[calc(100dvh-8rem)] px-6 py-8 flex flex-col items-center justify-center gap-6">
      {/* Personal Information Card */}
      <section className="w-full max-w-3xl bg-white rounded-card border border-dark-pink p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-dark-gray pb-4">
          <div>
            <h1 className="text-h1 font-bold text-dark-pink">{user.name}</h1>
            <span className="inline-block mt-1 px-3 py-0.5 rounded-full text-xs font-semibold uppercase bg-light-pink text-dark-pink border border-primary-pink">
              {user.role || "user"}
            </span>
          </div>

          <Button fullRound hideShadow color="white" onClick={handleLogout}>
            Logout
          </Button>
        </div>

        {/* Account Details */}
        <div className="flex flex-col gap-3 text-h3">
          <p>
            <span className="font-semibold">Email: </span>
            <span className="font-normal text-dark-pink">{user.email}</span>
          </p>

          <p>
            <span className="font-semibold">Telephone: </span>
            <span className="font-normal text-dark-pink">
              {user.telephoneNumber || "—"}
            </span>
          </p>

          {user.createdAt && (
            <p>
              <span className="font-semibold">Member Since: </span>
              <span className="font-normal text-dark-pink">
                {new Date(user.createdAt).toLocaleDateString()}
              </span>
            </p>
          )}
        </div>

        {/* LINE Account Integration */}
        <div className="border-t border-dark-gray pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-h3 font-semibold text-black">
              LINE Notifications
            </h2>
            <p className="text-small text-black/70">
              {isLineLinked
                ? "Your LINE account is connected for reservation updates."
                : "Generate a one-time code to link your LINE account."}
            </p>
          </div>

          {isLineLinked ? (
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-small font-semibold bg-light-pink text-dark-pink border border-dark-pink self-start sm:self-center">
              <span className="w-2.5 h-2.5 rounded-full bg-dark-pink" />
              LINE Linked
            </span>
          ) : (
            <div className="flex items-center gap-3">
              {lineCode && (
                <span className="text-h3 font-bold text-dark-pink tracking-wider bg-light-pink border border-primary-pink px-4 py-1.5 rounded-button">
                  {lineCode}
                </span>
              )}
              <Button
                fullRound
                hideShadow
                disabled={isGeneratingLine}
                onClick={handleCreateLinkCode}
              >
                {isGeneratingLine ? "Generating..." : "Get LINE Code"}
              </Button>
            </div>
          )}
        </div>

        {lineError && <p className="text-small text-red">{lineError}</p>}

        {/* Quick Navigation */}
        <div className="border-t border-dark-gray pt-5 w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Button
            fullRound
            hideShadow
            className="w-full justify-center"
            onClick={() => navigate("/coworking-spaces")}
          >
            Browse Co-working Spaces
          </Button>
          <Button
            fullRound
            hideShadow
            color="white"
            className="w-full justify-center"
            onClick={() => navigate("/reservations")}
          >
            My Reservations
          </Button>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
