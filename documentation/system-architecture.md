# G-FON System Architecture

Comprehensive documentation of the data stores, retrieval pipeline, and chat application flow.

---

## 1. Azure AI Search

### 1.1 Index Schema

**Index:** `idx_funds_v1` (alias: `funds`)

| Field | Type | Searchable | Filterable | Sortable | Facetable | Retrievable | Analyzer / Notes |
|---|---|---|---|---|---|---|---|
| `chunk_id` | Edm.String | - | - | - | - | Yes | **Key field** |
| `chunk_text` | Edm.String | Yes | - | - | - | Yes | `tr.microsoft` analyzer, synonym map `tr-fund-synonyms` |
| `chunk_vector` | Collection(Edm.Single) | - | - | - | - | No | 3072-dim HNSW, cosine, int8 scalar quantization |
| `title_vector` | Collection(Edm.Single) | - | - | - | - | No | 3072-dim (multivector mode, optional) |
| `fund_code` | Edm.String | - | Yes | - | Yes | Yes | 2-4 uppercase letters |
| `fund_name` | Edm.String | Yes | Yes | - | - | Yes | `tr.microsoft` analyzer, synonym map |
| `category` | Edm.String | Yes | Yes | - | Yes | Yes | 12 valid Turkish categories, synonym map |
| `doc_type` | Edm.String | - | Yes | - | Yes | Yes | `fund_summary`, `fund_brochure`, `fund_recommendation`, `market_commentary` |
| `benchmark` | Edm.String | - | - | - | - | Yes | Comparison index (e.g. "BIST 100") |
| `tax_individual` | Edm.Double | - | Yes | Yes | - | Yes | Withholding tax % for individuals |
| `tax_corporate` | Edm.Double | - | Yes | Yes | - | Yes | Withholding tax % for corporates |
| `mgmt_fee` | Edm.Double | - | Yes | Yes | - | Yes | Annual management fee % |
| `ipo_date` | Edm.DateTimeOffset | - | Yes | Yes | - | Yes | Fund launch date |
| `is_recommended` | Edm.Boolean | - | Yes | - | Yes | Yes | Recommended fund flag |
| `fund_size` | Edm.Double | - | Yes | Yes | - | Yes | Total portfolio value (TL) |
| `investor_count` | Edm.Int64 | - | Yes | Yes | - | Yes | Active investor count |
| `latest_price` | Edm.Double | - | - | - | - | Yes | Current NAV per unit |
| `risk_value` | Edm.Int32 | - | Yes | Yes | Yes | Yes | Risk level 1-7 |
| `report_date` | Edm.DateTimeOffset | - | Yes | Yes | - | Yes | Content freshness date |
| `chunk_index` | Edm.Int32 | - | - | Yes | - | Yes | Chunk sequence number |

### 1.2 Semantic Configuration

- **Name:** `fund-semantic-config`
- **Ranking order:** `BoostedRerankerScore` (compatible with freshness scoring)
- **Title field:** `fund_name`
- **Content field:** `chunk_text` (prioritized)
- **Keyword fields:** `category`, `fund_code` (prioritized)
- **Captions:** Extractive (3 max)
- **Answers:** Extractive (3 max)

### 1.3 Scoring Profile

- **Name:** `freshness-boost`
- **Field:** `report_date`
- **Boost factor:** 5.0
- **Duration:** 30 days
- **Interpolation:** Linear
- **Aggregation:** Sum

### 1.4 Synonym Map (`tr-fund-synonyms`)

17 Turkish financial term groups in Solr format. Examples:

```
borc senedi, borc senedi, tahvil, bono, borclanma araci, borclanma araci
kisa vade, kisa vade, short duration
yonetim ucreti, yonetim ucreti, management fee
stopaj, withholding tax
oneri, oneri, tavsiye, recommendation
piyasa yorumu, market commentary, haftalik piyasa yorumu
```

### 1.5 Suggester

- **Name:** `sg`
- **Source fields:** `fund_name`, `fund_code`, `category`
- Used by the `/api/autocomplete` endpoint

### 1.6 Document Types in the Index

