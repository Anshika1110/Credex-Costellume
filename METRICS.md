# Product metrics

## North Star

Track qualified Meterline call requests per month. A qualified request is
a visitor who explicitly asks for a call after seeing an estimate above
$1,000 in monthly savings and whose team has a relevant LLM workload.
The threshold is a lead signal. Qualification still needs a human review.
This metric connects the free tool to useful sales conversations without
assuming visitors need to return every day.

## Input metrics

1. **Completed estimates.** Count unique completed reports per week using
   privacy-conscious event identifiers. Break down by acquisition channel.
2. **High-savings share.** Divide reports with more than $1,000 estimated
   monthly savings by completed reports. Monitor the distribution for
   unrealistic inputs and model changes.
3. **Call-request rate.** Divide explicit call requests by high-savings
   reports. Compare the rate with booked calls and eventual customers to
   find friction in follow-up.

## First instrumentation

Record aggregate events for opening the optimizer, completing a valid
estimate, viewing the follow-up form and submitting an opt-in. Record
source tags, broad savings bands and validation error categories.
Avoid sending raw prompts, email addresses or workload details to analytics.
Keep private contacts in the access-controlled lead store. Review event
counts against stored opt-ins to catch lost or duplicate submissions.

## Decision threshold

After 30 days and at least 100 completed estimates, review the funnel.
If fewer than five reports qualify as high-savings, interview visitors
about their workload size and revisit the target segment. If at least
ten qualify but fewer than two request a call, investigate whether the
offer or trust signals need improvement. These thresholds are starting
hypotheses. Check sample size and feedback before changing direction.

Price-drop interest is a secondary signal for low-savings visitors.
Recurring alerts and automated scheduling are not implemented, so track
these preferences separately from completed calls and sales.
