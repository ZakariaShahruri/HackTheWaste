import { Link } from "react-router";
import mark from "../assets/brand/mark-72.webp?no-inline";
import markDark from "../assets/brand/mark-dark-72.webp?no-inline";
import "./Brand.css";

/** The logo and name, linking home. */
export function Brand() {
  return (
    <Link to="/" className="brand">
      <img className="brand-mark brand-mark-light" src={mark} width={36} height={36} alt="" />
      <img className="brand-mark brand-mark-dark" src={markDark} width={36} height={36} alt="" />
      <span>Leuven Go</span>
    </Link>
  );
}
