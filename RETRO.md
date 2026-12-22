# Costellume retrospective

Draft for review. Check the first-person account and suggested ratings against
your own experience, then remove this note before submission.

## 1. Hardest bug

The hardest problem was getting report saving to work in the deployed app.
The form showed that storage was unavailable even though the deployment
itself was ready. I needed to work out whether the problem was in the app,
the database setup, or the production environment. The first useful clue was
a configuration message that identified the report hash secret as missing or
invalid without showing its value.

I generated a random secret locally, added the required settings to Vercel,
and redeployed. When the storage error remained, I checked the database
function and its permissions in Supabase. The SQL result showed that the
service role could execute the report function. I then checked the
Supabase key used by the deployment and updated the production setting.
After another deployment, the form returned a shareable report link and
later indicated that the email was accepted for sending.

The useful lesson was to check each boundary separately. A ready deployment
alone did not prove that its database credentials or email settings worked.

## 2. A decision I reversed

I changed how the intake form handles missing token counts. The plain-English
description can say how many requests happen each month without saying how
many tokens each request uses. An extracted workload still needs those
numbers before the cost engine can calculate a useful estimate.

The first approach left the user facing validation errors after replacing
the form with the extracted fields. I had to consider whether filling in
reasonable defaults would make the first interaction easier. That would also
make the resulting estimate look more precise than the information supplied
by the user. I chose to leave unknown token counts blank and mark inferred
or defaulted fields for review. The editor requires confirmation before
calculation.

This makes the user do a little more work when information is missing.
I prefer that trade-off because a cost estimate depends directly on those
numbers. A user can now see what needs attention and can correct the draft
before trusting the result.

## 3. How the intake prompt evolved

One input that exposed a problem was “We handle 40,000 support chats a month
and tag 2 lakh tickets overnight.” It describes two workloads and gives
volumes, but it does not specify average input or output tokens. In an early
run, extracting and replacing the form led to validation errors for the
missing token fields. The input also illustrates why a time period matters
when converting volumes to monthly requests.

The prompt now asks for one line per distinct workload, permits null for
unknown values, and says never to invent token counts, volumes or model IDs.
It specifies conversions only when the time unit is clear and asks the
model to mark derived fields. The server validates the structured output,
and the editor keeps unknown quantities blank for review. Invalid output
leaves manual entry available.

The model only extracts fields. Pricing, model selection and savings are
calculated in deterministic code after the user reviews the workload.

## 4. How I used AI coding tools

I used ChatGPT and Codex to help break down the assignment, draft code and
documentation, and prepare patches that I could apply in VS Code. I used
the tools for implementation suggestions, test cases and explanations of
deployment settings. I applied the changes locally, ran the checks and
used Git to record the work.

I did not rely on generated code or commands being correct just because
they looked plausible. One suggested Git command referenced
`src/lib/validation` when the untracked files were under
`src/lib/cost-engine/validation/`. Git reported that the path did not
match. I checked the working tree and used the actual location when
staging the files. This was a useful reminder to inspect paths before
running a sequence of commands.

I also checked test output and the deployed report flow myself. I kept
secrets out of the repository and reviewed the visible errors before
changing production settings.

When a patch failed its normal check, I also used `git apply --reverse --check`
to see whether the change was already present. I reviewed the staged diff and
checked the branch status after pushing. Those checks helped me distinguish
an applied change from work that still needed to be committed.

## 5. Self-assessment

These ratings are suggested starting points for my own review. The project
has a working estimator, tests and a deployed report flow, with some
limitations still documented. The most useful way to interpret these scores
is to compare them with the evidence in the repository and the work I can
explain in an interview. I would revise any score that does not match my
own contribution or understanding.

| Area | Suggested rating | Reason |
|---|---:|---|
| Discipline | 8/10 | I spread meaningful commits and build-log entries across the assignment days. |
| Code quality | 8/10 | The calculation and validation modules have focused tests, with further edge cases still worth checking. |
| Design sense | 7/10 | The interface presents costs and assumptions clearly, while more user testing would improve it. |
| Problem-solving | 8/10 | I traced the production report failure through configuration and database checks. |
| Product thinking | 8/10 | I used developer conversations to inform comparisons, cost breakdowns and quality explanations. |
