import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { useState } from "react";
import type { StreetSegmentDto } from "../api/types";
import { firstSort, sortStreets, type StreetColumn, type StreetSort } from "../lib/streets";
import { FacultySwatch } from "./FacultySwatch";
import { Select } from "./Field";
import { ScoreChip } from "./ScoreChip";
import "./StreetsTable.css";

const COLUMNS: { column: StreetColumn; label: string }[] = [
  { column: "name", label: "Street" },
  { column: "district", label: "District" },
  { column: "reports", label: "Reports (72h)" },
  { column: "clan", label: "Held by" },
  { column: "score", label: "Score" },
];

/** The orders worth a tap on a phone, where the cards have no column headers to sort by. */
const CARD_SORTS: { label: string; sort: StreetSort }[] = [
  { label: "Dirtiest first", sort: { column: "score", descending: false } },
  { label: "Cleanest first", sort: { column: "score", descending: true } },
  { label: "Most reports first", sort: { column: "reports", descending: true } },
  { label: "Street, A to Z", sort: { column: "name", descending: false } },
];

const sameSort = (a: StreetSort, b: StreetSort) => a.column === b.column && a.descending === b.descending;

/** Street scores, sortable by every column. On a phone each street becomes a card. */
export function StreetsTable({ streets }: { streets: StreetSegmentDto[] }) {
  const [sort, setSort] = useState<StreetSort>(firstSort("score"));
  const cardSort = CARD_SORTS.findIndex((option) => sameSort(option.sort, sort));

  const sortBy = (column: StreetColumn) =>
    setSort((current) => (current.column === column ? { column, descending: !current.descending } : firstSort(column)));

  return (
    <>
      <Select
        className="streets-sort"
        name="sort"
        aria-label="Sort streets"
        value={cardSort}
        onChange={(e) => setSort(CARD_SORTS[Number(e.target.value)].sort)}
      >
        {cardSort === -1 && <option value={-1}>Sorted by column</option>}
        {CARD_SORTS.map(({ label }, i) => (
          <option key={label} value={i}>{label}</option>
        ))}
      </Select>
      <table className="table streets-table">
        <thead>
          <tr>
            {COLUMNS.map(({ column, label }) => (
              <SortableHeader key={column} label={label} sort={sort.column === column ? sort : null} onSort={() => sortBy(column)} />
            ))}
          </tr>
        </thead>
        <tbody>
          {sortStreets(streets, sort).map((s) => (
            <tr key={s.id}>
              <td className="streets-name">{s.name}</td>
              <td className="streets-district muted">{s.district ?? "—"}</td>
              <td className="streets-reports">
                {s.recentReportCount}
                <span className="streets-unit"> {s.recentReportCount === 1 ? "report" : "reports"} in 72h</span>
              </td>
              <td className="streets-clan"><FacultySwatch name={s.facultyName} color={s.facultyColor} /></td>
              <td className="streets-score"><ScoreChip score={s.aiCleanlinessScore} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function SortableHeader({ label, sort, onSort }: { label: string; sort: StreetSort | null; onSort: () => void }) {
  const Icon = !sort ? ChevronsUpDown : sort.descending ? ArrowDown : ArrowUp;
  return (
    <th scope="col" aria-sort={sort ? (sort.descending ? "descending" : "ascending") : undefined}>
      <button type="button" className="sort-btn" onClick={onSort}>
        {label}
        <Icon size={14} aria-hidden />
      </button>
    </th>
  );
}
