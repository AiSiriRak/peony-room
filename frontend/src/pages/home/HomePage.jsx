import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../components/Button";
import { TextInput } from "../../components/TextInput";
import { getMe } from "../../features/auth";
import { getLineLink } from "../../features/line";

function HomePage() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [coSpaceId, setCoSpaceId] = useState("");
  const [link, setLink] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadUserAndData() {
      try {
        const accountData = await getMe();
        if (isMounted) setUser(accountData);
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    }

    loadUserAndData();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleGetLineLink = async () => {
    try {
      const response = await getLineLink();
      setLink(response.code);
    } catch (error) {
      console.error("Error getting LINE link:", error);
    }
  };

  const handleGoToSpace = () => {
    const trimmedId = coSpaceId.trim();
    if (trimmedId) {
      navigate(`/coworking-spaces/${trimmedId}`);
    }
  };

  return (
    <div className="w-full min-h-[calc(100dvh-8rem)] flex items-center justify-center px-6 py-8">
      <div className="w-full max-w-xl bg-white rounded-card shadow-card p-8 flex flex-col items-center gap-6">
        {/* User Profile Section */}
        {user ? (
          <div className="w-full text-center border-b border-dark-gray pb-5">
            <h1 className="text-h2 font-bold text-dark-pink">
              Welcome, {user.name}
            </h1>
            <p className="text-body text-black/80">{user.email}</p>
          </div>
        ) : (
          <div className="w-full text-center border-b border-dark-gray pb-5">
            <h1 className="text-h2 font-bold text-dark-pink">
              CoSpace Reservation
            </h1>
            <p className="text-body text-black/80">
              Browse or jump directly to a coworking space
            </p>
          </div>
        )}

        {/* LINE Account Link Section (Logged-in users) */}
        {user && (
          <div className="w-full flex flex-col items-center gap-2 border-b border-dark-gray pb-5">
            <Button fullRound hideShadow onClick={handleGetLineLink}>
              Get LINE Link
            </Button>
            {link && (
              <p className="text-h3 font-semibold text-dark-pink tracking-wider bg-light-pink px-4 py-1 rounded-button">
                {link}
              </p>
            )}
          </div>
        )}

        {/* Quick Coworking Space Lookup */}
        <div className="w-full flex flex-col items-center gap-3">
          <p className="text-body font-medium text-black">
            Go to Coworking Space Details
          </p>
          <TextInput
            value={coSpaceId}
            onChange={setCoSpaceId}
            placeholder="Enter co-space ID"
            className="w-full max-w-sm"
          />
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Button fullRound hideShadow onClick={handleGoToSpace}>
              View Space Details
            </Button>
            <Button
              fullRound
              hideShadow
              onClick={() => navigate("/coworking-spaces")}
            >
              Browse All Spaces
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