**Type A: Fund Summaries (72 documents)**

One document per fund, built from `fund_list_enriched.json`. Contains structured metadata (name, category, strategy, benchmark, fees, taxes, pricing). Document ID: `{fund_code}_summary_0`.

**Type B: Brochure Chunks (~250+ documents)**

Extracted from PDF markdown files in `funds_pdf_markdown/`. Chunked with max 2000 chars, 200-char overlap, preferring paragraph then line then word boundaries. Document ID: `{fund_code}_brochure_{chunk_index}`.

**Type C: Fund Recommendations**

From recommendation reports. Filtered with `doc_type eq 'fund_recommendation'`, ordered by `report_date desc` with freshness scoring.

**Type D: Market Commentary**

Weekly/periodic market commentary chunks. Filtered with `doc_type eq 'market_commentary'`, always queried with recency ordering.

### 1.7 Data Ingestion (`scripts/ingest_funds.py`)

- **Source:** `fund_list_enriched.json` + `funds_pdf_markdown/` PDFs
- **Embedding model:** `text-embedding-3-large` (3072-dim)
- **Batch size:** 16 texts per embedding call, 100 docs per upload
- **Rate limiting:** 1s delay per batch, exponential backoff on 429s (up to 5 retries)
- **Text truncation:** 32,000 chars max per embedding
- **Upload method:** `merge_or_upload_documents()`
- **Enrichment:** Regex extraction of tax rates, fees, dates (DD.MM.YYYY to ISO 8601), risk values from brochure markdown

### 1.8 How AI Search Is Queried

Three search strategies are used depending on the route:

#### Hybrid Search (`_hybrid_search`)

Used by: `SEMANTIC_SEARCH`, `HYBRID`, `CHAIN` routes.

```python
search_kwargs = {
    "search_text": query,                              # BM25 full-text
    "vector_queries": [VectorizableTextQuery(          # Integrated vectorizer
        text=query, k_nearest_neighbors=50, fields="chunk_vector"
    )],
    "query_type": "semantic",                          # Semantic reranking
    "semantic_configuration_name": "fund-semantic-config",
    "query_caption": "extractive",
    "query_language": "tr-tr",
    "top": 10,
}
# Optional: filter_expr, scoring_profile, order_by, semantic answers, debug
```

Has a 5-level fallback chain: removes filter_mode, then semantic answers, then debug, then query language, then collapses multivector.

#### Filter Search (`_filter_search`)

Used by: `FILTER_SEARCH` route.

Queries `doc_type eq 'fund_summary'` with optional `is_recommended eq true`. If recommendations requested, also queries `doc_type eq 'fund_recommendation'` with semantic ranking + freshness boost and merges results.

#### Market Search (`_market_search`)

Used by: `MARKET_SEARCH`, `HYBRID`, `CHAIN` routes.

```python
search_kwargs = {
    "search_text": query,
    "filter": "doc_type eq 'market_commentary'",
    "vector_queries": [VectorizableTextQuery(...)],
    "query_type": "semantic",
    "order_by": ["report_date desc"],
    "scoring_profile": "freshness-boost",
    "top": 5,
}
```

### 1.9 OData Filter Builder (`filter_builder.py`)

Constructs safe OData filter expressions with allowlist validation:

- `doc_types`: Whitelist `{fund_summary, fund_recommendation, market_commentary}`
- `categories`: Normalized against 12 valid Turkish categories with ASCII-folded aliases
- `fund_codes`: Regex `^[A-Z]{2,4}$`
- `is_recommended`: Boolean only
- `risk_value_min/max`: Range 1-7

Multiple values within a field are ORed; across fields are ANDed.

### 1.10 Feature Flags

