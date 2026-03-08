import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "./App";

const initialForm = {
  name: "",
  gmail: "",
  password: "",
  referralCode: "",
};

const ADMIN_EMAIL = "admin@land.com";
const ADMIN_PASSWORD = "admin123";

function AuthPage() {
  const navigate = useNavigate();
  const { referralCode, onAuthSuccess } = useContext(AuthContext);
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [isAdminLogin, setIsAdminLogin] = useState(false);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!form.gmail || !form.password || !form.referralCode) {
      setError("Gmail, password and referral code are required.");
      return;
    }

    if (form.referralCode !== referralCode) {
      setError("Invalid referral code.");
      return;
    }

    // Admin login flow
    if (isLogin && isAdminLogin) {
      if (form.gmail !== ADMIN_EMAIL || form.password !== ADMIN_PASSWORD) {
        setError("Invalid admin credentials.");
        return;
      }
      const adminUser = {
        name: "Admin",
        gmail: form.gmail,
        role: "admin",
      };
      onAuthSuccess(adminUser, false);
      navigate("/admin");
      return;
    }

    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const existingUser = users.find((u) => u.gmail === form.gmail);

    if (isLogin) {
      if (!existingUser || existingUser.password !== form.password) {
        setError("Invalid credentials.");
        return;
      }
      const loginUser = { ...existingUser, role: existingUser.role || "user" };
      onAuthSuccess(loginUser, false);
      navigate("/dashboard");
    } else {
      if (existingUser) {
        setError("User already exists. Please log in.");
        return;
      }
      if (!form.name) {
        setError("Name is required for signup.");
        return;
      }

      const newUser = {
        name: form.name,
        gmail: form.gmail,
        password: form.password,
        role: "user",
      };
      const updatedUsers = [...users, newUser];
      localStorage.setItem("users", JSON.stringify(updatedUsers));
      onAuthSuccess(newUser, true); // first time, give $10 bonus
      navigate("/dashboard");
    }
  };

  const toggleMode = () => {
    setIsLogin((m) => !m);
    setForm(initialForm);
    setError("");
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>{isLogin ? "Login" : "Sign Up"}</h1>
        <p className="subtitle">
          Use referral code <strong>{referralCode}</strong> to access.
        </p>
        <form onSubmit={handleSubmit} className="auth-form">
          {isLogin && (
            <div className="field">
              <label>
                <input
                  type="checkbox"
                  checked={isAdminLogin}
                  onChange={(e) => setIsAdminLogin(e.target.checked)}
                />{" "}
                Login as admin
              </label>
            </div>
          )}
          {!isLogin && (
            <div className="field">
              <label>Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your name"
              />
            </div>
          )}
          <div className="field">
            <label>Gmail</label>
            <input
              type="email"
              name="gmail"
              value={form.gmail}
              onChange={handleChange}
              placeholder="you@gmail.com"
            />
          </div>
          <div className="field">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="********"
            />
          </div>
          <div className="field">
            <label>Referral Code</label>
            <input
              type="text"
              name="referralCode"
              value={form.referralCode}
              onChange={handleChange}
              placeholder="REF123"
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button type="submit" className="primary-btn">
            {isLogin ? "Login" : "Sign Up"}
          </button>
        </form>
        <button className="link-btn" onClick={toggleMode}>
          {isLogin
            ? "Don't have an account? Sign up"
            : "Already have an account? Login"}
        </button>
      </div>
    </div>
  );
}

export default AuthPage;

