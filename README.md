# Firewatch

A NIST 800-30 aligned cybersecurity risk register. Track risks, score them by likelihood and impact, assign owners, and monitor your risk posture over time.

## Features

- **Risk register** — create, manage, and delete risks with full NIST 800-30 fields (threat source, threat event, vulnerability, affected asset)
- **Scoring** — likelihood × impact matrix (1–5 scale) with score history tracking
- **Remediation Plans** — attach mitigation plans with owners, deadlines, and status
- **Audit trail** — field-level change history on every risk, plus a system-wide audit log of auth, SSO, and admin actions
- **Audit log viewer** — admin-only view of the full audit log with filters by action, user, resource type, and date range
- **Dashboard** — summary cards, 5×5 risk matrix heatmap, and average score trend chart with date range filter
- **Analytics** — risk velocity metrics: mean time to mitigation, throughput, and residual risk reduction
- **Action queue** — a personal work list of overdue reviews and response deadlines, most overdue first
- **PDF reports** — export a consolidated risk summary report as a PDF
- **In-app notifications** — bell-icon notifications for assignments and overdue items, alongside the outbound webhooks below
- **Review cadence** — set a reassessment frequency on each risk; the dashboard surfaces risks past their next review date, and re-scoring auto-schedules the next review
- **Compliance frameworks** — map risks to controls from NIST 800-53 Rev 5, NIST CSF 2.0, or any imported CSV/OSCAL catalog; built-in frameworks seed on startup, and admins import frameworks by file or URL and delete unused ones
- **Bulk actions** — select multiple risks in the register and bulk reassign owner, bulk close, or bulk re-score in one operation; per-item error capture means a single failure doesn't abort the rest of the batch
- **CSV import / export** — export the full risk register to CSV; download a pre-populated template and bulk-import risks from a spreadsheet
- **Role-based access** — admin, security analyst, risk owner, and executive viewer roles
- **API keys** — admins and security analysts can mint personal API keys for scripted access to the API
- **Appearance settings** — Lookout (default) and Classic styles, light/dark, and a color-blind safe palette
- **SSO / OIDC login** — optional single sign-on via any OIDC-compliant provider (Google, Microsoft Entra, Okta, Auth0, Keycloak); email/password login continues to work alongside it
- **Session revocation** — logout immediately invalidates both the access token and refresh token server-side; tokens issued before the last logout are rejected on every subsequent request
- **SCIM 2.0 provisioning** — optional IdP-driven user lifecycle management; Entra or Okta can automatically deactivate Firewatch accounts when users are offboarded, with immediate token invalidation
- **Continuous Access Evaluation (CAEP)** — optional receiver endpoint for IdP-pushed security events (session revoked, account disabled, credential changed); enables near-real-time access revocation without polling
- **Outbound webhook notifications** — admin-managed subscriptions receive signed HTTP POST events when risks are assigned, reviews become overdue, or response deadlines pass; HMAC-SHA256 signed with per-subscription secrets; three-attempt delivery with exponential backoff and per-subscription delivery history
- **Pluggable secrets provider** — sensitive settings can be resolved from environment variables (default), Docker / Kubernetes file mounts, HashiCorp Vault, Azure Key Vault, or AWS Secrets Manager; existing deployments require no configuration changes
- **Database flexibility** — SQLite out of the box, PostgreSQL for production

## How It Works

```mermaid
graph TD
    Browser([Browser])
    IdP([Identity Provider<br/>OIDC · SCIM · CAEP])
    Hooks([Webhook subscribers])
    Secrets([Secrets provider<br/>env · file · Vault · Azure · AWS])

    subgraph compose[Docker Compose]
        subgraph fe["Frontend container :3000"]
            Vite["Vite dev server<br/>+ /api proxy"]
            React["React 19 + TypeScript"]
        end

        subgraph be["Backend container :8000"]
            FastAPI["FastAPI routers<br/>/api/*"]
            Auth["Auth<br/>JWT cookies · API keys"]
            Services["Service layer<br/>risks · frameworks · analytics · reports"]
            Scheduler["Daily scheduler<br/>review digest · overdue checks"]
            ORM["SQLAlchemy + Alembic"]
        end
    end

    DB[("SQLite (default)<br/>or PostgreSQL")]

    Browser -->|loads app| Vite
    Vite --> React
    React -->|"/api/* calls"| Vite
    Vite -->|proxies| FastAPI
    FastAPI --> Auth
    FastAPI --> Services
    Scheduler --> Services
    Services --> ORM
    ORM --> DB
    IdP <-->|"SSO login · user provisioning · revocation events"| FastAPI
    Services -->|signed events| Hooks
    Secrets -.->|startup config| FastAPI
```

