import { Lock } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { errorMessage } from "../api/http";
import { useAuth } from "../context/auth";
import { DEMO_CREW } from "../lib/demoCrew";
import { Button } from "./Button";
import "./CrewOnly.css";

interface Props {
  /** The page's name, shown while it's locked. */
  title: string;
  /** What a crew does there, for visitors who can't see it yet. */
  about: string;
  children: ReactNode;
}

/** A page only city crews can use. Everyone else learns what it is and can open it as the demo crew. */
export function CrewOnly({ title, about, children }: Props) {
  const { user, login, loading } = useAuth();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);

  if (user?.role === "CREW") return <>{children}</>;

  async function openAsDemoCrew() {
    setError(null);
    try {
      await login(DEMO_CREW.email, DEMO_CREW.password);
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return (
    <div className="container">
      <h1 className="page-title">{title}</h1>
      <section className="panel crew-lock">
        <span className="crew-lock-icon">
          <Lock size={24} aria-hidden />
        </span>
        <h2>For cleaning crews</h2>
        <p>{about}</p>
        <p className="muted">
          {user
            ? "You're logged in with a student account. The demo crew account opens this page."
            : "Visiting? The demo crew account opens this page."}
        </p>
        {error && (
          <div role="alert" className="form-error">
            Couldn't log in as the demo crew. {error}
          </div>
        )}
        <Button loading={loading} onClick={() => void openAsDemoCrew()}>
          {loading ? "Logging in…" : user ? "Switch to the demo crew" : "Log in as the demo crew"}
        </Button>
        {!user && (
          <Link to="/login" state={{ from: location }} className="text-link">
            Use another account
          </Link>
        )}
      </section>
    </div>
  );
}
