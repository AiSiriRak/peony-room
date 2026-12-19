import { useState } from "react";

import hideIcon from "../assets/images/Hide.svg";
import showIcon from "../assets/images/Show.svg";

export function TextInput({
  value,
  onChange,
  type = "text",
  className = "",
  multiline = false,
  borderWeight = "border-2",
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;

  const commonClasses = `
    ${borderWeight} rounded-full border-black px-5 py-3 text-subtle focus:outline-none focus:ring-0
    ${className}
  `;

  if (multiline) {
    return (
      <textarea
        {...props}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`resize-none ${commonClasses}`}
      />
    );
  }

  if (isPassword) {
    return (
      <div className={`relative flex items-center ${className}`}>
        <input
          {...props}
          type={resolvedType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full ${borderWeight} rounded-full border-black px-5 py-3 pr-12 text-subtle focus:outline-none focus:ring-0`}
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          className="absolute right-4 flex items-center justify-center cursor-pointer hover:opacity-75 transition-opacity"
        >
          <img
            src={showPassword ? hideIcon : showIcon}
            alt=""
            className="w-5 h-5 object-contain"
          />
        </button>
      </div>
    );
  }

  return (
    <input
      {...props}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={commonClasses}
    />
  );
}
