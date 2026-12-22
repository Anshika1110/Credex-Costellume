# Submission checklist

## Repository

- Confirm `BUILD_LOG.md` has six dated entries with actual hours and the five required fields.
- Check `git log --pretty=format:"%ad %s" --date=short` for meaningful commits on at least five calendar days in the assignment window.
- Confirm the latest push has a green GitHub Actions run for lint, typecheck, tests, build and smoke checks.
- Review all 14 required documentation files and remove draft notes only after checking their contents.
- Verify that `CUSTOMER_CONVERSATIONS.md` contains three real conversations, each with 150–300 words and at least three accurately attributed direct quotes. Check recalled wording against recordings or notes with permission. Keep fictional examples clearly labelled.
- Check that `RETRO.md` reflects your own experience and ratings. Remove its draft note after reviewing it.

## Deployment

- Confirm the latest production deployment corresponds to the commit you intend to submit.
- Open the live optimizer on a phone and desktop. Load an example, calculate an estimate and explore all five savings steps.
- With your own test email and explicit publishing consent, verify report saving, its public link and email delivery. Check that contact details do not appear on the public page.
- Run Lighthouse in mobile mode on the deployed landing page. Record the actual scores and compare them with the brief's thresholds of 85 for Performance, 90 for Accessibility and 90 for Best Practices.
- Confirm the public GitHub URL and production URL in the submission form are reachable. Keep API keys and environment files out of Git.

## Local checks

```text
npm run lint
npm run typecheck
npm test
npm run build
npm run smoke
```
