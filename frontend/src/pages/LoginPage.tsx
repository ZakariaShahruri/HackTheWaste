import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/auth";
import { errorMessage, isApiError } from "../api/http";
import { AuthCard } from "../components/AuthCard";
import { Button } from "../components/Button";
import { TextField } from "../components/Field";

/** Public demo account seeded by the backend (leuvengo.demo.*). */
const DEMO_CREW = { email: "crew@leuvengo.demo", password: "cleanleuven" };

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? "/student";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  function fillDemoCrew() {
    setEmail(DEMO_CREW.email);
    setPassword(DEMO_CREW.password);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(isApiError(err, 401) ? "Invalid email or password" : errorMessage(err, "Login failed"));
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to your Leuven Go account"
      footer={
        <>
          No account yet? <Link to="/signup">Sign up</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="form-grid">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && (
          <div role="alert" className="form-error">
            {error}
          </div>
        )}

        <Button type="submit" block loading={loading}>
          {loading ? "Logging in…" : "Log in"}
        </Button>
      </form>

      <div className="demo-login-hint">
        <strong>Trying the demo?</strong> Log in as a city crew with{" "}
        <code>{DEMO_CREW.email}</code> / <code>{DEMO_CREW.password}</code>{" "}
        <button type="button" className="link-btn" onClick={fillDemoCrew}>
          Fill in
        </button>
      </div>
    </AuthCard>
  );
}
