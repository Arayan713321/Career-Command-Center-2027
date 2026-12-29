import type { CareerStoreState } from "@/lib/types";

export interface QuizQuestionItem {
  id: string;
  topic: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizTrackDef {
  slug: string;
  title: string;
  category: string;
  studyTitle: string;
  studyUrl: string;
  keyConcepts: string[];
  questions: QuizQuestionItem[];
}

export interface BadgeDef {
  slug: string;
  title: string;
  shortLabel: string;
  requirement: string;
  core: boolean;
}

export interface RoleTierDef {
  id: string;
  label: string;
  compRange: string;
  roles: string[];
  requiredBadgeCount: number;
  requiredBadgeSlugs: string[];
  requireHubShipped?: boolean;
}

export const PASS_THRESHOLD = 80;

export const QUIZ_TRACKS: QuizTrackDef[] = [
  {
    slug: "sql",
    title: "SQL",
    category: "SQL / DBs",
    studyTitle: "SQLBolt Lessons 1–12",
    studyUrl: "https://sqlbolt.com/",
    keyConcepts: ["INNER vs LEFT JOIN", "WHERE vs HAVING", "GROUP BY aggregations", "Indexes & NULL handling"],
    questions: [
      {
        id: "sql-1",
        topic: "LEFT JOIN filtering",
        prompt: "You want ALL customers, plus any orders they placed in 2027. If you write `LEFT JOIN orders o ON c.id = o.customer_id WHERE o.year = 2027`, what happens?",
        options: [
          "It keeps customers with zero orders as NULLs",
          "It silently turns the LEFT JOIN into an INNER JOIN, dropping customers with no 2027 orders",
          "It throws a SQL syntax error",
          "It duplicates customers with no orders",
        ],
        correctIndex: 1,
        explanation: "Filtering a right-table column in WHERE eliminates NULL rows created by the LEFT JOIN. Move `o.year = 2027` into the ON clause to keep unmatched customers.",
      },
      {
        id: "sql-2",
        topic: "WHERE vs HAVING",
        prompt: "Which clause filters aggregated groups such as `COUNT(order_id) > 5`?",
        options: ["WHERE", "ORDER BY", "HAVING", "DISTINCT"],
        correctIndex: 2,
        explanation: "WHERE filters individual rows before grouping; HAVING filters groups after GROUP BY and aggregation run.",
      },
      {
        id: "sql-3",
        topic: "NULL semantics",
        prompt: "Which condition correctly finds rows where `webhook_error` is missing?",
        options: [
          "WHERE webhook_error = NULL",
          "WHERE webhook_error == NULL",
          "WHERE webhook_error IS NULL",
          "WHERE NOT webhook_error",
        ],
        correctIndex: 2,
        explanation: "In SQL, `= NULL` always evaluates to UNKNOWN (falsy). You must use `IS NULL` or `IS NOT NULL`.",
      },
      {
        id: "sql-4",
        topic: "Idempotency constraints",
        prompt: "To guarantee duplicate Shopify webhook IDs can NEVER be inserted twice into Postgres, what is best?",
        options: [
          "Check with SELECT in app code before INSERT",
          "Add a UNIQUE constraint on `webhook_id` and handle conflicts",
          "Sort the table nightly",
          "Store webhook IDs in a JavaScript array",
        ],
        correctIndex: 1,
        explanation: "SELECT-then-INSERT has race conditions under concurrent retries. A database-level UNIQUE constraint guarantees atomicity.",
      },
      {
        id: "sql-5",
        topic: "COUNT(*) vs COUNT(col)",
        prompt: "What is the difference between `COUNT(*)` and `COUNT(email)`?",
        options: [
          "No difference at all",
          "`COUNT(*)` counts all rows; `COUNT(email)` skips rows where `email` is NULL",
          "`COUNT(email)` counts distinct emails only",
          "`COUNT(*)` is slower and deprecated",
        ],
        correctIndex: 1,
        explanation: "`COUNT(column)` ignores NULL values, whereas `COUNT(*)` counts every row in the group.",
      },
    ],
  },
  {
    slug: "rest-apis",
    title: "REST APIs",
    category: "REST / HTTP",
    studyTitle: "MDN HTTP Status Codes",
    studyUrl: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status",
    keyConcepts: ["4xx vs 5xx retries", "429 Rate Limits", "Idempotency keys", "Pagination & timeouts"],
    questions: [
      {
        id: "rest-1",
        topic: "Retry logic",
        prompt: "Your CRM sync receives HTTP `400 Bad Request` on an order payload. Should your worker retry automatically?",
        options: [
          "Yes, retry 10 times with exponential backoff",
          "No — 400 indicates an invalid client payload; log and route to manual review / dead-letter",
          "Yes, change POST to GET and retry",
          "Ignore it and return 200 to upstream",
        ],
        correctIndex: 1,
        explanation: "4xx errors (except 408/429) usually mean the request itself is malformed or unauthorized. Retrying unchanged payloads wastes quota.",
      },
      {
        id: "rest-2",
        topic: "Rate limits (429)",
        prompt: "Which status code means you hit an API rate limit, and which header tells you when to retry?",
        options: [
          "503 and X-Auth-Token",
          "429 and Retry-After",
          "404 and Cache-Control",
          "401 and Content-Length",
        ],
        correctIndex: 1,
        explanation: "HTTP 429 Too Many Requests signals throttling. Respect `Retry-After` or fall back to exponential backoff with jitter.",
      },
      {
        id: "rest-3",
        topic: "Idempotency",
        prompt: "Why do payment and CRM integration APIs accept an `Idempotency-Key` header on POST requests?",
        options: [
          "To encrypt the JSON body",
          "To compress large payloads",
          "To safely retry timed-out POSTs without creating duplicate records",
          "To bypass authentication",
        ],
        correctIndex: 2,
        explanation: "If a network drop occurs after the server processed a POST, retrying with the same idempotency key returns the original outcome instead of duplicating data.",
      },
      {
        id: "rest-4",
        topic: "Auth status codes",
        prompt: "What is the exact difference between HTTP `401` and `403`?",
        options: [
          "401 = missing/invalid authentication; 403 = authenticated but forbidden by permissions",
          "401 = server crash; 403 = timeout",
          "They are completely interchangeable",
          "403 = missing API key; 401 = wrong URL",
        ],
        correctIndex: 0,
        explanation: "401 Unauthorized means identity isn't proven; 403 Forbidden means you're known but lack permission for that resource.",
      },
      {
        id: "rest-5",
        topic: "Webhook response codes",
        prompt: "Shopify expects a quick `200 OK` (within ~5 seconds) from your webhook endpoint. What should you do if CRM syncing takes 12 seconds?",
        options: [
          "Keep the webhook connection open until the CRM finishes",
          "Verify signature, persist the event to Postgres/queue, return 200 immediately, and process asynchronously",
          "Disable signature checks to save time",
          "Return 500 so Shopify slows down",
        ],
        correctIndex: 1,
        explanation: "Slow synchronous webhook handlers trigger timeouts and duplicate retries. Acknowledge fast after durable persistence.",
      },
    ],
  },
  {
    slug: "python",
    title: "Python",
    category: "Python / FastAPI",
    studyTitle: "Python Requests Quickstart",
    studyUrl: "https://requests.readthedocs.io/en/latest/",
    keyConcepts: ["requests timeouts", "dict.get() safety", "raise_for_status()", "try/except specificity"],
    questions: [
      {
        id: "py-1",
        topic: "HTTP timeouts",
        prompt: "Why should you always pass `timeout=10` to `requests.post(url, json=payload, timeout=10)`?",
        options: [
          "It makes DNS lookup faster",
          "Without it, a hanging remote API can freeze your worker thread indefinitely",
          "It retries automatically 10 times",
          "It's required by Python 3.12 syntax",
        ],
        correctIndex: 1,
        explanation: "By default, `requests` has NO timeout — a stalled upstream socket can hang your integration service forever.",
      },
      {
        id: "py-2",
        topic: "Safe JSON parsing",
        prompt: "A webhook JSON payload may omit `customer`. Which expression safely reads the email without crashing with `KeyError`?",
        options: [
          "`payload['customer']['email']`",
          "`payload.get('customer', {}).get('email')`",
          "`payload.customer.email`",
          "`len(payload['customer'])`",
        ],
        correctIndex: 1,
        explanation: "Chaining `.get(..., {})` avoids `KeyError` when optional nested fields are missing (though also guard against explicit `None`).",
      },
      {
        id: "py-3",
        topic: "Status checking",
        prompt: "In `requests`, does `requests.get(url)` raise an exception on HTTP `500`?",
        options: [
          "Yes, always",
          "No — you must check `res.status_code` or call `res.raise_for_status()`",
          "Only for POST requests",
          "Only when `verify=True`",
        ],
        correctIndex: 1,
        explanation: "`requests` only raises on network errors; HTTP 4xx/5xx responses return normally unless you call `res.raise_for_status()`.",
      },
      {
        id: "py-4",
        topic: "Exception handling",
        prompt: "Why is a bare `except:` block dangerous in integration code?",
        options: [
          "It slows down loops",
          "It swallows unexpected bugs, keyboard interrupts, and hides root causes in production",
          "It deletes logs",
          "It skips JSON parsing",
        ],
        correctIndex: 1,
        explanation: "Always catch specific exceptions (like `requests.RequestException`, `ValueError`) and log context so real bugs aren't silently swallowed.",
      },
      {
        id: "py-5",
        topic: "Environment secrets",
        prompt: "How should API keys be loaded inside a Python service?",
        options: [
          "Hardcoded as string constants in `main.py`",
          "Committed inside `config.py`",
          "Read from environment variables via `os.environ.get('API_KEY')`",
          "Put inside the README",
        ],
        correctIndex: 2,
        explanation: "Secrets must live in environment variables or a secret manager — never committed to source control.",
      },
    ],
  },
  {
    slug: "fastapi",
    title: "FastAPI",
    category: "Python / FastAPI",
    studyTitle: "FastAPI Official Tutorial",
    studyUrl: "https://fastapi.tiangolo.com/tutorial/",
    keyConcepts: ["Pydantic validation", "Status codes", "Dependency injection", "Raw body for HMAC"],
    questions: [
      {
        id: "fa-1",
        topic: "Request validation",
        prompt: "If a client sends a string `'abc'` for a Pydantic `order_id: int` field in FastAPI, what does FastAPI return?",
        options: ["200 OK with None", "422 Unprocessable Entity with error details", "500 Internal Server Error", "301 Redirect"],
        correctIndex: 1,
        explanation: "FastAPI automatically validates request bodies with Pydantic and returns HTTP 422 with structured validation errors.",
      },
      {
        id: "fa-2",
        topic: "Raw body HMAC",
        prompt: "To verify a Shopify webhook HMAC signature in FastAPI, what MUST you hash?",
        options: [
          "The re-serialized `json.dumps(parsed_dict)`",
          "The exact raw request bytes from `await request.body()`",
          "Only the order ID query param",
          "The HTTP User-Agent header",
        ],
        correctIndex: 1,
        explanation: "Re-serializing JSON can alter whitespace or key ordering, breaking the HMAC. Always verify against the raw bytes.",
      },
      {
        id: "fa-3",
        topic: "Health checks",
        prompt: "What is the purpose of a `/health` endpoint in a deployed API?",
        options: [
          "To dump all environment variables",
          "To let platforms/load balancers verify the service is alive and can reach dependencies",
          "To replace authentication",
          "To speed up database writes",
        ],
        correctIndex: 1,
        explanation: "Health probes let orchestrators detect crashed or unhealthy instances and route traffic safely.",
      },
      {
        id: "fa-4",
        topic: "Async endpoints",
        prompt: "If you call a blocking `requests.get()` inside an `async def` FastAPI endpoint, what happens?",
        options: [
          "It automatically becomes non-blocking",
          "It blocks the event loop and stalls other concurrent requests",
          "It throws a compile error",
          "It doubles throughput",
        ],
        correctIndex: 1,
        explanation: "Use an async client like `httpx.AsyncClient` inside `async def`, or define the endpoint with regular `def` so FastAPI runs it in a threadpool.",
      },
      {
        id: "fa-5",
        topic: "Background work",
        prompt: "Which FastAPI feature can queue lightweight post-response tasks without blocking the webhook reply?",
        options: ["BackgroundTasks", "RedirectResponse", "StaticFiles", "CORSMiddleware"],
        correctIndex: 0,
        explanation: "`BackgroundTasks` lets you run follow-up work after sending the response (for durable retries at scale, pair with a Postgres/Redis queue).",
      },
    ],
  },
  {
    slug: "postgresql",
    title: "PostgreSQL",
    category: "PostgreSQL",
    studyTitle: "PostgreSQL Tutorial",
    studyUrl: "https://www.postgresql.org/docs/current/tutorial.html",
    keyConcepts: ["Transactions", "Foreign keys & indexes", "ON CONFLICT", "JSONB querying"],
    questions: [
      {
        id: "pg-1",
        topic: "Upserts",
        prompt: "Which PostgreSQL clause handles duplicate inserts atomically for an idempotency key?",
        options: ["IGNORE DUPLICATES", "ON CONFLICT (webhook_id) DO NOTHING", "SKIP ERROR", "TRY INSERT"],
        correctIndex: 1,
        explanation: "`ON CONFLICT ... DO NOTHING` (or `DO UPDATE`) uses the UNIQUE index to prevent duplicates atomically without race conditions.",
      },
      {
        id: "pg-2",
        topic: "Indexing",
        prompt: "Your sync log table has 2 million rows and querying `WHERE status = 'failed' ORDER BY created_at DESC` is slow. What helps most?",
        options: [
          "Adding a composite index on `(status, created_at DESC)`",
          "Converting all columns to TEXT",
          "Removing primary keys",
          "Increasing browser RAM",
        ],
        correctIndex: 0,
        explanation: "A composite index matching both the equality filter and sort order lets Postgres avoid scanning all 2M rows.",
      },
      {
        id: "pg-3",
        topic: "Transactions",
        prompt: "When inserting an order and deducting inventory, why wrap both statements in a transaction (`BEGIN ... COMMIT`)?",
        options: [
          "To make JSON prettier",
          "So either BOTH succeed together or BOTH roll back if an error occurs",
          "To disable foreign keys",
          "To bypass backups",
        ],
        correctIndex: 1,
        explanation: "Atomicity prevents half-written, inconsistent states when the second query fails.",
      },
      {
        id: "pg-4",
        topic: "RLS Security",
        prompt: "In Supabase PostgreSQL, what does enabling Row Level Security (`auth.uid() = user_id`) guarantee?",
        options: [
          "Faster CSS loading",
          "Users can only query/modify rows belonging to their own authenticated UUID",
          "Automatic schema migrations",
          "Public anonymous read access to everything",
        ],
        correctIndex: 1,
        explanation: "RLS enforces per-row tenant isolation directly inside the database engine, even if a client tries a crafted query.",
      },
      {
        id: "pg-5",
        topic: "JSONB",
        prompt: "Why prefer `JSONB` over `JSON` in PostgreSQL for storing webhook payloads?",
        options: [
          "JSONB preserves whitespace",
          "JSONB stores binary parsed form that is faster to query and supports indexing",
          "JSONB only accepts arrays",
          "JSONB cannot store NULLs",
        ],
        correctIndex: 1,
        explanation: "JSONB is decomposed on write, supports GIN indexing, and makes repeated reads much faster.",
      },
    ],
  },
  {
    slug: "shopify-webhooks",
    title: "Shopify Webhooks",
    category: "Shopify APIs / Webhooks",
    studyTitle: "Shopify Webhooks Docs",
    studyUrl: "https://shopify.dev/docs/apps/build/webhooks",
    keyConcepts: ["X-Shopify-Hmac-Sha256", "Constant-time compare", "X-Shopify-Webhook-Id", "Fast 200 ACK"],
    questions: [
      {
        id: "sh-1",
        topic: "HMAC header",
        prompt: "Which header carries Shopify's base64-encoded HMAC signature for webhook verification?",
        options: ["Authorization", "X-Shopify-Hmac-Sha256", "X-CSRF-Token", "X-Api-Version"],
        correctIndex: 1,
        explanation: "Verify `X-Shopify-Hmac-Sha256` computed using your app's webhook secret and the raw request body.",
      },
      {
        id: "sh-2",
        topic: "Timing attacks",
        prompt: "In Python, why use `hmac.compare_digest(computed, header)` instead of `computed == header`?",
        options: [
          "It converts base64 automatically",
          "It prevents timing attacks by comparing signatures in constant time",
          "It skips case sensitivity",
          "It is required by Shopify's API version",
        ],
        correctIndex: 1,
        explanation: "Standard `==` returns early on the first mismatched byte, leaking timing info. Always use constant-time comparison.",
      },
      {
        id: "sh-3",
        topic: "Duplicate deliveries",
        prompt: "Shopify explicitly warns that webhooks can be delivered more than once. Which header uniquely identifies a webhook event for deduplication?",
        options: ["Content-Type", "X-Shopify-Webhook-Id", "Host", "Accept"],
        correctIndex: 1,
        explanation: "Store `X-Shopify-Webhook-Id` with a UNIQUE constraint to ignore duplicate retries safely.",
      },
      {
        id: "sh-4",
        topic: "Timeout handling",
        prompt: "What happens if your endpoint takes 15 seconds or returns HTTP `500` to Shopify?",
        options: [
          "Shopify deletes your store",
          "Shopify treats it as failed and retries multiple times with backoff",
          "Shopify converts it to an email",
          "Nothing — Shopify never retries",
        ],
        correctIndex: 1,
        explanation: "Respond with `2xx` quickly after saving the event durably; otherwise Shopify retries and may eventually drop the subscription.",
      },
      {
        id: "sh-5",
        topic: "Invalid signature response",
        prompt: "If HMAC signature verification fails, which status code should your webhook return?",
        options: ["200 OK", "401 Unauthorized", "302 Found", "204 No Content"],
        correctIndex: 1,
        explanation: "Return `401 Unauthorized` and do NOT process or store the untrusted payload as a verified order.",
      },
    ],
  },
  {
    slug: "docker",
    title: "Docker",
    category: "Docker",
    studyTitle: "Docker Get Started",
    studyUrl: "https://docs.docker.com/get-started/",
    keyConcepts: ["Layer caching", "Docker Compose", "Volumes", "Never bake .env into image"],
    questions: [
      {
        id: "dk-1",
        topic: "Layer caching",
        prompt: "In a Dockerfile, why copy `requirements.txt` and run `pip install` BEFORE copying the rest of your app code?",
        options: [
          "It makes the container larger",
          "So Docker reuses the cached dependency layer when only app code changes",
          "Python cannot run otherwise",
          "It disables networking",
        ],
        correctIndex: 1,
        explanation: "Copying dependencies first dramatically speeds up rebuilds by keeping the install layer cached.",
      },
      {
        id: "dk-2",
        topic: "Data persistence",
        prompt: "If you run PostgreSQL in Docker WITHOUT a volume and remove the container, what happens to your data?",
        options: [
          "It's permanently lost when the container is removed",
          "Docker uploads it to GitHub automatically",
          "It moves into RAM forever",
          "Nothing happens",
        ],
        correctIndex: 0,
        explanation: "Container filesystems are ephemeral. Mount a named volume to persist PostgreSQL data across restarts.",
      },
      {
        id: "dk-3",
        topic: "Secret hygiene",
        prompt: "Where should production API keys be passed to a Docker container?",
        options: [
          "COPY `.env` into the image",
          "Put them inside `ENV` in the public Dockerfile",
          "Inject them at runtime via environment variables / secret manager",
          "Commit them in `docker-compose.yml`",
        ],
        correctIndex: 2,
        explanation: "Anything baked into an image layer can be extracted by anyone who pulls the image.",
      },
      {
        id: "dk-4",
        topic: "Container logs",
        prompt: "Which command shows live logs from a running container named `integration-api`?",
        options: [
          "docker rm integration-api",
          "docker logs -f integration-api",
          "docker pull integration-api",
          "docker build integration-api",
        ],
        correctIndex: 1,
        explanation: "`docker logs -f` streams stdout/stderr live so you can debug failures immediately.",
      },
      {
        id: "dk-5",
        topic: "Multi-container apps",
        prompt: "What tool defines and runs both your FastAPI service and PostgreSQL together locally with one command?",
        options: ["Docker Compose (`docker compose up`)", "Dockerfile only", "Git stash", "npm audit"],
        correctIndex: 0,
        explanation: "Docker Compose orchestrates services, internal DNS networking, and volumes from a single YAML file.",
      },
    ],
  },
  {
    slug: "debugging",
    title: "Debugging",
    category: "Testing / Debugging",
    studyTitle: "Audit Syntrix AI failure points",
    studyUrl: "https://syntrix-ai-nu.vercel.app/",
    keyConcepts: ["Reproduce first", "Correlation IDs", "Read bottom of stack trace", "Isolate layer by layer"],
    questions: [
      {
        id: "db-1",
        topic: "Troubleshooting order",
        prompt: "A customer says 'our Shopify orders stopped syncing to CRM 2 hours ago.' What is your FIRST move?",
        options: [
          "Rewrite the entire backend from scratch",
          "Check logs, HTTP status codes, and recent deploys/config changes to pinpoint the failing layer",
          "Tell the customer to clear browser cookies",
          "Paste random code into AI without checking logs",
        ],
        correctIndex: 1,
        explanation: "Good Implementation/Support Engineers isolate whether the break is upstream (Shopify), ingestion (HMAC/401), DB, or downstream (CRM/429/5xx) using logs first.",
      },
      {
        id: "db-2",
        topic: "Correlation IDs",
        prompt: "Why include a `correlation_id` (or `request_id`) in structured JSON logs?",
        options: [
          "To make log files colorful",
          "To trace one single order/webhook across multiple services and retries instantly",
          "To encrypt database columns",
          "To replace unit tests",
        ],
        correctIndex: 1,
        explanation: "Correlation IDs turn noisy multi-service logs into a single searchable timeline per transaction.",
      },
      {
        id: "db-3",
        topic: "Python tracebacks",
        prompt: "When reading a long Python traceback, where is the exact exception type and message located?",
        options: ["Line 1 at the very top", "At the very bottom line", "Only in the browser console", "It's hidden unless you use AI"],
        correctIndex: 1,
        explanation: "Python prints the call stack top-to-bottom and ends with the exact error class and message at the bottom.",
      },
      {
        id: "db-4",
        topic: "Binary search isolation",
        prompt: "Your webhook works locally in Postman, fails in production. What is the fastest diagnostic check?",
        options: [
          "Compare env vars (secret/URL), TLS/headers, and raw payload differences between local and prod",
          "Buy a faster laptop",
          "Restart Postman 5 times",
          "Delete your local `.env.local`",
        ],
        correctIndex: 0,
        explanation: "Most 'works on my machine' integration failures come from mismatched env secrets, trailing slashes, IP allowlists, or missing headers.",
      },
      {
        id: "db-5",
        topic: "Root cause fixes",
        prompt: "After fixing a production bug where a malformed payload crashed the worker, what prevents it from happening again?",
        options: [
          "Delete the log file",
          "Add a regression test reproducing that exact bad payload + clear validation error logging",
          "Hope the customer stops sending it",
          "Turn off error alerts",
        ],
        correctIndex: 1,
        explanation: "A regression test locks in the fix and proves the system handles edge cases gracefully.",
      },
    ],
  },
];

export const BADGE_DEFS: BadgeDef[] = [
  {
    slug: "sql-query-builder",
    title: "SQL Query Builder",
    shortLabel: "SQL Ready",
    requirement: "Score 80%+ on the SQL Quiz",
    core: true,
  },
  {
    slug: "api-mechanic",
    title: "API Mechanic",
    shortLabel: "API Ready",
    requirement: "Score 80%+ on the REST APIs Quiz",
    core: true,
  },
  {
    slug: "python-troubleshooter",
    title: "Python Troubleshooter",
    shortLabel: "Python/Debug",
    requirement: "Score 80%+ on Python or Debugging Quiz",
    core: true,
  },
  {
    slug: "webhook-architect",
    title: "Webhook Architect",
    shortLabel: "Webhooks",
    requirement: "Complete Integration Hub HMAC + Retries milestones",
    core: true,
  },
  {
    slug: "backend-ready",
    title: "Backend Ready",
    shortLabel: "Backend",
    requirement: "Score 80%+ on both FastAPI & PostgreSQL Quizzes",
    core: true,
  },
  {
    slug: "container-shipper",
    title: "Container Shipper",
    shortLabel: "Docker",
    requirement: "Score 80%+ on the Docker Quiz",
    core: true,
  },
  {
    slug: "interview-ready",
    title: "Interview Ready",
    shortLabel: "Interview Ready",
    requirement: "Earn 4+ core technical badges",
    core: false,
  },
];

export const ROLE_TIERS: RoleTierDef[] = [
  {
    id: "tier-1",
    label: "Tier 1 · Ready Now",
    compRange: "₹3.5–5.5 LPA",
    roles: ["Junior Web / Shopify Developer", "Technical Support Engineer (L1/L2)"],
    requiredBadgeCount: 0,
    requiredBadgeSlugs: [],
  },
  {
    id: "tier-2",
    label: "Tier 2 · Primary Target",
    compRange: "₹6–8 LPA",
    roles: [
      "Implementation Engineer",
      "Integration Engineer",
      "Technical Onboarding Specialist",
      "Shopify Integration Developer",
    ],
    requiredBadgeCount: 3,
    requiredBadgeSlugs: ["sql-query-builder", "api-mechanic"],
  },
  {
    id: "tier-3",
    label: "Tier 3 · Stretch & Long-Term",
    compRange: "₹8–14+ LPA",
    roles: [
      "AI Application Engineer",
      "Forward Deployed Engineer",
      "Associate Solutions Engineer",
    ],
    requiredBadgeCount: 5,
    requiredBadgeSlugs: ["backend-ready", "webhook-architect"],
    requireHubShipped: true,
  },
];

export function evaluateNewlyEarnedBadges(state: CareerStoreState): string[] {
  const passedTracks = new Set(
    state.quizAttempts.filter((a) => a.passed).map((a) => a.track_slug)
  );
  const existing = new Set(state.earnedBadges.map((b) => b.badge_slug));
  const eligible: string[] = [];

  if (passedTracks.has("sql")) eligible.push("sql-query-builder");
  if (passedTracks.has("rest-apis")) eligible.push("api-mechanic");
  if (passedTracks.has("python") || passedTracks.has("debugging")) {
    eligible.push("python-troubleshooter");
  }
  if (passedTracks.has("fastapi") && passedTracks.has("postgresql")) {
    eligible.push("backend-ready");
  }
  if (passedTracks.has("docker")) eligible.push("container-shipper");

  const hub = state.projects.find((p) => p.is_primary);
  if (hub) {
    const ms = state.milestones.filter((m) => m.project_id === hub.id);
    const hmacDone = ms.some((m) => m.title.toLowerCase().includes("signature") && m.completed);
    const retryDone = ms.some((m) => m.title.toLowerCase().includes("retr") && m.completed);
    if (hmacDone && retryDone) eligible.push("webhook-architect");
  }

  const coreCount = eligible.filter((slug) =>
    BADGE_DEFS.find((b) => b.slug === slug)?.core
  ).length;
  const totalCoreAfter = new Set([
    ...state.earnedBadges
      .map((b) => b.badge_slug)
      .filter((slug) => BADGE_DEFS.find((b) => b.slug === slug)?.core),
    ...eligible.filter((slug) => BADGE_DEFS.find((b) => b.slug === slug)?.core),
  ]).size;
  if (coreCount >= 4 || totalCoreAfter >= 4) eligible.push("interview-ready");

  return eligible.filter((slug) => !existing.has(slug));
}