**Request flow in plain English:**
1. You open the app — Vite serves the React frontend to your browser
2. React makes API calls to `/api/...` — Vite proxies those to the FastAPI backend
3. FastAPI authenticates the request from your JWT cookie (or an API key for scripts)
4. The service layer applies business rules, and SQLAlchemy talks to the database
5. Data flows back up the chain and renders in the browser

In the background, a daily scheduler inside the backend checks for overdue reviews and response deadlines, then raises in-app notifications and webhook events. Optional IdP integrations handle SSO, provisioning, and session revocation.

## Quick Start (Docker)

The only requirement is [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
git clone https://github.com/smoore0927/Firewatch.git
cd Firewatch
```

Copy the example config file:

```bash
cp firewatch-backend/.env.example firewatch-backend/.env      # Mac / Linux / Git Bash
copy firewatch-backend\.env.example firewatch-backend\.env    # Windows cmd / PowerShell
```

Open `firewatch-backend/.env` and set `SECRET_KEY` to a random value:

```bash
openssl rand -hex 32
```

Then start everything:

```bash
docker compose up
```

In a second terminal, create the first admin account (prompts for email and password):

```bash
docker compose exec backend python seed_admin.py
```

Open [http://localhost:3000](http://localhost:3000).

## Configuration

All configuration lives in `firewatch-backend/.env`. The only required value is `SECRET_KEY`. Everything else has sensible defaults.

| Variable | Default | Description |
|---|---|---|
| `SECRET_KEY` | *(required)* | Signs JWT tokens — generate with `openssl rand -hex 32` |
| `DATABASE_URL` | `sqlite:///./firewatch.db` | Use `postgresql://user:pass@host/db` for Postgres |
| `DEBUG` | `False` | Local dev only — enables `/docs` and `/redoc` and drops the Secure cookie flag. Refuses to start against a non-SQLite database. |
| `CORS_ORIGINS` | `http://localhost:3000` | Comma-separated list of allowed frontend origins |
| `FRONTEND_URL` | `http://localhost:3000` | Base URL of the frontend — used for SSO post-login redirects |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `15` | Access token lifetime |
| `REFRESH_TOKEN_EXPIRE_DAYS` | `7` | Refresh token lifetime |

**SSO / OIDC (optional)** — leave `OIDC_ENABLED` unset or `False` to keep email/password-only login.

| Variable | Default | Description |
|---|---|---|
| `OIDC_ENABLED` | `False` | Set `True` to enable the SSO login button |
| `OIDC_DISCOVERY_URL` | — | Provider discovery URL, e.g. `https://accounts.google.com/.well-known/openid-configuration` |
| `OIDC_CLIENT_ID` | — | OAuth 2.0 client ID from your IdP |
| `OIDC_CLIENT_SECRET` | — | OAuth 2.0 client secret from your IdP |
| `OIDC_REDIRECT_URI` | — | Callback URL registered with your IdP, e.g. `https://your-host/api/auth/sso/callback` |
| `OIDC_PROVIDER_NAME` | `SSO` | Display label shown on the login button (e.g. `Okta`, `Google`) |
| `OIDC_SCOPES` | `openid email profile` | OIDC scopes to request |
| `OIDC_DEFAULT_ROLE` | `risk_owner` | Role assigned to new users provisioned via SSO |
| `OIDC_ROLE_CLAIM` | `groups` | ID token claim that contains the user's groups or roles (e.g. `groups` for Entra/Okta, `roles` for Entra App Roles) |
| `OIDC_ROLE_MAP` | `{}` | JSON object mapping claim values to Firewatch roles, e.g. `{"sec-team": "security_analyst", "admins": "admin"}`. Unmapped users get `OIDC_DEFAULT_ROLE`. |

**SCIM 2.0 provisioning (optional)** — exposes `/api/scim/v2/*` for IdP-driven user lifecycle management. Configure the Tenant URL and Secret Token in your IdP's SCIM connector.

| Variable | Default | Description |
|---|---|---|
| `SCIM_ENABLED` | `False` | Set `True` to expose the SCIM endpoints |
| `SCIM_BEARER_TOKEN` | — | Long-lived shared secret; must match what the IdP sends in the `Authorization: Bearer` header. Generate with `secrets.token_hex(32)`. |

**CAEP / Continuous Access Evaluation (optional)** — exposes `POST /api/auth/sso/caep` to receive Security Event Tokens (SETs) from a CAEP-compliant IdP (Okta, Entra via the SSF API). Register the receiver URL in your IdP's SSF transmitter settings.

| Variable | Default | Description |
|---|---|---|
| `CAEP_ENABLED` | `False` | Set `True` to accept inbound CAEP events |
| `CAEP_AUDIENCE` | *(OIDC_CLIENT_ID)* | Expected `aud` claim in the SET JWT. Defaults to `OIDC_CLIENT_ID` if unset. |

**Webhook notifications (optional)** — admin-managed outbound webhooks that POST signed events to subscriber URLs. No configuration required to use the feature; the settings below harden at-rest encryption and enable external secret storage.

| Variable | Default | Description |
|---|---|---|
| `WEBHOOK_KEK` | *(derived from SECRET_KEY)* | Master key for at-rest webhook secret encryption. Generate with `openssl rand -base64 32`. Set explicitly to decouple from `SECRET_KEY` rotation. |
| `WEBHOOK_KEK_PREVIOUS` | — | Previous master key. Set alongside `WEBHOOK_KEK` during a rotation transition so existing ciphertext remains readable until re-encrypted. |

**Secrets provider (optional)** — resolves `SECRET_KEY`, `WEBHOOK_KEK`, `OIDC_CLIENT_SECRET`, `SCIM_BEARER_TOKEN`, and `DATABASE_URL` from an external secret manager instead of plain env vars. Defaults to reading from the environment; existing deployments require no changes.

| Variable | Default | Description |
|---|---|---|
| `SECRETS_BACKEND` | `env` | One of `env`, `file`, `vault`, `azure_keyvault`, `aws` |
| `SECRETS_FILE_PATH` | `/run/secrets` | Base path for `file` backend (Docker secrets, k8s volume mounts) |
| `VAULT_ADDR` | — | HashiCorp Vault server URL (e.g. `https://vault.example.com`) |
| `VAULT_TOKEN` | — | Vault token for dev / CI. Use AppRole in production. |
| `VAULT_ROLE_ID` / `VAULT_SECRET_ID` | — | AppRole credentials for Vault production auth |
| `VAULT_MOUNT_PATH` | `secret` | KV v2 mount point in Vault |
| `VAULT_PATH_PREFIX` | `firewatch` | Path prefix under which secrets are stored (e.g. `firewatch/SECRET_KEY`) |
| `AZURE_KEYVAULT_URL` | — | Azure Key Vault URL. Uses `DefaultAzureCredential` — Managed Identity in production, `az login` in dev. |
| `AWS_REGION` | — | AWS region for Secrets Manager. Uses ambient boto3 credential chain. |

Install the optional client library for your chosen backend:

```bash
pip install hvac                                    # vault
pip install azure-keyvault-secrets azure-identity  # azure_keyvault
pip install boto3                                   # aws
```

## Running Tests

**Backend** — pytest suite:

```bash
cd firewatch-backend
pip install -r requirements-dev.txt   # includes requirements.txt
pytest
```

**Frontend** — Vitest + React Testing Library:

```bash
cd firewatch-frontend
npm install
npm test             # single run
npm run test:watch   # watch mode
```

## Manual Setup (without Docker)

**Backend**

```bash
cd firewatch-backend
python -m venv .venv
source .venv/bin/activate       # Windows: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env            # then edit .env
alembic upgrade head            # required for PostgreSQL; SQLite migrates automatically on startup
uvicorn main:app --reload
python seed_admin.py            # first run only — creates the admin account
```

**Frontend**

```bash
cd firewatch-frontend
npm install
npm run dev
```

## Common Docker Commands

| Command | Description |
|---|---|
| `docker compose up` | Start all services (add `-d` to run in the background) |
| `docker compose down` | Stop all services |
| `docker compose build` | Rebuild images (after dependency changes) |
| `docker compose logs -f` | Follow logs from all services |
| `docker compose exec backend bash` | Open a shell in the backend container |
| `docker compose exec frontend sh` | Open a shell in the frontend container |

Both containers mount your source directories, so code changes hot-reload without a rebuild.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, Radix UI (shadcn), React Router, Recharts, jsPDF |
| Backend | Python 3.13, FastAPI, SQLAlchemy 2, Alembic, slowapi |
| Database | SQLite (default) / PostgreSQL |
| Auth | JWT via HTTP-only cookies, API keys, optional OIDC SSO |
| Testing | pytest, Vitest + React Testing Library |
| Container | Docker Compose |

## License

[GNU Affero General Public License v3.0](LICENSE) — you are free to use and modify this software, but any modified version that you distribute or run as a network service must also be open-sourced under the same license.
