import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { Button } from "../../components/Button";
import { TextInput } from "../../components/TextInput";

import { useAuth } from "../../features/auth";

function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated, isLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorText, setErrorText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorText("");

    if (!email.trim() || !password) {
      setErrorText("Please enter both email and password.");
      return;
    }

    try {
      setIsSubmitting(true);
      await login(email.trim(), password);
      navigate("/");
    } catch (error) {
      setErrorText(
        error?.response?.data?.message || error?.message || "Login failed."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full min-h-[calc(100dvh-5rem)] flex justify-center items-center px-6 py-8">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-xl bg-white rounded-card border border-dark-pink p-8 sm:p-10 flex flex-col items-center gap-5"
      >
        <h1 className="text-h1 font-bold text-dark-pink text-center sm:whitespace-nowrap">
          Login to Peony Room
        </h1>

        <TextInput
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="Email"
          className="w-full"
        />

        <TextInput
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="Password"
          className="w-full"
        />

        {errorText && (
          <p className="text-small text-red text-center">{errorText}</p>
        )}

        <Button
          type="submit"
          fullRound
          hideShadow
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </Button>

        <p className="text-small text-black/75">
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="text-dark-pink font-semibold hover:underline"
          >
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}

export default LoginPage;
