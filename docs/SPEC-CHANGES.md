# Changes from the original pilot specification

Decision date: 2026-10-28. Human authorization: integrate Acquisition into Sangam, fix go-live blockers, keep mail and calling manual. This ledger records product decisions; it does not approve professional advice, data rights or business milestones.

| Original specification | Implemented change | Why |
|---|---|---|
| Standalone Python/local desk and proposed normalized Postgres engine | Hosted Next.js Sangam module backed by a bounded, versioned workspace document in Postgres (5,000 leads / 32 MiB) | Delivers one authenticated workflow and atomic approvals/receipts. Normalization and background processing are future scale work; this release is sized for the pilot. |
| APN primary key; dedupe APN + owner | Workspace + county + APN identity, retaining current owner and source details | APNs can collide between counties; owner changes must not inherit the previous owner's contact clearance. |
| Broad automatic scoring/discovery/outreach pipeline | User-provided CSV with preview and explicit import; manual mail/call exports only | Matches the user's chosen route and avoids unreviewed data purchases or contacts. |
| Optional database isolation later in Sangam | Membership authorization, RLS, service-only atomic mutations, stale-version protection and audit now | A product must not expose one customer's leads to another or accept unreviewed browser writes. |
| General hosted sign-in without a specified domain boundary | Server-configured exact Clerk origin allowlist; missing/invalid configuration blocks access; production target `https://sangam.kahlalabs.com` | A valid session from an unapproved neighboring origin must not grant access. Request headers cannot expand the allowlist; production hosting remains private during verification. ClerkProvider is inside the document body to match the current Core 3 setup. |
| Sangam default live sender, cron discovery and paid AI/lookup jobs | Disabled at endpoints, jobs and provider wrappers; obsolete screens redirect to Acquisition | A forgotten route, environment flag or CLI command must not activate automatic outreach or costs. |
| General 'regulatory hurdles resolved' statement | Human-entered, dated evidence per gate and workspace; role-limited review | Preserves the human statement without inventing an attorney identity, source permission or hosted technical approval. |
| Data provenance primarily an operator checklist | Server-enforced source/date/permission evidence, import hash and preview binding | Prevents a direct API call or a different file from bypassing the reviewed import. |
| Template preapproval | Versioned reviewed templates plus exact recipient/content/evidence snapshots for each batch; approval expires after 24 hours | Approval must refer to the material actually exported; changes, suppression and expired evidence invalidate release. |
| DNC/litigator check before send | Per-phone dated evidence required for eligible exports, including the conservative pilot mail rule | Retains the existing pilot control. Whether mail can use a different policy is a separate reviewed policy change, not assumed here. |
| Outbound automation, VAPI qualification and cross-channel nurture | Human qualification, recorded outcomes and due follow-ups | Keeps calling manual and avoids recording/voice or texting integrations that were not authorized. |
| Automatic top-10 buyer alerts within 24h | Fit ranking, reviewed manual packets, delivery receipts and due tasks | An export is preparation, not delivery. Human receipts make the SLA auditable. |
| AI-generated buyer ranking/copy and 0–100 financial score in legacy Sangam | Deterministic buyer fit and original motivation score; operator-entered comps/underwriting | Keeps seller motivation separate from economics and avoids paid inference or invented comparable sales. |
| Test records in the same general workflow | Reserved fictional contacts and unusable practice export destinations | Practice mode must not become a bypass for releasing real leads without evidence. |
| Mutable contact history | Immutable reviewed destinations and evidence copies; late inbound opt-outs remain recordable | Phone/owner edits cannot erase call limits or revive a suppressed buyer. |
| Assumed launch and 90-day targets | Clock starts only from an evidenced real outreach receipt; synthetic work excluded | Test exercises must not manufacture business progress. Targets stay 2,000 unique leads, 20 offers and 1 signed contract. |
| Blanket 'fully compliant' mail, foreclosure timing and definitive legislative statements | Evidence-driven operating controls; legal conclusions remain for qualified review | Software controls are not a legal opinion. The original AB 1850 narrative is not adopted as verified law. |
| 500 mail pieces/month toward 2,000 leads/90 days | Volume gap called out, targets unchanged | Three months yields 1,500 pieces before repeats; additional unique manual calls/mail or a revised plan are needed. |
| Roughly $600–750 monthly operating budget | Kept as an unverified planning assumption; product hosting/auth/database/support are additional | No current subscription or vendor quote is implied. No services were purchased. |
| Next.js default build backend | Supported Webpack production build | Turbopack's CSS worker hit a workstation port restriction; Webpack compiled and passed the production route smoke checks. |
| Unlocked older dependencies and no release tests | Lockfile, patched dependencies, CI, domain/HTTP/database tests and release checklist | Reproducible installs and verified tenant/outreach boundaries are go-live prerequisites. |
| Existing Sangam subscription price/MRR text | No claim of live billing, paid plans or current MRR | Billing, customer terms, support and entitlement enforcement must be designed before a paid public launch. |

