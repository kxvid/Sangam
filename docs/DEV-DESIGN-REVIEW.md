# Partner dashboard design review

## Deal test and trial scorecard update

The illustrated release now includes a fifth view, **Deal test**. The $420,000 bungalow scenario falls from one matching buyer to zero when repairs increase to $55,000. Foothill's terms support a hypothetical $390,000 seller ceiling at the revised estimate, $5,000 of modeled costs and $15,000 of desired margin. The earlier fictional $415,000 reply yields $10,000 before tax at the original $400,000 seller price. The dated reply and the updated buy-box result appear separately. [Run the deal test](https://sangam-partner-dev.vercel.app/#deal-test/ie-101)

Browser checks cover property switching, clearing unknown costs, recalculating a buyer's price fit and exporting the selected assumptions and dated reply. The paid-value trial accepts observations for both cases in both workflows. The tests exercise a faster result, a tie, a slower result, an unsupported handoff and a zero willingness-to-pay response. New results are tested on desktop, phone and at 200% text size. Numbers from these software checks are fictional. The original four-view design review follows below. [Try the partner worksheet](https://sangam-partner-dev.vercel.app/#partner-worksheet)

Reviewed December 2, 2026. The customer exercise is to research a seller lead, test a buyer's criteria against a practice contract and explain what the software would be worth in the customer's own work. [Open the DEV product guide](https://sangam-partner-dev.vercel.app/#product-guide)

## Design references and decisions

The public cover of the Planix CRM kit shows persistent navigation, a strip of summary metrics and detailed tables beneath them. Sangam uses that reading order for four practice counts, a property comparison and a selected file. The original Figma prototype covers the desk, evidence, matching, intake, worksheet, export, mobile layout and customer guide in eight editable frames with 29 verified navigation links. [Planix community reference](https://www.figma.com/community/file/1608729335102335518/crm-dashboard-ui-kit-free-figma-template) · [Sangam wireframes](https://www.figma.com/design/N6LBLvclf0Wx9W1bFdMjts/Sangam?node-id=2-21)

The interface uses daisyUI buttons, grouped controls and steps, plus the shadcn table for buyer criteria. The single offline file includes these components, their applicable license notices and the commissioned Higgsfield bungalow illustration. The drawing depicts an imaginary property. [daisyUI steps](https://daisyui.com/components/steps/) · [shadcn table](https://ui.shadcn.com/docs/components/table) · [Illustration provenance](../components/lab-assets/PROVENANCE.md)

## Copy and numbers

| Customer question | Check |
| --- | --- |
| Why would I work this lead? | The bungalow earns 3 for tax delinquency, 2 for absentee ownership, 2 for estimated equity of at least 50%, 1 additional point for at least 70% equity and 1 for tenure. Its total of 9 clears the research threshold of 8. |
| Why would I contact this buyer? | At $420,000 with $42,000 in estimated repairs, the fictional bungalow satisfies all four Citrus House Co. criteria. Foothill Renovations has a $410,000 price ceiling. The comparison names the failed criterion. |
| How do I bring records into a real trial? | The intake guide identifies the seller's inquiry as a primary record, the county as a source for checking parcel facts, and vendor rights as a separate issue. A seller score supplies no contact permission. |
| What am I paying for? | The product guide describes software access, operator-supplied records and the decisions the wholesaler makes personally. The feedback download asks what monthly access would replace and what it is worth. |
| What does the fee worksheet calculate? | A 10% example share of a $15,000 gross fee is $1,500. Both portions are labeled. Expenses, taxes and the basis for any actual payment are addressed beside the calculation. |

## Antislop delivery gate

This report covers the DEV customer experience. Automated accessibility results refer to the tested pages and states.

| Hard gate | Evidence |
| --- | --- |
| R-02 · PASS | UI text was checked for em dashes. |
| R-03 · PASS | Device-width checks cover phone, tablet, landscape and desktop. All four views fit a 375px viewport at 200% text size. Property labels and values fit within their cells. |
| R-17 · PASS | The practice counts come from four fixtures and the tester's saved actions. The chart labels its sample scale. |
| R-18 · PASS | Customer feedback comes from a real tester's downloaded questionnaire. The guide contains no endorsements. |
| R-23 · PASS | The requested artwork has an illustration caption and provenance. The header identifies the fictional dataset. |
| R-24 · PASS | All four navigation links open the named view, including after a deep-link reload. |
| R-25 · PASS | Axe found zero violations under the WCAG 2.0/2.1 A/AA rules scanned across the four views. Chart bars also carry text values. |
| R-26 · PASS | Queue filters, file selection, stage actions, comparisons, fee selectors, export and reset run in the offline walkthrough. |
| R-27 · PASS | Opening the file displays a loading message, an empty shortlist offers a next action, and unreadable saved JSON produces recovery guidance. |
| R-28 · PASS | Guide topics come from the operator's intake, matching, manual contact and pricing decisions. |
| R-32 · PASS | Keyboard checks cover the skip link and expanded buyer comparisons. Controls have visible focus outlines. |
| R-33 · PASS | Components and scoped styles implement the interactions in source. The build compiles and packages them. |
| R-34 · PASS | The fixed light palette and its page background are explicit in both the component and standalone wrapper. |
| R-35 · PASS | Desktop and mobile click-throughs cover practice actions, navigation history, download contents and reset confirmation. The four external reference links open separate tabs. |
| R-36 · PASS | Claims about origin, scores, fits, money and local storage are traceable to source text, inputs or tested behavior. |
| R-37 · PASS | The design direction was set before implementation as an illustrated field guide for independent wholesalers. |
| R-38 · PASS | The environment and illustration are labeled. Offers and contracts use simulation verbs in DEV. |
| R-39 · PASS | Links, controls, selects and disclosures use native elements. Images have alt text. The document supplies a title, language, landmarks, zoom and reduced-motion support. |
| R-40 · PASS | The illustration reserves its aspect ratio, preloads at high priority and lives in the artifact. Chrome's offline run exercised the workflow without remote requests. |

| Purpose gate | Evidence |
| --- | --- |
| R-01 · PASS | Solid paper and ink colors distinguish the reading area from controls. |
| R-04 · PASS | The map pin marks geography, the chevron indicates expansion and the download icon identifies the export. Each has an accompanying text label. |
| R-06 · PASS | A book serif recalls a printed field guide. A sans serif carries instructions and monospace numerals distinguish point values. |
| R-07 · PASS | Thin rules organize related facts, with no background graph pattern. |
| R-08 · PASS | The cue beside “Review the sample leads” points down to the comparison; external-link icons identify source documents. |
| R-09 · PASS | The compact DEV label identifies which environment the tester is using. |
| R-10 · PASS | Opaque surfaces keep the body text legible across the illustration and tables. |
| R-12 · PASS | Rules and background tone establish section boundaries without floating cards. |
| R-13 · PASS | Active and focused controls use underlines, outlines and color. |
| R-14 · PASS | A comparison list, selected file, guide and worksheet each have layouts sized for their content. |
| R-19 · PASS | Native disclosures and immediate action feedback keep the motion dial low. |
| R-22 · PASS | The original bungalow, citrus and foothills identify the region and the type of property in the exercise. |

| Liveliness | Evidence |
| --- | --- |
| Dials · PASS | Energy 2, rhythm 3, motion 1. |
| Execution · PASS | The illustrated cover opens into a dense working ledger. The worksheet gives the arithmetic its own panel. |
| Focus · PASS | The desk emphasizes the selected file, the sources page intake, the worksheet the modeled share and the guide the bungalow walkthrough. |
| Space · PASS | Section margins separate decisions while compact rows support comparison. |
| Accent · PASS | Rust marks the active view, threshold-related emphasis and keyboard focus. |
| Identity · PASS | A serif title, a ruled ledger and the regional illustration repeat across the guide and desk. |
| Prior design read · PASS | The audience, field-guide direction and dials were established before the redesign. |

| Craft and consistency | Evidence |
| --- | --- |
| C-1 · PASS | The palette, type, chart, layout and illustration have specific jobs described above. |
| C-2 · PASS | The walkthrough checks the outcome of every class of visible control. |
| C-3 · PASS | Each of the four views answers a different operating or buying question. |
| C-4 · PASS | Browser tests cover the shortlist, disabled lead actions, restored progress, a malformed save, keyboard use and small screens. |
| C-5 · PASS | The score and match computations use named fixtures. The fee is explicitly illustrative. |
| R-05 · PASS | A region-specific cover leads into a two-column comparison and case file, then the tester chooses the next view. |
| R-11 · PASS | The ledger uses rectangular rows, field boundaries and gently rounded controls. |
| R-15 · PASS | “Open bungalow file,” “Shortlist lead” and “Download test summary” name their outcomes. |
| R-16 · PASS | Text describes selection, evidence, criteria and manual delivery in the wholesaler's terms. |
| R-20 · PASS | The parcel geography, equity scoring and gross-fee model identify this as a wholesaler's workspace. |
| R-21 · PASS | A light paper palette supports the printed regional illustration and long factual tables. |
| R-29 · PASS | Paper neutrals and green ink form the base; rust supplies the accent. |
| R-30 · PASS | The reference CRM's summary-to-detail organization is expressed through Sangam's own case files and art. |
| R-31 · PASS | The table combines row labels and values for comparisons. The illustrated cover establishes place. Whitespace separates decisions. |
