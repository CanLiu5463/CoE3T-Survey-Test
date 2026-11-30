# Co-E3T travel survey pilot

An English, mobile-first questionnaire anchored to a recent real trip. The demo
runs entirely in the browser. Use fictional addresses and locations. Answers
are not saved, transmitted, or recoverable after a reload.

## Preview

Run `python3 -m http.server 8000` from this directory and open
`http://localhost:8000/`. Run `node --test` with Node 20+ to check the logic.
No package installation is required.

## GitHub Pages

Copy the contents of this directory into the publishing root of the
CoE3T-Survey-Test repository and commit them. In **Settings → Pages**, select
**Deploy from a branch**, select your publishing branch and root folder, and
save. If the repository already publishes from another directory, copy the
files there instead. All site asset URLs are relative, so it also works under
the usual repository-specific GitHub Pages URL.

## Configuration

- `survey.config.js` holds respondent wording, questions, purpose codes,
  weights and task count.
- `survey-flow.js` handles skips and selects one real trip among the reported
  candidates. The 2:1 weights are local to the respondent. The purpose strata
  and selection probability are represented in memory. Shared recruitment
  quotas and reserved counts require a backend.
- `scenarios.js` creates hypothetical profiles based on the reported reference
  trip. It does not call a routing service or verify routes. The alternative
  mode and places come from the respondent's feasibility answers.
- `survey.js` renders the questionnaire, handles choice navigation and clears
  stale choices when the reference trip changes.

## Pilot cases

1. Shopping, flexible, two stores, other travel mode, no deadline or booking:
   all four options selectable.
2. Pharmacy with one feasible alternative: option 4 unavailable.
3. Fixed workplace, another available travel plan: only options 1 and 2 selectable.
4. Fixed clinic with no travel alternative: skip the choices and realism item.

The practice screen shows the same four positions as the formal tasks.
When no recommendation is feasible, the respondent can still finish the rest
of the survey. A production rollout requires approved consent, routing and
feasibility validation, shared quotas, secure response storage and export.

To run the browser smoke test, open `/tests/browser.html` relative to the
survey's URL while the local server is running. It runs the four pilot cases
in 360px iframes and reports PASS or FAIL on the page.

## Study-area Google Map

Edit `studyArea` in `survey.config.js`. North Birmingham is a labeled
example. Set `name` to the confirmed area and set `example` to false when
the study area is confirmed. In Google Maps use **Share → Embed a map**
and paste the iframe's `src` into `embedUrl`. For an exact service-area
boundary, use the embed URL of a public Google My Maps map with the
approved boundary. An empty or invalid embed URL leaves the Google Maps
link available. The panel loads the embed only when opened and uses only
the configured study-area URL. The address fields remain text inputs.
