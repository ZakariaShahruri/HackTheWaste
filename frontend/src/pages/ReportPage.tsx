import { Camera, Globe, MapPin, MessageCircle, Sparkles, Trophy } from "lucide-react";
import { useSearchParams } from "react-router";
import { SegmentedControl, type Segment } from "../components/SegmentedControl";
import { WhatsAppReportCTA } from "../components/WhatsAppReportCTA";
import { BrowserReport } from "../components/report/BrowserReport";
import { isWhatsAppConfigured } from "../lib/whatsapp";
import "./ReportPage.css";

const STEPS = [
  { Icon: MapPin, title: "Send your location", desc: "Share a location pin in the chat — just where you're standing." },
  { Icon: Camera, title: "Send a photo", desc: "Snap the litter. Our AI checks it's a genuine on-site photo." },
  { Icon: Sparkles, title: "Get an instant score", desc: "Gemini rates the cleanliness 0–100 and tags what it sees, in seconds." },
  { Icon: Trophy, title: "Score points for your clan", desc: "Text “clan CODE” once, and every report credits your faculty." },
];

type Channel = "whatsapp" | "browser";

const CHANNELS: Segment<Channel>[] = [
  { value: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { value: "browser", label: "In your browser", icon: Globe },
];

export default function ReportPage() {
  const [params, setParams] = useSearchParams();
  const whatsApp = isWhatsAppConfigured();
  const channel: Channel = !whatsApp || params.get("via") === "browser" ? "browser" : "whatsapp";

  return (
    <div className="container report-page">
      <section className="landing-hero report-hero">
        <span className="landing-eyebrow">Report litter</span>
        <h1>{channel === "whatsapp" ? "Report on WhatsApp" : "Report from your browser"}</h1>
        <p>
          A location and a photo is all it takes. The AI scores the spot, and three reports in one place send a
          cleaning crew.
        </p>
      </section>

      {whatsApp && (
        <SegmentedControl
          label="How to report"
          options={CHANNELS}
          value={channel}
          onChange={(via) => setParams(via === "browser" ? { via } : {}, { replace: true })}
          className="report-tabs"
        />
      )}

      {channel === "whatsapp" ? <WhatsAppSteps /> : <section className="panel"><BrowserReport /></section>}
    </div>
  );
}

function WhatsAppSteps() {
  return (
    <>
      <section className="panel report-whatsapp">
        <WhatsAppReportCTA variant="full" />
      </section>

      <section className="section">
        <h2 className="report-how">How it works</h2>
        <ol className="stack report-how-steps">
          {STEPS.map((s) => (
            <li key={s.title} className="panel report-how-step">
              <s.Icon className="report-how-icon" size={24} aria-hidden />
              <div>
                <div className="report-how-title">{s.title}</div>
                <div className="muted">{s.desc}</div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
