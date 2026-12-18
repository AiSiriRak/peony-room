import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { Button } from "../../components/Button";
import { TextInput } from "../../components/TextInput";

import { useAuth } from "../../features/auth";

function RegisterPage() {
  const navigate = useNavigate();
  const { register, isAuthenticated, isLoading } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [telephoneNumber, setTelephoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorText, setErrorText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorText("");

    if (!name.trim() || !email.trim() || !telephoneNumber.trim() || !password) {
      setErrorText("Please fill in all required fields.");
      return;
    }

    if (password.length < 6) {
      setErrorText("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorText("Passwords do not match.");
      return;
    }

    try {
      setIsSubmitting(true);
      await register({
        name: name.trim(),
        email: email.trim(),
        telephoneNumber: telephoneNumber.trim(),
        password,
      });
      navigate("/");
    } catch (error) {
      setErrorText(
        error?.response?.data?.message ||
          error?.message ||
          "Registration failed."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full min-h-[calc(100dvh-5rem)] flex justify-center items-center px-6 py-8">
      <form
        onSubmit={handleRegister}
        className="w-full max-w-xl bg-white rounded-card border border-dark-pink p-8 sm:p-10 flex flex-col items-center gap-5"
      >
        <h1 className="text-h1 font-bold text-dark-pink text-center sm:whitespace-nowrap">
          Create Account
        </h1>

        <TextInput
          value={name}
          onChange={setName}
          placeholder="Full Name"
          className="w-full"
        />

        <TextInput
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="Email"
          className="w-full"
        />

        <TextInput
          type="tel"
          value={telephoneNumber}
          onChange={setTelephoneNumber}
          placeholder="Telephone Number (e.g. 0812345678)"
          className="w-full"
        />

        <TextInput
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="Password (min 6 characters)"
          className="w-full"
        />

        <TextInput
          type="password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="Confirm Password"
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
          {isSubmitting ? "Creating account..." : "Register"}
        </Button>

        <p className="text-small text-black/75">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-dark-pink font-semibold hover:underline"
          >
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}

export default RegisterPage;
