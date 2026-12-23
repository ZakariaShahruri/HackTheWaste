const HACKATHON_URL = "https://hackthewaste.com/2026";

export function AppFooter() {
  return (
    <footer className="app-footer">
      Leuven Go, made by Zakaria Shahruri as part of team ReCode ·{" "}
      <span className="app-footer-award">
        Winner of{" "}
        <a href={HACKATHON_URL} target="_blank" rel="noreferrer">
          Hack the Waste 2026
        </a>
      </span>
    </footer>
  );
}