| Env Var | Default | Effect |
|---------|---------|--------|
| `AISEARCH_USE_SEMANTIC_ANSWERS` | `true` | Enable extractive answers |
| `AISEARCH_QUERY_LANGUAGE` | `tr-tr` | Query language code |
| `AISEARCH_USE_FRESHNESS_PROFILE` | `true` | Enable recency scoring |
| `AISEARCH_USE_STRICT_POSTFILTER` | `false` | strictPostFilter vs preFilter |
| `AISEARCH_USE_MULTIVECTOR` | `false` | Search title_vector too |
| `AISEARCH_ENABLE_AGENTIC` | `true` | Agentic retrieval via REST |
| `AZURE_SEARCH_AGENTIC_RETRIEVE_URL` | (required when agentic enabled) | Azure Search endpoint for agentic retrieve |
| `AISEARCH_LOG_SUBSCORES` | `true` | Log detailed score components |
| `AISEARCH_VECTOR_K` | `50` | Vector k-NN result limit (10-100) |

### 1.11 Agentic Retrieval

Azure AI Search's [agentic retrieval](https://learn.microsoft.com/azure/search/agentic-retrieval) lets an LLM decompose a user query into subqueries, run them in parallel against the index, rerank per-subquery, and merge the results. The feature is **enabled** (`AISEARCH_ENABLE_AGENTIC=true`) as of March 2026.

#### How It Works

The IntentRouterV2 exposes AGENTIC as route 8. The LLM router directs complex multi-part queries to this route; simple queries continue on HYBRID/CHAIN. System prompt examples guide the routing decision.

**End-to-end flow:**

```
Query → Intent Router (LLM) → AGENTIC decision
  → Guardrails check (AISEARCH_ENABLE_AGENTIC flag)
  → REST POST to Azure endpoint (query, top=8, 20s timeout)
  → Parse results (chunk_text, fund_name, doc_type, reranker scores)
  → Build context + citations → LLM generation
  → Fallback: HYBRID (if endpoint fails or returns empty)
```

#### Configuration

| Env Var | Value | Purpose |
|---------|-------|---------|
| `AISEARCH_ENABLE_AGENTIC` | `true` | Enable agentic retrieval path |
| `AZURE_SEARCH_AGENTIC_RETRIEVE_URL` | Azure Search endpoint URL | REST endpoint for agentic retrieve calls |

#### What It Adds Over HYBRID

Multi-query fan-out against the same index: N paraphrased subqueries run in parallel, covering distinct retrieval angles for complex queries. This addresses the gap where the classic pipeline issues one query per index per route without decomposing a single question into multiple retrieval angles.

#### Observability

- Backend logs prefixed with `[AGENTIC]` (start, result count, per-result scores, completion, errors)
- Sky-blue route badge in the chat UI
- Sky-blue source badge in the evidence panel
- Bold tool trace step in the chat panel

#### Coverage Mapping (vs. Classic Pipeline)

| Agentic Retrieval Feature | Current Implementation | Coverage |
|---------------------------|------------------------|----------|
| Parallel multi-source retrieval | `HybridExecutor` runs fund + market search in parallel via `ThreadPoolExecutor` | ~70% |
| Chat history as retrieval input | Intent router feeds last 4 messages to the routing LLM | ~80% |
| Query rewriting with context | `CHAIN` route rewrites the fund query via LLM using market context + macro signals | ~60% |
| Semantic reranking | Semantic ranker (`fund-semantic-config`) applied on every hybrid search call | ~70% |
| Result merging + deduplication | Both `HYBRID` and `CHAIN` merge result sets and reindex citations sequentially | ~75% |
| Structured citations | Full citation objects with `sourceType`, `identifier`, `title`, `excerpt`, `confidence` | ~80% |
| **Multi-query fan-out** | **AGENTIC route decomposes query into subqueries, runs in parallel** | **New** |

#### When to Reconsider Disabling

- If agentic retrieval consistently adds latency without relevance improvement on production queries
- If Azure Search changes the agentic endpoint API in ways that break compatibility

---

## 2. PostgreSQL Database

### 2.1 Connection Details

- **Server:** `pg-gfon.postgres.database.azure.com` (Azure Database for PostgreSQL v16)
- **Database:** `gfon`
- **Tier:** Burstable B1ms (1 vCore, 2 GiB RAM)
- **SSL:** `sslmode=require` mandatory

**Users:**

| User | Purpose | Permissions |
|------|---------|-------------|
| `gfonadmin` | Admin/maintenance | Full administrative |
| `gfon_writer` | Data ingestion scripts | SELECT, INSERT, UPDATE, DELETE |
| `gfon_readonly` | Backend runtime | SELECT only |

