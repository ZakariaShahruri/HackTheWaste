import type { RedemptionDto } from "../api/types";
import "./VoucherList.css";

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** The rewards a user has redeemed, with the codes to show at the counter. */
export function VoucherList({ redemptions }: { redemptions: RedemptionDto[] }) {
  return (
    <ul className="voucher-list">
      {redemptions.map((r) => (
        <li key={r.id} className="voucher">
          <div>
            <strong>{r.title}</strong>
            <div className="muted voucher-detail">
              {r.sponsor} · {r.costPoints} pts · {DATE.format(new Date(r.redeemedAt))}
            </div>
          </div>
          <code className="voucher-code">{r.voucherCode}</code>
        </li>
      ))}
    </ul>
  );
}
