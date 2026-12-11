import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router";
import { api } from "../../api/client";
import type { DemoReportResult } from "../../api/types";
import { useAuth } from "../../context/auth";
import { useApi } from "../../hooks/useApi";
import { useClan } from "../../hooks/useClan";
import { useLocalPhoto } from "../../hooks/useLocalPhoto";
import { shrinkPhoto } from "../../lib/photos";
import { reportErrorMessage } from "../../lib/reportErrors";
import type { Spot } from "../../lib/spot";
import { Button } from "../Button";
import { ClanPills } from "../ClanPills";
import { Stepper } from "../Stepper";
import { LocationPicker } from "./LocationPicker";
import { PhotoPicker } from "./PhotoPicker";
import { VerdictCard } from "./VerdictCard";
import "./BrowserReport.css";

const STEPS = ["Place", "Photo", "Clan"];
const QUESTIONS = ["Where is it?", "What does it look like?", "Who gets the points?"];
const LAST = STEPS.length - 1;

interface Filed {
  result: DemoReportResult;
  spot: Spot;
  earnedPoints?: number;
}

/**
 * "Try it in your browser": the same pipeline as a WhatsApp report (location,
 * photo, AI check, hotspot), for visitors who don't want to set up WhatsApp.
 */
export function BrowserReport() {
  const { user, setPoints } = useAuth();
  const location = useLocation();
  const faculties = useApi((signal) => api.faculties(signal));
  const { clan: ownClan } = useClan();
  const [step, setStep] = useState(0);
  const [spot, setSpot] = useState<Spot | null>(null);
  const [photo, setPhoto] = useLocalPhoto();
  const [clan, setClan] = useState(ownClan);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filed, setFiled] = useState<Filed | null>(null);

  // Each step replaces the one before, so focus moves along to its question.
  const question = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    question.current?.focus();
  }, [step]);

  const done = !spot ? 0 : !photo ? 1 : LAST;
  // Without a clan in the report, the backend credits the account's own.
  const accountClan = user?.facultyShortCode;
  const clanName = faculties.data?.find((f) => f.shortCode === clan)?.name ?? clan;

  const goTo = (next: number) => {
    setError(null);
    setStep(next);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (step < LAST) {
      if (step < done) goTo(step + 1);
      return;
    }
    if (!spot || !photo) return;
    setSending(true);
    setError(null);
    try {
      const result = await api.submitDemoReport({
        photo: await shrinkPhoto(photo.file),
        lat: spot[0],
        lng: spot[1],
        clan,
      });
      setFiled({ result, spot, earnedPoints: await refreshPoints() });
    } catch (err) {
      setError(reportErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  /** A logged-in reporter's new balance, and what this report added to it. */
  const refreshPoints = async (): Promise<number | undefined> => {
    if (!user) return undefined;
    try {
      const fresh = await api.me();
      setPoints(fresh.points);
      return fresh.points - user.points;
    } catch {
      return undefined;
    }
  };

  const reset = () => {
    setFiled(null);
    setPhoto(null);
    setSpot(null);
    setStep(0);
  };

  if (filed) return <VerdictCard {...filed} clan={clanName} onAnother={reset} />;

  return (
    <form className="browser-report" onSubmit={(e) => void submit(e)}>
      <Stepper steps={STEPS} current={step} done={done} onGoTo={goTo} />

      <h2 className="report-question" ref={question} tabIndex={-1}>
        {QUESTIONS[step]}
      </h2>

      {step === 0 && <LocationPicker value={spot} onChange={setSpot} />}
      {step === 1 && <PhotoPicker photo={photo} onPick={setPhoto} />}
      {step === LAST && (
        <>
          <p className="report-choice" role="status">
            {clanName ? `The points go to ${clanName}.` : "No clan gets the points."}
          </p>
          <ClanPills
            label="Clan"
            faculties={faculties.error ? [] : faculties.data}
            selected={clan}
            onSelect={(code) => setClan(code ?? accountClan)}
            noneLabel={accountClan ? undefined : "No clan"}
          />
        </>
      )}

      {error && (
        <div role="alert" className="form-error">
          {error}
        </div>
      )}

      <div className="report-actions">
        {step > 0 && (
          <Button variant="secondary" disabled={sending} onClick={() => goTo(step - 1)}>
            Back
          </Button>
        )}
        <Button type="submit" className="report-next" loading={sending} disabled={step < LAST && step >= done}>
          {step < LAST ? "Continue" : sending ? "Checking your photo…" : "Send report"}
        </Button>
      </div>

      {/* Only before anything is filled in: leaving to log in starts the form over. */}
      {step === 0 && !user && (
        <p className="muted report-hint">
          <Link to="/login" state={{ from: location }}>Log in first</Link> to earn points of your own.
        </p>
      )}
    </form>
  );
}
