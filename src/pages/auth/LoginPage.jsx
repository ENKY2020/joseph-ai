import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { LogIn, Sparkles } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import "./LoginPage.css";

function LoginPage() {
  const { user, isAuthenticated, authLoading, authError, loginWithGoogle, logout } =
    useAuth();

  const location = useLocation();
  const from = location.state?.from?.pathname || "/dashboard";

  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleGoogleLogin() {
    try {
      setIsLoggingIn(true);
      await loginWithGoogle();
    } catch (error) {
      console.error("Joseph AI login failed:", error);
      setIsLoggingIn(false);
    }
  }

  async function handleLogout() {
    try {
      setIsLoggingOut(true);
      await logout();
      window.location.href = "/login";
    } catch (error) {
      console.error("Joseph AI logout failed:", error);
      setIsLoggingOut(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-shell">
        <div className="login-left">
          <div className="login-brand">
            <div className="brand-mark">J</div>
            <div>
              <h1>JOSEPH AI</h1>
              <p>Banking The Unbanked MSMEs</p>
            </div>
          </div>

          <div className="login-copy">
            <span className="login-pill">
              <Sparkles size={15} />
              Business School • Savings • SACCO Growth
            </span>

            <h2>Train. Save. Grow Together.</h2>

            <p>
              Join a guided 1-month business school journey, connect with your
              group, track your savings milestones, and prepare for future loan
              eligibility.
            </p>
          </div>

          <div className="login-flow">
            <span>Google Login</span>
            <span>Join Group</span>
            <span>Start Training</span>
          </div>
        </div>

        <div className="login-card">
          <span className="eyebrow">Welcome</span>
          <h3>Continue to Joseph AI</h3>
          <p className="login-card-text">
            Use Gmail to continue securely and keep your member progress linked
            to your account.
          </p>

          {authError && <p className="auth-error">{authError}</p>}

          {isAuthenticated ? (
            <div className="current-session-card">
              <strong>Signed in</strong>
              <span>{user?.email}</span>

              <div className="session-actions">
                <Link to={from}>Go to Dashboard</Link>

                <button type="button" onClick={handleLogout} disabled={isLoggingOut}>
                  {isLoggingOut ? "Signing out..." : "Sign out"}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="google-auth-btn"
              onClick={handleGoogleLogin}
              disabled={authLoading || isLoggingIn}
            >
              <LogIn size={20} />
              {authLoading || isLoggingIn ? "Opening Google..." : "Continue with Google"}
            </button>
          )}

          <p className="login-note">
            Your account helps Joseph AI track group onboarding, training
            progress, savings status, and verification milestones.
          </p>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;