## Unchanged intent

Kahla Labs LLC operates the pilot in Riverside and San Bernardino Counties. The original 17 ZIP codes, seller scoring weights and score threshold of 8 remain. Humans negotiate, execute contracts and close. Actual contract and disclosure references are required before disposition; profits and assignment fees are recorded only from real evidence.

## Release evidence

See the implementation ledger and deployment guide for test results and outstanding deployment steps. A passed test suite does not mark a professional, commercial or operational gate complete.


## Automated export processing and decision-tree release —2026-10-28

User authorization: build sourcing and matching into the live app, keep mail/calling manual. Source choice: **PropStream exports only for now**. The following supersedes earlier descriptions of background processing as future work.

| Original or earlier implementation | Change | Why |
|---|---|---|
| Nightly provider pulls/API if available | Upload an authorized PropStream export; durable background jobs validate, dedupe, score and match it; scheduled refreshes use existing data | Matches the selected data route without assuming API access or scraping rights. The export step remains manual. |
| One bounded operational JSON document | Separate normalized source, rule-version, job, research-record, decision-history and automation-audit tables | Avoids turning the manual transaction document into an ingestion history store. |
| Fixed seller/buyer rubric only | Editable typed decision trees with immutable published versions, dry runs, conditions and stable hashes | Explains fit and supports controlled tuning while keeping original seller weights/8-point threshold as the default. |
| Missing signals treated only as absent score | Unknown conditions produce review; unknown ranking facts produce score ranges | Avoids manufacturing facts or silently passing missing buyer rehab/price criteria. |
| Tenant-controlled ranking | Independent source, freshness, suppression, county, practice and buyer/contract constraints | A custom rule cannot remove the platform requirements. |
| Automatic top10buyer alerts | Automatic buyer reevaluation after relevant saved changes and scheduled refresh; results remain in-app | Speeds selection while preserving manual packet approval and delivery. |
| Refresh could be mistaken for new collection | Original source dates and exact facts stay unchanged on refresh | Prevents stale data appearing newly sourced. |
| Best-effort nightly script | Durable idempotent jobs, leases, bounded retries and monthly processing caps | Recovers interrupted requests and avoids duplicate work or runaway processing. |
| Source permission checked at first import | Current source rights checked at collection, commit, promotion and manual batch/packet preparation/export | Revocation must stop new use even after a lead enters Acquisition. |
| Single research list | Pages of250 records plus independent record lookup | Makes every accepted500-row export reviewable without an unbounded browser response. |
| Production setup only | Verified-domain login, isolated practice workspace, protected previews and production-only scheduler secret | Separates real operation from testing and protects job endpoints. |

No automated messages/calls, actual business milestones, legal approvals, source licenses, paid data services, billing, or subscription entitlements are created by this release. Hosting/database processing may consume existing plan allowances; no new paid plan is purchased. Existing production backup/recovery and real evidence prerequisites remain.

## Operating features and free public data — 2026-10-29

User authorization: continue development autonomously, add free data sources and five useful features for operating the business. This expands the earlier PropStream-only source preference; mail and calling remain manual. The table records this build's scope. Deployment and live verification are separate release evidence, not implied by an entry here.

| Original or earlier implementation | Change | Why |
|---|---|---|
| Vendor list exports, with later API access contemplated | Public-source catalog and an explicit single-property Census address lookup; FEMA county context and Riverside city permits show clear holds | Adds a verified free lookup without claiming context data is a fresh motivated-seller list. Census receives only the address after confirmation. Current FEMA terms remain unverified and the Riverside feed returned 403. |
| One MAO calculation from entered underwriting | Saved base/downside/upside profit scenarios with rehab contingency, buyer ceiling, seller MAO, assignment spread, operating costs and projected net | Shows uncertainty and costs that a gross assignment fee hides. Missing inputs remain unknown; scenarios neither change actual offers nor count as income. |
| Separate seller and buyer follow-up lists | A prioritized daily work queue with contract deadlines, buyer replies, seller next steps and blocked prerequisites | Makes the next human action easier to find. Viewing or clearing preparation work does not send outreach or mark a deal complete. |
| Buyer matches, packet preparation and delivery receipts | Contract-specific buyer follow-up plans, conversation/offer history and offer withdrawal tracking | Distinguishes intended follow-up from actual buyer responses and executed assignments. Planned tasks do not create contact receipts, deposits or revenue. |
| Weekly/monthly KPI review plus gate checklist | Private-pilot readiness view with the current real funnel, contract risks, recorded net cash and existing 90-day launch metrics | Separates technical/operating readiness from business results, and estimates from received money. The launch clock still requires an evidenced real touch. |

The autonomous part is validation, scoring, explained matching, refreshing authorized records and preparing the next action. Human work still includes acquiring authorized PropStream exports, reviewing source rights and batches, mailing, calling, negotiation, signatures and closing. These features do not promise a profitable deal or provide unattended end-to-end selling.

