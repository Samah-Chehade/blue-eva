import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser, getErrorMessage } from "../api";
import { useAuth } from "../context/AuthContext";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Blue Eva | Sign up";
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    let validationErrors = {};
    if (name.trim() === "") validationErrors.name = "Name is required";
    if (email.trim() === "") validationErrors.email = "Email is required";
    else if (!email.includes("@")) validationErrors.email = "Enter valid email";
    if (password.length < 6) validationErrors.password = "Password must be at least 6 characters";
    if (confirm !== password) validationErrors.confirm = "Passwords do not match";

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      const response = await signupUser({ name: name.trim(), email: email.trim(), password });
      // the backend logs the new user in straight away
      login(response.data.user, response.data.token);
      navigate("/");
    } catch (error) {
      setErrors({});
      setServerError(getErrorMessage(error, "Sign up failed."));
    }
  };

  return (
    <div className="wrap">
      <div className="pagehead">
        <span className="eyebrow">Account</span>
        <h1>Create an account.</h1>
        <p>Join Blue Eva to send us messages as a member.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="sn">Name</label>
          <input id="sn" value={name} onChange={(e) => setName(e.target.value)} />
          {errors.name && <p className="err">{errors.name}</p>}
        </div>

        <div className="field">
          <label htmlFor="se">Email</label>
          <input id="se" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          {errors.email && <p className="err">{errors.email}</p>}
        </div>

        <div className="field">
          <label htmlFor="sp">Password</label>
          <input id="sp" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {errors.password && <p className="err">{errors.password}</p>}
        </div>

        <div className="field">
          <label htmlFor="sc">Confirm password</label>
          <input id="sc" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          {errors.confirm && <p className="err">{errors.confirm}</p>}
        </div>

        <button className="btn" type="submit">Create account</button>
        {serverError && <p className="err">{serverError}</p>}
        <p className="auth-note">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}

export default Signup;
