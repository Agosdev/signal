# Signal · From a complaint to a product recommendation

## Product overview

Signal is a portfolio prototype for a UX researcher working on digital payments. It connects customer feedback, competitor observations and a short decision record. All companies, comments, observations and analyses are simulated. AI assisted implementation, test development and documentation. The product itself has no AI service.

![Overview with the current cohort](screenshots/after/1440x900-overview.png)

## Problem statement and target user

A researcher preparing a product review needs to explain why an issue deserves attention and what evidence would support a change. A count tells the team how often a theme occurs in this sample. A competitor feature can suggest an intervention. Neither establishes the cause of a problem or the effect of a proposed solution. The design brief assumes this workflow. No interviews or usability studies were conducted for the project.

## Design goals

Keep the denominator close to the claim. Preserve the path back to the original feedback. Give the researcher control of the recommendation, uncertainty and priority. Make missing market coverage explicit.

## Information architecture and key user flow

1. **Overview** compares 30-day windows. Negative feedback grew from 90 of 250 comments to 120 of 300. That moves the share from 36% to 40%, a four percentage point increase. Total feedback grew 20%.
2. **Customer Research** opens the 42 negative identity verification comments when the researcher chooses that topic. These represent 35% of complaints and 14% of all comments in the current window. The researcher can inspect and select specific accounts.
3. **Market Intelligence** compares up to three fictional competitors. An example observation describes a rejection reason and retake guide. No evidence is available about its effectiveness.
4. **Opportunity** keeps the two evidence groups separate. A researcher might propose testing a reason-specific retake message, record gaps in the evidence and choose a priority. Overview reopens the saved record for editing.

![Selected market evidence](screenshots/after/1280x800-market.png)

## Design decisions and trade-offs

The topic distribution doubles as a filter. Counts and shares remain visible, and a short prompt explains the interaction. The daily series use different stroke patterns and have a table alternative. Underlined excerpts distinguish inspectable evidence from unassessed cells. On small screens the matrix groups observations by topic so a reader can follow the same issue across competitors without sideways scrolling.

A modal keeps evidence near the form. A persistent save action reduces scrolling on short screens at the cost of some reading space. A customer comment is mandatory, competitive evidence is optional and priority defaults to unassigned.

## Technical architecture

Next.js exports one static document. Hash-based views work without server rewrites. History entries retain filters, sort, pagination and competitors. Working selections live in React state and saved records reference deterministic IDs in browser storage. Validation rejects unknown and duplicated references. A fixed seed makes the same investigation repeatable, although repeated templates limit the realism of qualitative interpretation.

## Accessibility and testing

Playwright exercises the HTTP export with desktop and mobile layouts, including keyboard-only creation, focus restoration, direct links, reloads and invalid storage. Axe checks the four main states. Vitest covers calculations, cohort selection and data integrity. The [audit report](report.md) documents measured results and limits. [Compare all captures](screenshots/README.md).

## Limitations and future validation

This is a demonstration of a decision process. The sample cannot establish population prevalence, user preferences or commercial results. Next, observe researchers interpreting the two denominators, explaining what “Not assessed” means and retrieving a saved recommendation. Check the same tasks with screen readers and physical mobile devices before making broader accessibility claims.