### 2.2 Table Schemas

#### `funds` - Fund Master Data (72 rows)

```sql
CREATE TABLE funds (
    code        VARCHAR(10) PRIMARY KEY,
    title_tr    TEXT NOT NULL,
    title_en    TEXT,
    category_tr TEXT,
    category_en TEXT,
    alias_tr    TEXT,
    alias_en    TEXT
);
```

#### `fund_prices` - Price Time Series (~1,656 rows)

```sql
CREATE TABLE fund_prices (
    fund_code          VARCHAR(10) REFERENCES funds(code),
    trade_date         DATE NOT NULL,
    price              DECIMAL(12,6) NOT NULL,
    shares_outstanding BIGINT,
    investor_count     INTEGER,
    fund_size          DECIMAL(18,2),
    PRIMARY KEY (fund_code, trade_date)
);

CREATE INDEX idx_prices_date ON fund_prices(trade_date);
CREATE INDEX idx_prices_fund ON fund_prices(fund_code, trade_date DESC);
```

#### `fund_returns` - Computed Returns

```sql
CREATE TABLE fund_returns (
    fund_code   VARCHAR(10) REFERENCES funds(code),
    as_of_date  DATE NOT NULL,
    return_1d   DECIMAL(8,4),   -- 1-day return %
    return_7d   DECIMAL(8,4),   -- ~1-week return % (LAG 5 trading days)
    return_30d  DECIMAL(8,4),   -- ~1-month return % (LAG 20 trading days)
    PRIMARY KEY (fund_code, as_of_date)
);

CREATE INDEX idx_returns_fund ON fund_returns(fund_code, as_of_date DESC);
```

### 2.3 Data Ingestion (`scripts/seed_db.py`)

1. Loads `fund_list_enriched.json`
2. UPSERTs fund metadata into `funds` table
3. UPSERTs price data into `fund_prices` (parsing Turkish date format DD.MM.YYYY, extracting TARIH, FIYAT, TEDPAYSAYISI, KISISAYISI, PORTFOYBUYUKLUK)
4. Computes returns via SQL window functions:

```sql
INSERT INTO fund_returns (fund_code, as_of_date, return_1d, return_7d, return_30d)
SELECT
    fund_code, trade_date,
    ROUND(((price / NULLIF(LAG(price, 1) OVER w, 0)) - 1) * 100, 4),
    ROUND(((price / NULLIF(LAG(price, 5) OVER w, 0)) - 1) * 100, 4),
    ROUND(((price / NULLIF(LAG(price, 20) OVER w, 0)) - 1) * 100, 4)
FROM fund_prices
WINDOW w AS (PARTITION BY fund_code ORDER BY trade_date)
ON CONFLICT (fund_code, as_of_date) DO UPDATE SET ...;
```

### 2.4 Runtime Queries

#### Price Query (`_price_query`) - Used by TIME_SERIES route

```sql
SELECT title_tr FROM funds WHERE code = %s;

SELECT trade_date, price, fund_size, investor_count
FROM fund_prices WHERE fund_code = %s
ORDER BY trade_date DESC LIMIT 30;

SELECT as_of_date, return_1d, return_7d, return_30d
FROM fund_returns WHERE fund_code = %s
ORDER BY as_of_date DESC LIMIT 1;
```

Output formatted as Turkish text with percentage returns for LLM context.

#### Price History API (`get_prices`) - `/api/prices?fund=GTA&days=30`

```sql
SELECT p.trade_date, p.price, p.fund_size, p.investor_count,
       r.return_1d, r.return_7d, r.return_30d
FROM fund_prices p
LEFT JOIN fund_returns r ON p.fund_code = r.fund_code AND p.trade_date = r.as_of_date
WHERE p.fund_code = %s
ORDER BY p.trade_date DESC LIMIT %s;
```

Returns JSON with full price + return history.

#### Top Movers API (`get_movers`) - `/api/movers?limit=14`

