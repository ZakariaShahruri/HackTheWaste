import { useState } from "react";
import { api } from "../api/client";
import { AsyncContent } from "../components/AsyncContent";
import { StreetBandsRing } from "../components/charts/StreetBandsRing";
import { Panel } from "../components/Panel";
import { SegmentedControl } from "../components/SegmentedControl";
import { EmptyState } from "../components/States";
import { StreetsTable } from "../components/StreetsTable";
import { useApi } from "../hooks/useApi";
import "./StreetsPage.css";

const ALL = "All districts";
const noStreets = <EmptyState title="No streets scored yet">Scores appear after the first reports.</EmptyState>;

export default function StreetsPage() {
  const segments = useApi((signal) => api.segments(signal), { pollMs: 10_000 });
  const [district, setDistrict] = useState(ALL);

  const streets = segments.data ?? [];
  const districts = [...new Set(streets.flatMap((s) => s.district ?? []))].sort();
  const options = [ALL, ...districts].map((name) => ({ value: name, label: name }));
  const shown = { ...segments, data: segments.data && streets.filter((s) => district === ALL || s.district === district) };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Streets</h1>
          <p className="muted page-subtitle">How clean each street is, from the reports within 80 m. Newer reports count more.</p>
        </div>
      </div>

      <div className="streets-layout">
        <Panel
          title="Cleanliness scores"
          action={<SegmentedControl label="District" options={options} value={district} onChange={setDistrict} />}
        >
          <AsyncContent state={shown} empty={noStreets}>
            {(list) => <StreetsTable streets={list} />}
          </AsyncContent>
        </Panel>

        <Panel eyebrow={district} title="Streets by cleanliness">
          <AsyncContent state={shown} empty={noStreets}>
            {(list) => <StreetBandsRing streets={list} />}
          </AsyncContent>
        </Panel>
      </div>
    </div>
  );
}
