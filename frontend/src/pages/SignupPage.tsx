import { CircleAlert } from "lucide-react";
import { useId, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/auth";
import { errorMessage, isApiError } from "../api/http";
import { useApi } from "../hooks/useApi";
import { api } from "../api/client";
import { AuthCard } from "../components/AuthCard";
import { ClanPills } from "../components/ClanPills";
import { Button } from "../components/Button";
import { TextField } from "../components/Field";
import { useFieldCheck, validateAll } from "../hooks/useFieldCheck";
import { MIN_PASSWORD, checkEmail, checkNewPassword } from "../lib/validation";

const checkConsent = (agreed: boolean) => (agreed ? null : "Agree to the data use to create your account");

export default function SignupPage() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const { data: faculties, error: facultiesError } = useApi((signal) => api.faculties(signal));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [clan, setClan] = useState<string | undefined>(undefined);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const emailCheck = useFieldCheck(email, checkEmail);
  const passwordCheck = useFieldCheck(password, checkNewPassword);
  const confirmCheck = useFieldCheck(confirm, (value) => {
    if (!value) return "Enter the password again";
    return value === password ? null : "This doesn't match the password above";
  });
  const consentCheck = useFieldCheck(consent, checkConsent);
  const { ref: consentRef, error: consentError } = consentCheck.field;
  const consentErrorId = useId();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!validateAll(emailCheck, passwordCheck, confirmCheck, consentCheck)) return;
    try {
      await register(email, password, clan);
      navigate("/student", { replace: true });
    } catch (err) {
      setError(isApiError(err, 409) ? "Email is already registered" : errorMessage(err, "Sign up failed"));
    }
  }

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
          hint={`At least ${MIN_PASSWORD} characters.`}
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={MIN_PASSWORD}
          maxLength={72}
        />
        <TextField
          {...confirmCheck.field}
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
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
            <input
              ref={consentRef}
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              aria-invalid={consentError ? true : undefined}
              aria-describedby={consentError ? consentErrorId : undefined}
              required
            />
            <span>I have read and agree to the data use described above.</span>
          </label>
          {consentError && (
            <p id={consentErrorId} className="field-error">
              <CircleAlert size={14} aria-hidden />
              {consentError}
            </p>
          )}
        </fieldset>

        {error && (
          <div role="alert" className="form-error">
            {error}
          </div>
        )}

        <Button type="submit" block loading={loading}>
          {loading ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}
