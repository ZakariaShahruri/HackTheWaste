import { MessageCircle } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import {
  WHATSAPP_JOIN_CODE,
  buildWhatsAppLink,
  isWhatsAppConfigured,
} from "../lib/whatsapp";
import "./WhatsAppReportCTA.css";

interface Props {
  variant: "full" | "compact";
  message?: string;
  className?: string;
}

/** The WhatsApp button with a QR code for desktop visitors; nothing when WhatsApp isn't set up. */
export function WhatsAppReportCTA({ variant, message, className }: Props) {
  if (!isWhatsAppConfigured()) return null;

  const href = buildWhatsAppLink(message);

  return (
    <div className={["wa-report", className].filter(Boolean).join(" ")}>
      <WhatsAppButton href={href} />
      <WhatsAppQr href={href} size={variant === "full" ? 180 : 96} />
      {variant === "full" && <JoinNote />}
    </div>
  );
}

export function WhatsAppButton({ href, className }: { href: string; className?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={["btn btn-whatsapp", className].filter(Boolean).join(" ")}
    >
      <MessageCircle size={18} aria-hidden />
      Report on WhatsApp
    </a>
  );
}

/** Hidden on phones: you can't scan a code on the screen that shows it. */
export function WhatsAppQr({ href, size }: { href: string; size: number }) {
  return (
    <div className="wa-qr">
      <QRCodeSVG value={href} size={size} title="QR code that opens our WhatsApp chat" />
    </div>
  );
}

/** Only while the bot runs on Twilio's sandbox, which ignores numbers that haven't joined it. */
export function JoinNote({ className }: { className?: string }) {
  if (!WHATSAPP_JOIN_CODE) return null;
  return (
    <p className={["wa-join-note", className].filter(Boolean).join(" ")}>
      Not connected yet? Text "join {WHATSAPP_JOIN_CODE}" to our WhatsApp number first.
    </p>
  );
}