```sql
-- Finds latest date with returns data, then:
SELECT r.fund_code, COALESCE(f.title_tr, r.fund_code) AS fund_name,
       COALESCE(f.category_tr, '') AS category,
       r.return_1d, p.price AS latest_price
FROM fund_returns r
LEFT JOIN funds f ON f.code = r.fund_code
LEFT JOIN fund_prices p ON p.fund_code = r.fund_code AND p.trade_date = r.as_of_date
WHERE r.as_of_date = %s AND r.return_1d IS NOT NULL
ORDER BY r.return_1d DESC NULLS LAST LIMIT %s;

-- Same query with ASC for losers
```

#### LLM-Generated SQL (`_sql_structured_query`) - Used by SQL route

1. LLM generates SQL from user query + optional `sql_hint`
2. SQL validated via `validate_select_sql()` (SELECT-only allowlist)
3. Safety limit applied via `ensure_limit(sql_text, default_limit=100)`
4. Executed with `psycopg2`, results formatted for LLM context
5. Falls back to filter search on validation/execution failure

### 2.5 API Endpoints Serving Database Data

| Endpoint | Method | Params | Source |
|----------|--------|--------|--------|
| `/api/prices` | GET | `fund` (required), `days` (1-365, default 30) | `fund_prices` + `fund_returns` |
| `/api/movers` | GET | `limit` (4-40, default 14) | `fund_returns` + `funds` + `fund_prices` |
| `/api/chat/stream` | POST | (implicit) | `fund_prices` + `fund_returns` via TIME_SERIES/SQL routes |

---

## 3. Chat Application Flow

### 3.1 Architecture Overview

```
User Input
    |
    v
[MessageComposer] -- Enter to send, Shift+Enter newline
    |
    v
[page.tsx handleSend] -- adds user msg, creates empty assistant msg
    |
    v
[POST /api/chat (Next.js route.ts)] -- proxies to Flask, 2-min timeout
    |
    v
[POST /api/chat/stream (Flask api_server.py)] -- spawns worker thread
    |
    +---> [PII Filter] -- checks for personal data
    |         |
    |         +--> thread01 (clean) or thread02 (PII-secure)
    |
    +---> [Intent Router V2] -- LLM-first routing with heuristic fallback
    |         |
    |         +--> RouteDecision: route, confidence, filters, sql_hint, plan
    |
    +---> [Retrieval Executor] -- route-specific strategy
    |         |
    |         +--> Azure AI Search (hybrid/filter/market/agentic)
    |         +--> PostgreSQL (time series/SQL)
    |         +--> Parallel/chained combinations
    |
    +---> [LLM Generation] -- GPT-5-mini, max_completion_tokens=10000
    |
    v
[SSE Stream] -- events yielded to frontend via ProgressEmitter
    |
    v
[ChatPanel + ChatMessage] -- renders markdown, citations, tool trace
```

### 3.2 Frontend Flow

**Message Composition** (`src/components/chat/message-composer.tsx`):
- Auto-expanding textarea (max 140px)
- Enter to send, Shift+Enter for newline
- Disabled during streaming
- 2000-char limit per message

**Chat Panel** (`src/components/chat/chat-panel.tsx`):
- Renders message history with Framer Motion animations
- Shows tool trace steps in real-time (spinner = running, checkmark = completed, X = error)
- Auto-scrolls when near bottom
- Quick prompt chips for initial state

**Chat Message** (`src/components/chat/chat-message.tsx`):
- Markdown rendering via `react-markdown` with `remarkGfm`
- Citation links `[1]`, `[2]` rendered as clickable chips
- Intent badge, routing decision badge, PII indicator
- Hover highlighting for active citation

**API Route** (`src/app/api/chat/route.ts`):
- Validates request with Zod schema
- Sends last 20 messages as history
- Proxies SSE stream from Flask backend
- Fallback: if SSE fails (5XX/timeout), calls legacy `/api/chat` JSON endpoint and converts to simulated SSE stream

### 3.3 Backend Processing Pipeline

#### Step 1: PII Detection

Every message is checked for personal data (TC kimlik, IBAN, phone, email, names).

