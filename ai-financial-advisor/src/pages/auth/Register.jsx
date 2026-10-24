import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaRupeeSign,
} from "react-icons/fa";

import "../../styles/register.css";

function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !formData.fullName ||
      !formData.email ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "http://localhost:8080/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.fullName,
            email: formData.email.trim(),
            password: formData.password,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Registration failed");
      }

      const user = await response.json();

      console.log("Registration successful:", user);

      alert("Registration successful! Please login.");

      navigate("/login");

    } catch (error) {
      console.error("Registration error:", error);

      setError(
        "Registration failed. Please check backend or try another email."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">

      {/* Background Decorations */}
      <div className="register-circle register-circle-left"></div>
      <div className="register-circle register-circle-right"></div>

      {/* Header */}
      <div className="register-header">

        <div className="register-logo">
          <FaRupeeSign />
        </div>

        <h1>AI Financial Advisor</h1>

        <p>Take control of your money.</p>
        <p>Build a better financial future.</p>

      </div>

      {/* Registration Card */}
      <div className="register-card">

        <h2>Create Account 🚀</h2>

        <p className="register-subtitle">
          Start your journey toward smarter financial decisions
        </p>

        <form onSubmit={handleSubmit}>

          {/* Full Name */}
          <div className="form-group">

            <label>Full Name</label>

            <div className="input-wrapper">

              <FaUser className="input-icon" />

              <input
                type="text"
                name="fullName"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
                required
              />

            </div>

          </div>

          {/* Email */}
          <div className="form-group">

            <label>Email Address</label>

            <div className="input-wrapper">

              <FaEnvelope className="input-icon" />

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />

            </div>

          </div>

          {/* Password */}
          <div className="form-group">

            <label>Password</label>

            <div className="input-wrapper">

              <FaLock className="input-icon" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>

            </div>

          </div>

          {/* Confirm Password */}
          <div className="form-group">

            <label>Confirm Password</label>

            <div className="input-wrapper">

              <FaLock className="input-icon" />

              <input
                type={
                  showConfirmPassword ? "text" : "password"
                }
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowConfirmPassword(
                    !showConfirmPassword
                  )
                }
              >
                {showConfirmPassword
                  ? <FaEyeSlash />
                  : <FaEye />}
              </button>

            </div>

          </div>

          {/* Error */}
          {error && (
            <div className="register-error">
              {error}
            </div>
          )}

          {/* Register Button */}
          <button
            type="submit"
            className="register-button"
            disabled={loading}
          >
            {loading
              ? "Creating Account..."
              : "Create Account →"}
          </button>

        </form>

        {/* Login Link */}
        <div className="login-link">

          Already have an account?

          <Link to="/login">
            Login
          </Link>

        </div>

      </div>

    </div>
  );
}

export default Register;