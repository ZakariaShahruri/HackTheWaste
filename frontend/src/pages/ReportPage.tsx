import { Camera, Globe, MapPin, MessageCircle, Sparkles, Trophy } from "lucide-react";
import { useSearchParams } from "react-router";
import { SegmentedControl, type Segment } from "../components/SegmentedControl";
import { WhatsAppReportCTA } from "../components/WhatsAppReportCTA";
import { BrowserReport } from "../components/report/BrowserReport";
import { isWhatsAppConfigured } from "../lib/whatsapp";
import "./ReportPage.css";

const STEPS = [
  { Icon: MapPin, title: "Send your location", desc: "Share a pin in the chat, from where you're standing." },
  { Icon: Camera, title: "Send a photo", desc: "The AI checks that it's a real photo of the spot." },
  { Icon: Sparkles, title: "Get a score", desc: "Seconds later you hear how clean it is, from 0 to 100, and what's lying there." },
  { Icon: Trophy, title: "Score for your clan", desc: "Text “clan CODE” once, and every report after that counts for your clan." },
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
      <div className="page-header">
        <div>
          <h1 className="page-title">Report litter</h1>
          <p className="muted page-subtitle">
            A place and a photo is all it takes. Three reports in one spot send a cleaning crew.
          </p>
        </div>
      </div>

      {whatsApp && (
        <SegmentedControl
          label="How to report"
          options={CHANNELS}
          value={channel}
          onChange={(via) => setParams(via === "browser" ? { via } : {}, { replace: true })}
          className="report-channels"
        />
      )}

      <section className="panel">{channel === "whatsapp" ? <WhatsAppSteps /> : <BrowserReport />}</section>
    </div>
  );
}

function WhatsAppSteps() {
  return (
    <div className="report-whatsapp">
      <WhatsAppReportCTA variant="full" />
      <div>
        <h2 className="report-how">How it works</h2>
        <ol className="list">
          {STEPS.map((s) => (
            <li key={s.title} className="report-how-step">
              <s.Icon size={20} aria-hidden />
              <div>
                <strong>{s.title}</strong>
                <div className="muted">{s.desc}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
