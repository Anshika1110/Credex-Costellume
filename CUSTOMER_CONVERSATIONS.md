# Costellume Customer Conversations

This document records customer discovery for Costellume, an LLM cost optimizer. The three participants are identified by initials. They gave permission for documentation.

The interview statements below are English translations of the interviewer's Hindi and Hinglish notes. The interviewer confirmed that the translations reflect the notes. English wording may differ from the original spoken wording.

## Conversation 1 — Student Developer

**Participant** — S.J.  
**Role** — Student Developer  
**Stage** — Early development and testing  
**Monthly API Spend** — Approximately $20–40  
**API Used** — Claude API

### Background and challenges

The participant uses the Claude API to build and test automation workflows. He makes several API calls while testing and finds it difficult to identify which step consumes the most tokens. Repeated testing can make costs rise unexpectedly. For simpler tasks, he wants to compare cheaper models that could produce similar results.

### Interview statements

- “We need to keep track of where our costs are increasing and where they are decreasing.”
- “When I test an automation workflow multiple times, my API costs keep increasing. I’m not sure which step is using the most tokens.”
- “For very small tasks, I’d like to use a cheaper model that gives me similar results.”

### Most surprising insight

Even with a relatively small API budget, it can be hard to see which workflow step drives spending. The participant wants that visibility before choosing a cheaper model.

### Impact on Costellume

This reinforced the need for workload cost estimates and clear model comparisons. Costellume should explain why a lower-cost model may suit a task so users can evaluate the trade-off.

---

## Conversation 2 — Freelance Developer

**Participant** — K.T.  
**Role** — Freelance Developer  
**Stage** — Working on a paid AI application  
**Monthly API Spend** — Approximately $150–200  
**Use Case** — Reddit discussion analysis and client feedback classification

### Background and challenges

The participant builds an application that analyzes Reddit discussions and classifies feedback for clients. It sends similar instructions with each discussion. Those repeated input tokens accumulate over time, increasing API costs. Before changing a model for a client, he wants to compare prices and check that feedback classification remains accurate.

### Interview statements

- “I would compare models before changing my application so I know what to expect.”
- “My application sends the same instructions for every Reddit discussion. Those repeated tokens add up over time, and the cost goes up.”
- “Before I switch models for a client, I want to compare their prices and make sure the feedback is still classified accurately.”

### Most surprising insight

The repeated instructions themselves can become a meaningful cost driver. The participant also needs confidence in classification quality before acting on a cheaper price.

### Impact on Costellume

This supported adding estimates for repeated prompt input and caching, links to pricing sources, and explanations of model quality trade-offs.

---

## Conversation 3 — Startup Founder and Freelance Developer

**Participant** — S.T.  
**Role** — Startup Founder and Freelance Developer  
**Stage** — Startup product development  
**APIs Used** — Gemini and Claude  
**Monthly API Spend** — Approximately $25–60, depending on usage  
**Consent** — Participant permitted documentation

### Background and challenges

The participant works on AI automation and uses language models to process documents. He uses Gemini for documentation tasks and has experience with Claude. Processing many long documents makes monthly spending difficult to predict. He would consider testing a cheaper model on a small set of documents before changing the full workflow. He is more comfortable with smaller models for straightforward tasks than for detailed analysis.

### Interview statements

- “A smaller model is fine for classification, but detailed analysis needs a more capable model.”
- “When I have to process a large volume of long documents, it gets difficult to predict my monthly API costs.”
- “I’d test a cheaper model on a small set of documents first. Only then would I consider changing the entire workflow.”

### Most surprising insight

The participant would assess a cheaper model on a small sample before switching the whole workflow. The acceptable quality trade-off also depends on the task.

### Impact on Costellume

This supported document workload estimates, task-based recommendations, and explanations of potential savings and quality trade-offs. Model suggestions should encourage users to test their own documents before switching.

---

## Research Summary

### Findings From Actual Conversations

1. Developers want clearer visibility into where API costs arise.
2. Repeated context can increase token usage.
3. Model comparisons can help identify lower-cost options.
4. Pricing sources and quality trade-offs matter when evaluating recommendations.

### Additional Ideas to Validate

1. Document length can affect cost estimates.
2. Different workloads may require different models.
3. Routing and caching may offer savings in repetitive workflows.

These ideas can be explored further through additional customer conversations.

### Product Priorities

| Priority | Feature | Reason |
|---|---|---|
| High | Monthly cost estimation | Helps developers understand spending |
| High | Model comparison | Helps identify lower-cost options |
| High | Pricing sources | Builds confidence in estimates |
| High | Quality trade-off explanations | Helps developers evaluate recommendations |
| Medium | Cache savings estimation | Addresses repeated context |
| Medium | Workload routing | Supports tasks with different requirements |

## Research Status

- Actual conversations documented — 3
- English translations of interview statements — 9
- Documentation permission — Received for all three participants
