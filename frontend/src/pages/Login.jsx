import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser, getErrorMessage } from "../api";
import { useAuth } from "../context/AuthContext";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Blue Eva | Login";
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    let validationErrors = {};
    if (email.trim() === "") validationErrors.email = "Email is required";
    else if (!email.includes("@")) validationErrors.email = "Enter valid email";
    if (password === "") validationErrors.password = "Password is required";

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      const response = await loginUser({ email: email.trim(), password });
      login(response.data.user, response.data.token);
      navigate("/");
    } catch (error) {
      setErrors({});
      setServerError(getErrorMessage(error, "Login failed."));
    }
  };

  return (
    <div className="wrap">
      <div className="pagehead">
        <span className="eyebrow">Account</span>
        <h1>Welcome back.</h1>
        <p>Log in to your Blue Eva account.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="le">Email</label>
          <input id="le" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          {errors.email && <p className="err">{errors.email}</p>}
        </div>

        <div className="field">
          <label htmlFor="lp">Password</label>
          <input id="lp" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {errors.password && <p className="err">{errors.password}</p>}
        </div>

        <button className="btn" type="submit">Log in</button>
        {serverError && <p className="err">{serverError}</p>}
        <p className="auth-note">
          No account yet? <Link to="/signup">Sign up</Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