- **No PII:** `thread01` (clean context), original message used
- **PII detected:** `thread02` (secure context), redacted text used for retrieval, system prompt switches to `PII_SECURE` mode

Thread-aware history filtering ensures PII doesn't leak across contexts:
- In `thread01`: messages from `thread02` use redacted versions
- In `thread02`: all messages included as-is

#### Step 2: Intent Routing (`src/intent_router_v2.py`)

**LLM-first routing** (mode=`hybrid`):

1. Sends query + last 4 history messages to GPT-5-nano with JSON mode
2. LLM returns structured decision: route, confidence, reasoning, filters, sql_hint, plan
3. If LLM fails (timeout or parse error): falls back to heuristic router

> **Note:** GPT-5 reasoning models only support `temperature=1` (default), so routing and SQL generation are less deterministic than with GPT-4.1-mini. Consider adding retries or validation if you see inconsistent behavior in production.

**Available routes:**

| Route | When Used | Data Source |
|-------|-----------|-------------|
| `FILTER_SEARCH` | Structured fund lookups, recommendations | AI Search (filter on `fund_summary`) |
| `SEMANTIC_SEARCH` | Similarity, thematic, descriptive queries | AI Search (hybrid search) |
| `MARKET_SEARCH` | Market commentary, macroeconomic context | AI Search (filter on `market_commentary`) |
| `TIME_SERIES` | Fund price/return history, trends | PostgreSQL (`fund_prices` + `fund_returns`) |
| `SQL` | Numeric aggregations, rankings, counts | PostgreSQL (LLM-generated SQL) |
| `HYBRID` | General queries needing both fund + market context | AI Search (parallel: fund + market) |
| `CHAIN` | Market-driven fund selection | AI Search (market first, then refined fund search) |
| `AGENTIC` | Complex multi-part queries needing multi-query fan-out | AI Search agentic retrieval REST API |

**Heuristic fallback** (`src/query_router.py`):

Pattern matching on Turkish keywords:
- `onerilen|tavsiye` -> STRUCTURED_LOOKUP
- `hakkinda|bilgi ver` -> FUND_INFO
- `karsilastir|versus` -> COMPARISON
- `piyasa|market|faiz` -> MARKET_INFO
- `fiyat|getiri|performans` -> TIME_SERIES
- Multiple fund codes -> COMPARISON
- Single fund code -> FUND_INFO
- No match -> GENERAL

#### Step 3: Retrieval Execution (`src/retrieval_executors.py`)

Each route has a dedicated executor class:

**FilterSearchExecutor:**
- Queries AI Search with `doc_type eq 'fund_summary'`
- Optionally adds `is_recommended eq true`
- If recommendations requested, also fetches `fund_recommendation` docs with semantic ranking
- Merges both result sets

**SemanticSearchExecutor:**
- Runs hybrid search (BM25 + vector + semantic reranking)
- Applies OData filters from RouteDecision (categories, fund_codes, risk_value range, etc.)
- Zero-result fallback: retries without filter

**MarketSearchExecutor:**
- Runs hybrid search filtered to `doc_type eq 'market_commentary'`
- Always orders by `report_date desc` with freshness scoring

**TimeSeriesExecutor:**
- Extracts fund code from query via regex
- Queries PostgreSQL for last 30 prices + latest returns
- Formats as Turkish text for LLM context

**SqlExecutor:**
- LLM generates SQL from query + optional hint
- SQL validated (SELECT-only, allowlisted tables/functions)
- Safety limit enforced (max 100 rows)
- Executed against PostgreSQL
- Falls back to filter search on failure

**HybridExecutor:**
- Runs fund search + market search **in parallel** (ThreadPoolExecutor, 2 workers)
- 25-second combined timeout
- Merges results with reindexed citations

**ChainExecutor:**
- Fetches market commentary first
- Uses market context to derive a refined fund search query via LLM
- Runs refined query against AI Search
- Merges both result sets

#### Step 4: LLM Response Generation

