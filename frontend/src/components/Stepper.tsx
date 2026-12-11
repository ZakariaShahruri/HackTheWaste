import { Check } from "lucide-react";
import "./Stepper.css";

interface Props {
  steps: string[];
  current: number;
  /** How many steps have what they need; those can be gone back to. */
  done: number;
  onGoTo: (step: number) => void;
}

/** Where you are in a form that's filled in one step at a time. */
export function Stepper({ steps, current, done, onGoTo }: Props) {
  return (
    <ol className="stepper">
      {steps.map((label, i) => {
        const complete = i < done && i !== current;
        return (
          <li key={label} aria-current={i === current ? "step" : undefined} data-done={complete || undefined}>
            <button type="button" disabled={i > done || i === current} onClick={() => onGoTo(i)}>
              <span className="stepper-mark">{complete ? <Check size={16} aria-hidden /> : i + 1}</span>
              {label}
              {complete && <span className="visually-hidden">, done</span>}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
