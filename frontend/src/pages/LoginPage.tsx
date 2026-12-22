import { useRef, useState } from "react";
import { Link, useLocation, useNavigate, type Path } from "react-router";
import { useAuth } from "../context/auth";
import { errorMessage, isApiError } from "../api/http";
import type { Role } from "../api/types";
import { AuthCard } from "../components/AuthCard";
import { Button } from "../components/Button";
import { TextField } from "../components/Field";
import { useFieldCheck, validateAll } from "../hooks/useFieldCheck";
import { DEMO_CREW } from "../lib/demoCrew";
import { checkEmail, required } from "../lib/validation";

const checkPassword = required("Enter your password");

/** Where a login with no page to go back to lands: the crew's job is the work orders. */
const homeOf = (role: Role) => (role === "CREW" ? "/pro/operations" : "/student");

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: Partial<Path> } | null)?.from;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const emailCheck = useFieldCheck(email, checkEmail);
  const passwordCheck = useFieldCheck(password, checkPassword);
  const submitRef = useRef<HTMLButtonElement>(null);

  // Fills the form rather than logging straight in, so it's clear which account this is.
  function fillDemoCrew() {
    setEmail(DEMO_CREW.email);
    setPassword(DEMO_CREW.password);
    submitRef.current?.focus();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!validateAll(emailCheck, passwordCheck)) return;
    try {
      const user = await login(email, password);
      navigate(from ?? homeOf(user.role), { replace: true });
    } catch (err) {
      setError(isApiError(err, 401) ? "Wrong email or password. Check both and try again." : errorMessage(err, "Login failed"));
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
      <form onSubmit={handleSubmit} className="form-grid" noValidate>
        <TextField
          {...emailCheck.field}
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <TextField
          {...passwordCheck.field}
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

        <Button ref={submitRef} type="submit" block loading={loading}>
          {loading ? "Logging in…" : "Log in"}
        </Button>
      </form>

      <div className="auth-demo">
        <p>
          <strong>Trying the demo?</strong> The city crew account opens the work orders.
        </p>
        <Button variant="secondary" block onClick={fillDemoCrew}>
          Fill in the demo crew login
        </Button>
      </div>
    </AuthCard>
  );
}
