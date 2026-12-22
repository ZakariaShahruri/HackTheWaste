# Leuven Go

[![CI/CD](https://github.com/ZakariaShahruri/HackTheWaste/actions/workflows/ci.yml/badge.svg)](https://github.com/ZakariaShahruri/HackTheWaste/actions/workflows/ci.yml)

**Cleanliness, gamified.** Residents send one photo and a location pin over
WhatsApp. An AI rates how dirty the spot is, nearby reports merge into a single
hotspot, and once enough people report the same place the city gets a work
order. Students earn points for their faculty clan along the way.

Built in 24 hours by team ReCode for a KU Leuven hackathon, which it won, and
since then hardened into something that runs for real.

**Live demo: [leuvengo.zakariashahruri.com](https://leuvengo.zakariashahruri.com).**
The backend sleeps when nobody is using it, so the first page load takes about
20 seconds while it wakes up. The site shows a notice while it waits. To see
the city crew's side, log in as `crew@leuvengo.demo` / `cleanleuven` (the login
page fills it in for you), which opens the work orders.

It has two views over the same data:

| View             | For                | What it shows                                                                                       |
| ---------------- | ------------------ | --------------------------------------------------------------------------------------------------- |
| **Professional** | City teams         | Hotspots, street scores, charts of the last two weeks, a litter forecast, the crews' work-order queue |
| **Student**      | KU Leuven students | Clan territories on the map, the clan leaderboard, a photo feed, the rewards marketplace            |

## Screenshots

They follow your GitHub theme, light or dark, like the site follows your system's.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/overview-dark.webp">
  <img src="docs/screenshots/overview-light.webp" alt="The city team's overview: reports in the last week, hotspots to clean, reports per day and the most reported hotspots">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/map-dark.webp">
  <img src="docs/screenshots/map-light.webp" alt="The city team's map of Leuven with every hotspot coloured by how clean it is, and the list of hotspots dirtiest first">
</picture>

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/student-dark.webp">
  <img src="docs/screenshots/student-light.webp" alt="A student's phone: pick a clan from the 20 clan logos, above a map of clan territories" width="260">
</picture>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/report-dark.webp">
  <img src="docs/screenshots/report-light.webp" alt="Reporting litter on a phone: report over WhatsApp, or in the browser" width="260">
</picture>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/rewards-dark.webp">
  <img src="docs/screenshots/rewards-light.webp" alt="The rewards a student can buy with their points, such as a city services tour and a bike day pass" width="260">
</picture>
</p>

## How it works

```mermaid
flowchart LR
    WA[WhatsApp<br/>pin + photo] -->|Twilio webhook| IN
    WEB[Browser upload] --> IN
    IN[Ingestion] --> NORM[Re-encode photo<br/>strip EXIF]
    NORM --> AI[Gemini<br/>score + fake check]
    AI --> STORE[(Photo storage<br/>DB or Azure Blob)]
    AI --> REP[Report]
    REP --> HS[Hotspot clustering]
    REP --> SC[Street scores]
    REP --> PTS[Clan points]
    HS -->|3+ reports, not clean| WO[Work order<br/>Planon mock]
    ML[ML service<br/>FastAPI] -->|litter likelihood| PRED[Predictive heatmap]
```

1. **Report.** Over WhatsApp you send a location pin and a photo, in either order. Without
   WhatsApp, the report page's "In your browser" tab takes the same photo and
   a spot (your location or a tap on the map) and posts them to
   `POST /api/demo-reports`, which runs the exact same pipeline. The browser
   turns the photo upright and shrinks it to 1600 px before uploading, and
   the demo takes 5 uploads per visitor per hour.
2. **Check.** The photo is re-encoded to a JPEG of at most 1280 px, which also
   drops EXIF data such as GPS. Gemini scores it from 0 (filthy) to 100 (clean)
   and rejects screenshots and stock photos. Pins outside Leuven are refused.
3. **Cluster.** A report within 40 m of a hotspot that hasn't been cleaned up
   yet joins it; otherwise it opens a new one. At 3 reports the hotspot
   escalates to a work order, unless their average says the spot is clean
   (80 or more). The order's priority depends on how dirty the spot is
   and how many people reported it. Later reports there join the same order
   until a crew marks it done.
4. **Score.** Each street segment's score is a recency-weighted average of the
   reports within 80 m, pulled towards a neutral prior so that one photo can't
   swing a street to 0 or 100:

   ```
   score = (85 * 1 + Σ wᵢ * scoreᵢ) / (1 + Σ wᵢ)      wᵢ = 0.5 ^ (ageᵢ / 24h)
   ```

   Scores are refreshed after every report and hourly, so streets drift back
   to the prior as reports age.
5. **Reward.** Each report earns its clan `10 + (100 - score) / 2` points, from
   10 for a clean street to 60 for a filthy one, so the dirtiest spots are worth
   the most. Text `clan` to the bot to pick
   the clan your WhatsApp reports count for. Browser reports from a logged-in
   account also earn the same points for the account itself, which can be spent
   on rewards in the marketplace; each redemption returns a voucher code.
   Stock and balance are taken with conditional updates, so two people can't
   both get the last item and one balance can't be spent twice.
6. **Predict.** A small scikit-learn model (gradient-boosted trees) estimates how
   likely litter is across Leuven for any weekday and hour: the Oude Markt on a
   Thursday night and the morning after, the station during the day, the campus
   during term. Next to the map, a 24-hour clock shows the day's likeliest spot
   for each hour. The backend proxies the model; browsers never call the ML
   service directly.

## WhatsApp commands

| Send                 | Reply                                                     |
| -------------------- | --------------------------------------------------------- |
| a pin or a photo     | asks for the other one (the first is kept for 30 minutes) |
| the other one        | the AI's score, its assessment, what it spotted and the points your clan earned |
| `clan`               | your current clan and the list of clans; reply with a code or a name to join |
| `clan CODE`          | joins that clan straight away, e.g. `clan APO`            |
| `reset`              | drops an unfinished report (so does `cancel`)             |
| `menu`               | lists all of this (so does `help`)                        |
| anything else        | a greeting with the next step, e.g. that your pin still needs a photo |

Replies are sent through Twilio's API rather than in the webhook response:
Twilio stops waiting for a response after 15 seconds, which waking up from zero
can exceed. Without Twilio credentials (local development) the reply goes in
the response instead.

## Security and privacy

- **No phone numbers stored.** WhatsApp senders are identified by an
  HMAC-SHA256 of their number with a server-side secret, and numbers never reach
  the logs. The WhatsApp profile name is used to greet the sender and is
  never stored or logged. The public feed labels reporters only by channel and rounds
  coordinates to about 10 m.
- **Webhook signatures.** Every Twilio request is checked against
  `X-Twilio-Signature`, and unsigned requests are rejected.
- **Safe media fetching.** Photos are downloaded only over HTTPS from Twilio's
  own host, Twilio credentials are never forwarded on redirects, and downloads
  are size- and type-limited. Images over 50 megapixels are refused before
  decoding.
- **Sessions.** Passwords are BCrypt-hashed. Session tokens are stored only as
  SHA-256 hashes and expire after 7 days. Completing work orders requires the
  crew role.
- **Rate limits** on login, sign-up and browser uploads, keyed on the address
  the hosting proxy saw, so a forged `X-Forwarded-For` doesn't reset them.
- **Nothing public by accident.** A test lists every endpoint that works
  without a login, with the reason it may, so a new one fails the build until
  someone decides.
- **Fail fast in production.** The prod profile refuses to start without
  `ALLOWED_ORIGINS` and `PSEUDONYM_SECRET`.

## Stack

| Part        | Tech                                                                       |
| ----------- | -------------------------------------------------------------------------- |
| `backend/`  | Java 21, Spring Boot 4.1, Hibernate 7, Flyway; H2 in dev, Postgres in prod |
| `frontend/` | React 19, TypeScript, Vite 8, react-router, React-Leaflet, CARTO basemaps  |
| `ml/`       | Python 3.13, FastAPI, scikit-learn                                         |
| AI          | Google Gemini (`gemini-2.5-flash-lite` by default)                         |
| Messaging   | Twilio WhatsApp                                                            |
| Hosting     | Vercel (frontend), Google Cloud Run (API, ML), Neon (Postgres); Terraform in `infra/` |

## Running it locally

You need Java 21, Maven, Node 22 and Python 3.13. Nothing else: dev uses an
in-memory H2 database and seeds itself with a demo Leuven, including a crew
account (`crew@leuvengo.demo` / `cleanleuven`) for the work orders page, which
also logs you in as that crew with one click.

The demo data is two weeks of reports played through the real pipeline: a few
spots people keep reporting (Oude Markt after a night out, the station), some
of them already cleaned up, a couple of clean streets and scattered one-offs.
So the dashboards open with work orders in every state, a spread of street
scores and a feed with photos. Every night at 04:00 (Leuven time) a demo
instance throws away all reports, hotspots, work orders and photos, uploads
included, and replays the two weeks afresh, so the history never goes stale. A host
that sleeps when idle misses that run, so an instance that starts on a history
more than a day old replays it before serving requests, and street scores are
recomputed at every start. Accounts, their points and redeemed vouchers are
kept. `LEUVENGO_DEMO_ENABLED=false`
turns all of this off and keeps only the clans, streets and rewards.

The clans are the teams of KU Leuven's 24 urenloop relay. Clan logos belong to
their organisations; used for this non-commercial student project. Where each
one comes from is listed in `frontend/src/assets/clans/SOURCES.md`.

```bash
# backend → http://localhost:8080
cd backend && mvn spring-boot:run

# frontend → http://localhost:5173 (proxies /api to the backend)
cd frontend && npm install && npm run dev

# ML service → http://localhost:8000 (only needed for the predictive heatmap)
cd ml && python3.13 -m venv venv && venv/bin/pip install -r requirements.txt
venv/bin/uvicorn api:app --port 8000
# optional: regenerate the training data and retrain (deterministic)
venv/bin/python generate_data.py && venv/bin/python train.py
```

If port 8080 is taken, run the backend with `--server.port=8099` and the
frontend with `VITE_PROXY_TARGET=http://localhost:8099 npm run dev`.

To run it the way production does, with Postgres and the prod profile, Docker
Compose builds and starts the backend, the ML service and the database:

```bash
docker compose up --build --wait   # backend → http://localhost:8080
cd frontend && npm run dev
```

Set `BACKEND_PORT` to publish the backend elsewhere, and `GEMINI_API_KEY` to
score photos. The data lives in the `db-data` volume; `docker compose down -v`
starts over.

Without a `GEMINI_API_KEY`, photos still go through the pipeline but get a
neutral score that is labelled "AI offline, demo score".

## Configuration

The backend reads environment variables (see `backend/.env.example`):

| Variable                          | Needed       | Purpose                                                       |
| --------------------------------- | ------------ | ------------------------------------------------------------- |
| `SPRING_PROFILES_ACTIVE`          | prod         | `prod` switches to Postgres and the strict settings           |
| `SPRING_DATASOURCE_URL` / `_USERNAME` / `_PASSWORD` | prod | Postgres connection                              |
| `ALLOWED_ORIGINS`                 | prod         | Comma-separated frontend origins for CORS                     |
| `PSEUDONYM_SECRET`                | prod         | HMAC key for sender pseudonyms; keep it stable                |
| `ML_API_URL`                      | optional     | ML service, default `http://localhost:8000`                   |
| `ML_GOOGLE_ID_TOKEN`              | Cloud Run    | `true` sends a Google ID token, for a private ML service      |
| `GEMINI_API_KEY`, `GEMINI_MODEL`  | optional     | Photo scoring                                                 |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | WhatsApp | Replies, media downloads and webhook signatures            |
| `TWILIO_WEBHOOK_URL`              | WhatsApp     | The exact webhook URL configured in Twilio                    |
| `SITE_URL`                        | optional     | The website's URL, for the feed link in WhatsApp replies      |
| `AZURE_STORAGE_CONNECTION_STRING`, `AZURE_STORAGE_CONTAINER` | optional | Store photos in Azure Blob instead of the database |
| `LEUVENGO_DEMO_ENABLED`           | optional     | Default `true`: seed two weeks of demo reports and the crew login |
| `LEUVENGO_DEMO_RESET_CRON`        | optional     | When the demo resets, default `0 0 4 * * *`; `-` disables it  |

The frontend reads `VITE_API_BASE_URL`, `VITE_WHATSAPP_NUMBER`,
`VITE_WHATSAPP_JOIN_CODE` and `VITE_CARTO_KEY` (the maps' basemap; without it
they use OpenStreetMap's own tiles), plus `SITE_URL` at build time for the
absolute social preview image URL; Vercel builds use the production URL instead
(see `frontend/.env.example`).

## Deployment

The frontend runs on Vercel, the API and the ML service on Google Cloud Run
in `europe-west1` (Belgium), and Postgres on Neon. All of it is described in
Terraform in `infra/`, including the Vercel project and the Neon database.

It is built to cost nothing at demo traffic and never to surprise anyone with
a bill:

- Both Cloud Run services scale to zero and are capped at one instance, so a
  traffic spike queues instead of scaling. A cold start takes 15 seconds or
  more.
- The ML service is private: only the API's service account may call it, with
  a Google-signed ID token.
- A monthly budget (`monthly_budget`, 1 in the billing account's currency)
  feeds a small function (`infra/kill-switch`) that unlinks billing from the
  project once spend passes it. Budget data lags by a few hours, so the worst
  case is a few dollars, not an open-ended bill.
- Neon and Vercel run on free plans with no payment method, so they can only
  pause, not bill.

Secrets live in Secret Manager. The database password (from Neon) and the
pseudonym secret (generated) go there straight from Terraform, so they never
pass through a person, but they are in the Terraform state, which is kept in
a private Cloud Storage bucket.

Setting it up once, with `gcloud`, `terraform`, a Neon API key and a Vercel
token:

```bash
gcloud projects create <project-id> && gcloud billing projects link <project-id> --billing-account=<id>
# Terraform needs these two to read the project and enable everything else.
gcloud services enable cloudresourcemanager.googleapis.com serviceusage.googleapis.com --project=<project-id>
gcloud storage buckets create gs://<project-id>-tfstate --location=europe-west1 \
  --uniform-bucket-level-access --public-access-prevention
gcloud storage buckets update gs://<project-id>-tfstate --versioning
gcloud auth application-default login

cd infra && cp terraform.tfvars.example terraform.tfvars   # fill it in
export NEON_API_KEY=... VERCEL_API_TOKEN=...
terraform init -backend-config="bucket=<project-id>-tfstate"
terraform apply
```

Then save the `github_variables` output as repository variables
(`gh variable set`) and a Vercel token as the `VERCEL_TOKEN` secret of a
`production` environment. From then on, every push to `main` that passes all
of CI is deployed by the same workflow:

```
tests, terraform checks, compose smoke test
  → build the images and push them to Artifact Registry
  → roll out the ML service, then the API (Cloud Run)
  → smoke-test the live API
  → build and publish the frontend (Vercel)
```

GitHub signs in to Google with its own short-lived OIDC token through
Workload Identity Federation, so no Google key is stored anywhere. Only this
repository's `main` branch is trusted, and the deploy account can push images
and roll out the two services, nothing else. Cloud Run moves traffic to a new
revision only after its health check passes, so a broken build never replaces
a working one. Terraform is applied by hand: CI only checks it, so it never
holds the broad permissions infrastructure changes need.

## API

| Method | Path                                | Purpose                                          |
| ------ | ----------------------------------- | ------------------------------------------------ |
| POST   | `/api/whatsapp/webhook`             | Twilio webhook (signed)                          |
| POST   | `/api/demo-reports`                 | Browser upload: `photo`, `lat`, `lng`, `clan`?   |
| GET    | `/api/photos/{id}`                  | A stored report photo                            |
| GET    | `/api/feed`                         | Photo feed, paged, optional `?clan=`             |
| GET    | `/api/hotspots`, `/api/hotspots/active` | Hotspots                                     |
| GET    | `/api/segments`                     | Street segments with their scores                |
| GET    | `/api/faculties`                    | Clans with their territories                     |
| GET    | `/api/leaderboard`                  | Clans ranked by points                           |
| GET    | `/api/stats`                        | Dashboard figures; reports per day, weekday and hour, and the litter types of the last 14 days |
| GET    | `/api/predictions/grid`             | Litter likelihood grid, `?day=0..6&hour=0..23`   |
| GET    | `/api/predictions/profile`          | The grid's peak for each hour of a day, `?day=0..6` |
| GET    | `/api/rewards`                      | Rewards marketplace                              |
| POST   | `/api/rewards/{id}/redeem`          | Spend points on a reward, returns a voucher      |
| GET    | `/api/rewards/mine`                 | The logged-in user's redeemed rewards            |
| GET    | `/api/work-orders`                  | Work orders                                      |
| POST   | `/api/work-orders/{id}/complete`    | Crew only: resolves the hotspot                  |
| POST   | `/api/work-orders/dispatch/{hotspotId}` | Escalate a hotspot by hand                   |
| POST   | `/api/auth/register`, `/login`, `/logout` | Accounts                               |
| GET    | `/api/auth/me`                      | The logged-in user, including their points       |
| GET    | `/actuator/health`                  | Health check (app and database), no details      |

Errors always come back as the same JSON shape (`status`, `error`, `message`,
`path`, `timestamp`), never as stack traces.

## Tests

```bash
cd backend  && mvn clean verify                       # unit + integration tests
cd frontend && npm run lint && npm run typecheck && npm test && npm run build
cd ml       && pip install -r requirements-dev.txt && pytest
```

The backend suite includes a test that boots the app on a real Postgres in
Docker (Testcontainers), so the Flyway migrations and entity mappings are
checked against the production database. It is skipped when Docker isn't
running. GitHub Actions runs all three suites on every push, checks the
Terraform (`fmt`, `validate`, tflint) and tests the budget kill switch, then
builds the images, starts the compose stack and runs `scripts/smoke.sh`
against it. The same script checks a deployed backend:
`scripts/smoke.sh https://<backend-url>`.

## Limitations

- **The ML model is trained on synthetic data**, generated from a hand-written
  prior about when and where Leuven gets messy (nightlife, shopping streets,
  campus term time, parks; see `ml/generate_data.py`). Its R² is measured
  against that same prior, so it shows the pipeline, not real-world accuracy.
- **The demo resets nightly.** Anything reported on the live demo is gone the
  next morning (see above).
- **Demo photos are drawn, not taken.** The seeded feed shows illustrated
  street scenes generated by the app, with more litter for dirtier scores.
  Reports sent in over WhatsApp or the browser keep their real photos.
- **Planon is mocked.** Work orders get a Planon-style reference, but nothing is
  sent to a real Planon instance.
- **Rate limits are in memory**, so they are per instance. That's fine for a
  single-instance deployment.
