# Test Sangam with a wholesaler

Give your friend the [Sangam DEV product guide](https://sangam-partner-dev.vercel.app/#product-guide). It opens without an account and explains what the wholesaler brings, what the software does and which decisions the wholesaler makes. **Open bungalow file** starts the exercise. The same four fictional properties are available in the standalone HTML file offline. Each browser keeps its own practice state.

| Environment | What belongs there |
| --- | --- |
| [DEV partner dashboard](https://sangam-partner-dev.vercel.app/) | Fictional deal stages, buyer fits and an illustrative fee worksheet. Anyone with the URL can run their own copy. |
| [PROD Acquisition](https://sangam.kahlalabs.com/acquisition) | Signed-in operators handling their own workspace’s approved data, reviewed batches and actual outcomes. |

## A ten-minute practice run

1. Open the product guide and locate **DEV · Fictional data** before changing anything.
2. Pick a fictional opportunity. Identify the source, the reason for its priority and the next decision. Compare it with a candidate that needs more information.
3. Shortlist the Orange Grove bungalow, simulate an offer and signed contract, then review buyer fits. Expand the top buyer to see the ZIP, price, type and repairs criteria. Check what changed on the dashboard, then reload and see whether the browser remembered your work.
4. Model a share of an example assignment fee. Have your friend explain which amount the percentage applies to and which event would establish an actual payment.
5. Open **Partner worksheet** and choose **Download test summary**. Ask your friend to return the text file with their answers about the lead evidence, buyer criteria, where they hesitated and what monthly access would be worth to them.

## Decide whether Sangam earns a spot on their desk

Run this free comparison with one friend before quoting time savings or choosing a subscription price. For a first attempt, run it before the guided walkthrough, which reveals the bungalow answer. If the friend has already seen the answer, label that run a rehearsal. Use the two fictional deals below and the same buyer criteria in each tool. Give the tester the input tables without the answer key. Ask them to use their usual spreadsheet or notes first on the bungalow, then Sangam. Reverse that order on the duplex. Record any assistance or time spent entering inputs. Enter the actual observations in **Partner worksheet → Trial scorecard** and download the result. [Open the scorecard worksheet](https://sangam-partner-dev.vercel.app/#partner-worksheet)

| Fictional input | Orange Grove bungalow | Valley View duplex |
| --- | --- | --- |
| ZIP and property type | 92503, single-family | 92324, duplex |
| Seller price | $400,000 | $370,000 |
| Operator costs and target net margin | $5,000 and $15,000 | $5,000 and $15,000 |
| First repair estimate | $42,000 | $30,000 |
| Revised repair estimate | $55,000 | $45,000 |

| Sample buyer | ZIPs | Type | Purchase price | Maximum repairs |
| --- | --- | --- | --- | --- |
| Citrus House Co. | 92503, 92553 | Single-family | $300,000 to $450,000 | $50,000 |
| Foothill Renovations | 92503, 92376 | Single-family | $320,000 to $410,000 | $80,000 |
| Valley Duplex Group | 92324, 92376 | Duplex | $310,000 to $500,000 | $40,000 |

For each run, start timing when the tester receives the inputs. Stop when they write the required buyer price, initial qualifying buyer, result after the revised repair estimate and the next fact or term they would confirm. A hold is a valid decision. Save all four times and answers. A missing or incorrect answer counts as incomplete.

**Reviewer key.** The bungalow requires $420,000. Citrus fits at $42,000 in repairs. At $55,000 the estimate exceeds its ceiling by $5,000, and Foothill's price ceiling is $10,000 short. The duplex requires $390,000. Valley fits at $30,000 in repairs. The revised estimate exceeds its limit by $5,000. Neither revised deal fits the three buyers as stated.

| Buying signal | Proposed rule for this test |
| --- | --- |
| Time to a usable decision | Require two correct completed runs in each tool. Compare the sum of Sangam's two times with the sum of the two usual-workflow times. Count a time advantage only if Sangam is faster overall. |
| Explainability | Require 2 of 2 correct Sangam case answers without help. Each answer must justify a buyer's inclusion and explain a changed outcome with the relevant number. |
| Unsupported handoffs | Require 0 of 2 revised cases recommended for buyer outreach while all three buyers fall outside the stated terms. |
| Willingness to pay | Ask privately what tool or task this would replace, at what monthly price they would use it, and whether they would bring their own permitted records to a second test. Count a positive signal only if the tester names the work, quotes a positive amount and accepts a follow-up trial. Record 0 or 1 out of one tester. |

Use the results to decide whether to repeat the test with another wholesaler. Repeating a fictional case can reward memory, even with the order reversed. A quoted price is stated interest. Record revenue only after an actual payment.

## Source the first real inquiries for $0

Start with three to five owners who directly asked your friend's business about selling. An existing website inquiry, an inbound call with a dated note, or a seller email can supply the record. If the friend has no inbound inquiries, give interested owners a form that names the buying business, explains how their details will be used, and asks how they want that business to reply. Keep the original inquiry and disclosure privately under a reference the operator can retrieve.

| What to collect | Where to get it |
| --- | --- |
| Owner name, property address, desired reply channel | Ask the seller directly. Record who submitted the inquiry, when, and who may receive it. If they represent the owner, verify their authority. |
| County and assessor's parcel number (APN) | Look up the property by address and cross-check the map against the seller's description. Preserve leading zeros. [Riverside Assessor Maps](https://www.rivcoacr.org/AssessorMaps) · [San Bernardino Assessor](https://arc.sbcounty.gov/property-information/) |
| Mailing destination or callback number | Use the destination the seller supplied and evidence for that channel. Keep county lookups focused on parcel facts. Riverside states that owner information is available at its offices and cannot be displayed online. [Riverside Assessor FAQs](https://www.rivcoacr.org/MasterFAQs-FrequentlyAskedQuestions) |
| Timing, condition, asking price and research signals | Attribute seller statements to the inquiry. For scored facts such as years owned or vacancy, save the dated source and enter only supported values. Unknown cells may stay blank. |

Leave PropWire exports, traced contacts, scores derived from those exports, and account credentials out of the friend's workspace. The terms checked December 2, 2026 restrict distribution of subsets or summaries and use of licensed information in a product for third parties. A separate written grant covering that use would change the sourcing decision. [PropWire Terms of Use, “Other Intellectual Property Rights”](https://propwire.com/terms-of-use)

## Import in the friend's production workspace

1. Have an administrator provision an empty workspace and give the friend the **operator** role there. Sign in under the friend's own account and verify the workspace name. A reviewer or administrator records the workspace's dated source and permitted-use evidence in **Readiness** before the first real preview. [Workspace setup](DEPLOY.md)
2. Open **Acquisition → Import** and choose **CSV template**. Export UTF-8 CSV. The four required headers are `county,apn,address,owner_name`. Useful optional headers are `city,zip,property_type,mailing_address,phone,email,years_owned,vacant,notes`. Use one row per county and APN. Split files above 1.8 MB or 5,000 rows.
3. Enter **Source / saved list**, **Export date**, and **Permission evidence reference** in the form. Group records that share the same date and source authorization. A secure reference can point to the inbound inquiry register and identify which rows it covers. Enter channel screening and opt-outs separately from seller CSV fields.
4. Select **Preview seller import**. Check the destination workspace, real-data label, new and updated counts, missing signals and sample rows. An existing county/APN can update a prior record. After review select **Import reviewed rows**. [Accepted CSV fields](../src/acquisition/csv.ts)
5. The operator reviews the lead, channel eligibility and exact batch. A reviewer approves the batch before the operator handles mail or calls manually. Record the actual receipt or call outcome afterward. Importing a lead or running the demo does not start the 90-day pilot clock. [Operations guide](OPERATIONS-GUIDE.md)

## Decide how to get paid

Run the friend test free. To test pricing for software alone, discuss a fixed workspace subscription for dashboard access and support. Keep the parties' actual work in writing. Under California Business and Professions Code §§10130–10131, soliciting prospective sellers or buyers or negotiating for another person for expected compensation can require a real estate license. DRE distinguishes a simple introduction from performing licensed acts. A fixed price alone cannot change the character of the work. [California DRE Real Estate Law](https://www.dre.ca.gov/files/pdf/relaw/relaw.pdf#page=12) · [DRE referral guidance](https://dre.ca.gov/files/pdf/reb/rebwinter_16.pdf#page=9)

If you want a percentage, describe the proposed arrangement to California real estate counsel before agreeing to it. Specify who signs the purchase contract as principal, who sources or solicits owners, who negotiates, who holds any assignable rights, and who pays whom. Assigning a contract you actually hold is a different role from finding a seller for your friend's deal. Have counsel review the facts, each party's licensing status, and any conditions for compensation.

For example, 10% of a **collected** $15,000 assignment fee would be **$1,500** if an approved agreement uses that gross-fee basis. Agree on gross versus net, expenses, attribution, the trigger for payment, cancellations and evidence of collection. Use the lab calculation as a scenario. Record a real payment only against the agreed terms and supporting evidence.

Source and import-contract review completed December 2, 2026.
