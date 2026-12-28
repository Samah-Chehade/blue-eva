import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navigation() {
  const { user, logout } = useAuth();

  return (
    <header className="site-header">
      <div className="bar">
        <Link to="/" className="logo">
          Blue Eva
        </Link>

        <nav>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/collection">Collection</Link>
          <Link to="/contact">Contact</Link>

          {user ? (
            <button className="navbtn" onClick={logout}>
              Logout ({user.name})
            </button>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navigation;
