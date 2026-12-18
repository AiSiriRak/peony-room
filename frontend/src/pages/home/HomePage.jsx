import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../components/Button";

import { useAuth } from "../../features/auth";
import { createLinkCode, getAddLineLink } from "../../features/line";

function HomePage() {
  const navigate = useNavigate();
  const { user, isLoading, logout, refreshUser } = useAuth();

  const [addFriendUrl, setAddFriendUrl] = useState("");
  const [qrCodeImage, setQrCodeImage] = useState("");
  const [lineCode, setLineCode] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);
  const [lineError, setLineError] = useState("");
  const [isGeneratingLine, setIsGeneratingLine] = useState(false);
  const [isCheckingLine, setIsCheckingLine] = useState(false);

  const isLineLinked = Boolean(user?.lineUserId);

  useEffect(() => {
    if (!user || isLineLinked) return;

    let isMounted = true;
    const fetchAddFriendLink = async () => {
      try {
        const response = await getAddLineLink();
        if (!isMounted) return;

        const url = response?.link || response?.data?.link || "";
        setAddFriendUrl(url);

        if (url) {
          setQrCodeImage(
            `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
              url
            )}`
          );
        }
      } catch (err) {
        console.error("Failed to fetch LINE add-friend link:", err);
      }
    };

    fetchAddFriendLink();
    return () => {
      isMounted = false;
    };
  }, [user, isLineLinked]);

  // Re-check user profile when returning from LINE app so lineUserId updates automatically
  useEffect(() => {
    if (!user || isLineLinked || !refreshUser) return;

    const handleFocus = () => {
      refreshUser().catch(() => {});
    };

    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [user, isLineLinked, refreshUser]);

  const handleCreateLinkCode = async () => {
    try {
      setLineError("");
      setCopiedCode(false);
      setIsGeneratingLine(true);
      const response = await createLinkCode();
      setLineCode(response?.code || response?.data?.code || "");
    } catch (error) {
      setLineError(
        error?.response?.data?.message || "Failed to generate LINE link code."
      );
    } finally {
      setIsGeneratingLine(false);
    }
  };

  const handleCopyCode = async () => {
    if (!lineCode) return;
    try {
      await navigator.clipboard.writeText(`link ${lineCode}`);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setLineError(
        "Could not copy automatically. Please copy the command manually."
      );
    }
  };

  const handleCheckLineStatus = async () => {
    if (!refreshUser) return;
    try {
      setLineError("");
      setIsCheckingLine(true);
      await refreshUser();
    } catch {
      setLineError("Could not refresh LINE status. Please try again.");
    } finally {
      setIsCheckingLine(false);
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
                {new Date(user.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </p>
          )}
        </div>

        {/* LINE Account Integration */}
        <div className="border-t border-dark-gray pt-5 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-h3 font-semibold text-black">
                LINE Notifications
              </h2>
              <p className="text-small text-black/70">
                {isLineLinked
                  ? "Your LINE account is connected for reservation and invitation alerts."
                  : "Connect your LINE account in two quick steps to receive instant updates."}
              </p>
            </div>

            {isLineLinked ? (
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-small font-semibold bg-light-pink text-dark-pink border border-dark-pink self-start sm:self-center shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-dark-pink" />
                LINE Linked
              </span>
            ) : (
              lineCode &&
              refreshUser && (
                <Button
                  type="button"
                  fullRound
                  hideShadow
                  color="white"
                  disabled={isCheckingLine}
                  className="self-start sm:self-center shrink-0 whitespace-nowrap"
                  onClick={handleCheckLineStatus}
                >
                  {isCheckingLine ? "Checking..." : "Refresh Status"}
                </Button>
              )
            )}
          </div>

          {/* 2-Step Onboarding Box when Unlinked */}
          {!isLineLinked && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Step 1: Add Official Account as Friend */}
              <div className="rounded-card border border-dark-pink/40 bg-light-pink/40 p-4 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold uppercase tracking-wide text-dark-pink">
                      Step 1
                    </span>
                    <h3 className="text-body font-semibold text-black">
                      Add Peony Room on LINE
                    </h3>
                    <p className="text-small text-black/70">
                      Scan the QR code on desktop or tap the button on mobile to
                      add our LINE Official Account.
                    </p>
                  </div>

                  {qrCodeImage && (
                    <img
                      src={qrCodeImage}
                      alt="Peony Room LINE QR Code"
                      className="w-24 h-24 rounded-button border border-dark-pink bg-white p-1 shrink-0 object-contain"
                    />
                  )}
                </div>

                {addFriendUrl && (
                  <a
                    href={addFriendUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full"
                  >
                    <Button
                      type="button"
                      fullRound
                      hideShadow
                      color="white"
                      className="w-full justify-center whitespace-nowrap"
                    >
                      Open LINE Official Account
                    </Button>
                  </a>
                )}
              </div>

              {/* Step 2: Generate & Copy One-Time Link Code */}
              <div className="rounded-card border border-dark-pink/40 bg-light-pink/40 p-4 flex flex-col justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold uppercase tracking-wide text-dark-pink">
                    Step 2
                  </span>
                  <h3 className="text-body font-semibold text-black">
                    Send Link Command in Chat
                  </h3>
                  <p className="text-small text-black/70">
                    Generate your code, then reply in the LINE chat with{" "}
                    <span className="font-semibold text-dark-pink">
                      link {"<code>"}
                    </span>{" "}
                    (e.g.,{" "}
                    <span className="font-mono text-black">link 123456</span>).
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  {lineCode && (
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      title="Click to copy command"
                      className="w-full flex items-center justify-between px-4 py-2 rounded-button bg-white border border-dark-pink hover:bg-light-pink transition cursor-pointer"
                    >
                      <span className="text-h3 font-bold text-dark-pink tracking-wide">
                        link {lineCode}
                      </span>
                      <span className="text-xs font-semibold text-dark-pink shrink-0 ml-2">
                        {copiedCode ? "Copied!" : "Click to Copy"}
                      </span>
                    </button>
                  )}

                  <Button
                    type="button"
                    fullRound
                    hideShadow
                    disabled={isGeneratingLine}
                    className="w-full justify-center whitespace-nowrap"
                    onClick={handleCreateLinkCode}
                  >
                    {isGeneratingLine
                      ? "Generating..."
                      : lineCode
                        ? "Generate New Code"
                        : "Generate Link Code"}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {lineError && <p className="text-small text-red">{lineError}</p>}
        </div>

        {/* Quick Navigation */}
        <div className="border-t border-dark-gray pt-5 w-full grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Button
            fullRound
            hideShadow
            className="w-full justify-center whitespace-nowrap"
            onClick={() => navigate("/coworking-spaces")}
          >
            Browse Spaces
          </Button>
          <Button
            fullRound
            hideShadow
            color="white"
            className="w-full justify-center whitespace-nowrap"
            onClick={() => navigate("/reservations")}
          >
            My Reservations
          </Button>
          <Button
            fullRound
            hideShadow
            color="white"
            className="w-full justify-center whitespace-nowrap"
            onClick={() => navigate("/invitations")}
          >
            My Invitations
          </Button>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