```python
messages = [
    {"role": "system", "content": SYSTEM_PROMPT},       # or PII_SYSTEM_PROMPT
    {"role": "system", "content": f"Baglam:\n{context}"}, # Retrieved context
    *history[-10:],                                       # Last 10 conversation turns
    {"role": "user", "content": question},
]

response = openai.chat.completions.create(
    model="gpt-5-mini",
    messages=messages,
    max_completion_tokens=10000,
)
```

**System prompt rules:**
1. Answer only from provided context
2. Never fabricate information
3. No investment advice (add disclaimer)
4. Always mention fund codes
5. Give exact numerical data
6. Answer in Turkish, explain technical terms
7. Cite sources (brochure, recommendation report, market commentary)

**PII-secure additional rules:**
8. Never repeat user's personal data in response
9. Redirect personal data operations to branch/call center
10. Focus only on fund information

### 3.4 SSE Event Stream

Events are emitted in order via `ProgressEmitter` (thread-safe queue):

| Order | Event Type | Content |
|-------|-----------|---------|
| 1 | `pii_status` | `{hasPii, categories, thread, redactedText}` |
| 2 | `metadata` | `{intent, route, routeConfidence, sourcesUsed, artifacts, sessionId}` |
| 3+ | `progress` | `{step: {id, toolName, status, durationMs, inputSummary, outputSummary}}` |
| N | `text` | `{content: "word "}` (streamed word by word) |
| N+1 | `citations` | `{citations: [{id, sourceType, identifier, title, excerpt, confidence}]}` |
| Last | `done` | `{followUps: ["suggested question 1", ...]}` |

Error case: `error` event with `{message, code, requestId}`.

### 3.5 How Data Sources Are Merged

**Single-source routes** (FILTER_SEARCH, SEMANTIC_SEARCH, MARKET_SEARCH, TIME_SERIES, SQL):
- Context and citations come from one source
- No merging needed

**HYBRID route** (parallel merge):
1. Fund search and market search run in parallel
2. Fund search results form the primary context
3. Market commentary appended after fund results
4. Citations reindexed sequentially (fund 1..N, then market N+1..M)
5. Sources array contains both `["fund_summary", "market_commentary"]`

**CHAIN route** (sequential merge):
1. Market commentary fetched first
2. LLM derives a refined fund query from market context
3. Refined query run against AI Search
4. Both contexts concatenated (market first, then fund results)
5. Citations reindexed sequentially

**Zero-result fallback** (all routes):
- If filtered search returns empty, retry without filter
- If SQL fails, fall back to filter search
- If agentic endpoint unavailable, fall back to HYBRID

### 3.6 Conversation History

- Frontend sends last 20 messages with each request
- Backend uses last 10 for LLM context
- Intent router uses last 4 for routing decisions
- Thread-based filtering prevents PII leakage across conversation threads
- Session ID persisted in localStorage for continuity

### 3.7 API Endpoints Summary

| Endpoint | Method | Purpose | Data Source |
|----------|--------|---------|-------------|
| `/api/chat/stream` | POST | SSE streaming chat | AI Search + PostgreSQL + LLM |
| `/api/chat` | POST | JSON chat (legacy fallback) | AI Search + PostgreSQL + LLM |
| `/api/funds` | GET | List/filter funds | AI Search |
| `/api/prices` | GET | Price history | PostgreSQL |
| `/api/movers` | GET | Top gainers/losers | PostgreSQL |
| `/api/autocomplete` | GET | Fund name suggestions | AI Search (suggester) |
| `/api/session` | POST | Create session | In-memory |
| `/health` | GET | Health check | - |
| `/health/deps` | GET | Dependency readiness | AI Search + OpenAI + PII |

### 3.8 Key Configuration

```bash
# Routing
RETRIEVAL_ROUTER_MODE=hybrid   # heuristic | llm | hybrid

# Feature toggles
ENABLE_SQL_GENERATION=true
ENABLE_CHAIN_ROUTE=true
AISEARCH_ENABLE_AGENTIC=true

# Search tuning
AISEARCH_USE_SEMANTIC_ANSWERS=true
AISEARCH_USE_FRESHNESS_PROFILE=true
AISEARCH_VECTOR_K=50

# Frontend
BACKEND_URL=http://localhost:5001
```
