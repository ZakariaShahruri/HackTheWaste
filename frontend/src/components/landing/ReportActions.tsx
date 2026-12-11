import { Globe } from "lucide-react";
import { Link } from "react-router";
import { buildWhatsAppLink, isWhatsAppConfigured } from "../../lib/whatsapp";
import { JoinNote, WhatsAppButton, WhatsAppQr } from "../WhatsAppReportCTA";
import "./ReportActions.css";

/**
 * The two ways to report: WhatsApp as the one primary action, the browser as
 * the quieter fallback, which takes over as primary when WhatsApp isn't set up.
 * With `help`, it adds a QR code for desktop visitors and the sandbox join step.
 */
export function ReportActions({ help = false }: { help?: boolean }) {
  const whatsApp = isWhatsAppConfigured();
  const href = buildWhatsAppLink();

  return (
    <div className="report-actions">
      <div className="report-actions-buttons">
        {whatsApp && <WhatsAppButton href={href} className="btn-lg" />}
        <Link to="/report?via=browser" className={`btn btn-lg ${whatsApp ? "btn-secondary" : "btn-primary"}`}>
          <Globe size={18} aria-hidden />
          Try it in your browser
        </Link>
      </div>
      {whatsApp && help && (
        <div className="report-actions-qr">
          <WhatsAppQr href={href} size={80} />
          <p>On a computer? Scan this with your phone to open the chat.</p>
        </div>
      )}
      {whatsApp && help && <JoinNote className="report-actions-join" />}
    </div>
  );
}
