import type { ReactNode } from "react";
import { Popup } from "react-leaflet";

/** The details of a selected marker: a title over label and value rows. */
export function MapPopup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Popup>
      <div className="map-popup">
        <strong className="map-popup-title">{title}</strong>
        <dl>{children}</dl>
      </div>
    </Popup>
  );
}

export function PopupRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="map-popup-row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