### Source and budget assumptions changed

- The Census Geocoder is separate from the Census Data API. Current Data API guidance requires a key for **all** ACS queries, so the old keyless 500-query assumption is not used. No key was registered.
- No additional functioning free Inland Empire foreclosure, delinquency, probate or code-violation feed with verified reuse rights was established. The public-data catalog labels availability and limits explicitly. The existing authorized PropStream workflow remains the source of operational seller leads.
- Address lookups require a confirmed property request, current applicable source permission and a durable reservation: at most 20 attempts per workspace in a rolling 24 hours and one attempt per property per minute. Failed attempts count. Results do not silently replace addresses or change motivation, consent or contact clearance.
- No new paid service or subscription was purchased for these features. Free source access does not eliminate hosting, storage, authentication, mail, phone, data-licensing or human operating costs. The original budget remains a planning assumption; modeled profit is not collected cash and excludes tax and any unallocated overhead.

See [Free public-data sources](FREE-DATA-SOURCES.md) for verified endpoints, source dates, access failures and integration limits. Paid public SaaS billing, entitlements and self-service customer onboarding are not represented as complete by this build.


## Friend pilot and environment labels · December 2, 2026

| Change from the original plan | Why |
| --- | --- |
| Host a standalone DEV lab on a dedicated static site and offer an offline copy with the same four invented properties and three invented buyers. Label the connected app with its hosting environment. | A wholesaler can test the workflow and return a summary without a production account or access to Kahla's records. |
| Display the score evidence and apply four buyer criteria to a simulated contract. | The tester can explain why one opportunity qualifies and why a particular buyer fits. |
| Start the friend's real-data trial with their own permitted inbound inquiries in a separate workspace. Use the county assessor to check individual parcels. | The operator chose zero paid data spend. The vendor terms reviewed December 2 restrict using PropWire records or summaries in a third-party product. |
| Add an illustrative percentage worksheet calculated on a gross assignment fee. | The parties can evaluate pricing while they establish their roles, data rights and any legally supportable compensation agreement. |

The app build flagged the existing Next.js version. This branch updates Next.js from 16.4.3 to 16.4.6 to clear the dependency audit and release checks.

See the [friend pilot guide](FRIEND-PILOT.md) for the exercise, data sources and compensation questions.

## Customer dashboard and illustrated walkthrough · December 2, 2026

| Change from the original operating dashboard | Why |
| --- | --- |
| Give prospective customers a shareable Product guide with an illustrated example, alongside the working DEV desk. | A wholesaler can learn what software access includes and try the decisions before bringing seller records or signing in. |
| Plot each sample score against the eight-point research threshold and expose each buyer's four criteria. | The tester can explain both a shortlist decision and a buyer exclusion. The points express research priority. Seller interest and a buyer's offer require their own evidence. |
| Show permitted first-party intake, county parcel lookups and vendor-use restrictions in a dedicated Data sources view. | Testing with another business requires a clear source for each field and permission to use the records in that workspace. |
| Visualize the gross fee split and add a monthly software-value question to the downloadable practice notes. | The friend can evaluate software pricing separately from deciding whether a real contract or compensation agreement supports any payment. |
| Build the demo with local daisyUI controls, a shadcn comparison table and an embedded Higgsfield illustration. Provide editable Figma wireframes and an offline file. | The same guide works during a sales call or offline, without credentials, third-party image requests or access to another operator's data. |

[Product guide](https://sangam-partner-dev.vercel.app/#product-guide) · [Design and verification notes](DEV-DESIGN-REVIEW.md)

## Buyer pricing and customer value test · December 2, 2026

| Change | Reason |
| --- | --- |
| Focus the customer offer on independent wholesalers who bring seller leads and a known buyer roster. | Data discovery and marketplaces are already available. This customer needs to know whether the contract still fits their buyers after costs, repairs or price change. |
| Expose four editable assumptions, exact buyer exclusions and a conditional seller-price ceiling. | A wholesaler can distinguish a price problem from a repair limit and see which revision would change the outcome. |
| Compare a dated buyer reply with the modeled price and net, then export a decision brief. | It matters whether a number came from a buyer or a worksheet. A partner can reproduce the arithmetic and decide which terms need confirmation. |
| Offer a two-case trial scorecard with a usual-workflow comparison and optional willingness-to-pay question. | A speed claim needs timed, correct decisions. The tester can record a slower or assisted result, and can quote zero as the value of access. |
| Deploy the revised fictional demo separately and prepare the signed-contract integration in the existing release pull request. | The friend can test immediately while real workspace permissions, source rights, suppressions and manual delivery continue to govern live business operations. |

[Interactive deal test](https://sangam-partner-dev.vercel.app/#deal-test/ie-101) · [Product positioning and sources](WHOLESALER-PRODUCT.md) · [Test protocol](FRIEND-PILOT.md)
