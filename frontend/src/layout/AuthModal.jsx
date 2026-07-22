import React, { useState } from "react";
const AuthModal = (props) => {
  console.log("Props:", props);

  const {
    isOpen,
    type,
    closeModal,
    fullName,
    email,
    password,
    error,
    loading,
    onFullNameChange,
    onEmailChange,
    onPasswordChange,
    onSubmit,
  } = props;

  const [showPassword, setShowPassword] = useState(false);

  if (!isOpen) return null;

  return (
    <>

      <div
        className="fixed inset-0 z-[200] flex items-center justify-center bg-white backdrop-blur-sm p-6"
      >
        <h1 className="m-5 text-lg font-semibold text-left text-red-600"> Welcome to our page let start a new journey of learning </h1>
        <div
          className="relative w-full max-w-md p-8 bg-white shadow-2xl rounded-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close */}
          <button
            onClick={closeModal}
            className="absolute w-8 h-8 text-gray-500 border rounded-full top-4 right-4 hover:bg-red-100 hover:text-red-500"
          >
            ✕
          </button>

          <h2 className="mb-1 text-2xl font-bold text-gray-800">
            {type === "login" ? "Welcome back" : "Create Account"}
          </h2>

          <p className="mb-6 text-sm text-gray-500">
            {type === "login"
              ? "Sign in to continue."
              : "Create your account to continue."}
          </p>

          {error && (
            <div className="p-3 mb-4 text-sm text-red-600 border border-red-200 rounded-lg bg-red-50">
              {error}
            </div>
          )}

          {/* REGISTER */}
          {type === "register" && (
            <div className="mb-4">
              <label className="text-xs font-medium text-gray-700">
                Full Name
              </label>

              <input
                type="text"
                value={fullName}
                onChange={onFullNameChange}
                placeholder="John Doe"
                className="w-full p-3 mt-1 text-black border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>
          )}

          {/* EMAIL */}

          <div className="mb-4">
            <label className="text-xs font-medium text-gray-700">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={onEmailChange}
              placeholder="you@example.com"
              className="w-full p-3 mt-1 text-black border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </div>

          {/* PASSWORD */}

          <div className="mb-6">
            <label className="text-xs font-medium text-gray-700">
              Password
            </label>

            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={onPasswordChange}
              onKeyDown={(e) => {
                if (e.key === "Enter") onSubmit();
              }}
              placeholder={
                type === "login"
                  ? "Enter your password"
                  : "Create a password"
              }
              className="w-full p-3 mt-1 text-black border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </div>
          {/* SUBMIT BUTTON */}
          <button
            onClick={() => {
              console.log("Button clicked");
              console.log({
                onSubmit,
                email,
                password,
              }); onSubmit?.();
            }}
            disabled={loading}
            className="w-full py-3 font-semibold text-white rounded-lg bg-sky-500 hover:bg-sky-600 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading
              ? type === "login"
                ? "Signing in..."
                : "Creating account..."
              : type === "login"
                ? "Sign In"
                : "Create Account"}
          </button>
        </div>
      </div >
    </>

  );
};

export default AuthModal;