import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/auth";
import { errorMessage, isApiError } from "../api/http";
import { useApi } from "../hooks/useApi";
import { api } from "../api/client";
import { AuthCard } from "../components/AuthCard";
import { ClanPills } from "../components/ClanPills";
import { Button } from "../components/Button";
import { TextField } from "../components/Field";

export default function SignupPage() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const { data: faculties, error: facultiesError } = useApi((signal) => api.faculties(signal));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  // The mismatch shows once they leave the field or submit, not on every keystroke while typing.
  const [confirmChecked, setConfirmChecked] = useState(false);
  const confirmRef = useRef<HTMLInputElement>(null);
  const [clan, setClan] = useState<string | undefined>(undefined);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setConfirmChecked(true);
      confirmRef.current?.focus();
      return;
    }
    try {
      await register(email, password, clan);
      navigate("/student", { replace: true });
    } catch (err) {
      setError(isApiError(err, 409) ? "Email is already registered" : errorMessage(err, "Sign up failed"));
    }
  }

  const confirmError = confirmChecked && password !== confirm ? "This doesn't match the password above" : null;

  return (
    <AuthCard
      title="Create account"
      subtitle="Join Leuven Go and start earning points for your clan"
      wide
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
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
          hint="At least 8 characters."
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          maxLength={72}
        />
        <TextField
          ref={confirmRef}
          label="Confirm password"
          error={confirmError}
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          onBlur={() => setConfirmChecked(confirm !== "")}
          required
        />

        <div>
          <div className="field-label">
            Clan <span className="muted">(optional, the faculty your reports score for)</span>
          </div>
          <ClanPills label="Clan" faculties={facultiesError ? [] : faculties} selected={clan} onSelect={setClan} />
          {clan && (
            <p className="field-hint">
              Selected: <strong>{faculties?.find((f) => f.shortCode === clan)?.name}</strong>
            </p>
          )}
        </div>

        <fieldset className="consent">
          <legend className="consent-title">Data consent</legend>
          <ul className="consent-list">
            <li>Your <strong>email and clan</strong> are stored to personalise your experience and credit your reports to the right team.</li>
            <li>Reports you submit (location, photos) are <strong>publicly visible</strong> in the Leuven Go feed and shared with Leuven city operations.</li>
            <li>Submitted photos are <strong>analysed by AI</strong> (Google Gemini) to generate a cleanliness score.</li>
            <li>Anonymised data may be used for <strong>research and predictive mapping</strong> to improve city cleanliness.</li>
            <li>You can request deletion of your account and data at any time.</li>
          </ul>
          <label className="consent-check">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>I have read and agree to the data use described above.</span>
          </label>
        </fieldset>

        {error && (
          <div role="alert" className="form-error">
            {error}
          </div>
        )}

        <Button type="submit" block loading={loading} disabled={!consent}>
          {loading ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}
