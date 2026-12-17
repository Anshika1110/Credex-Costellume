# Costellume Customer Conversations

This document records customer discovery notes for Costellume, an LLM cost optimizer.

The first two conversations are based on anonymous discussions with developers. Their notes are paraphrased for clarity. Both participants gave permission for anonymous documentation.

The remaining two scenarios are fictional examples for exploring potential customer needs.

## Conversation 1 — Student Developer

**Participant** — Anonymous Participant A  
**Role** — Student Developer  
**Stage** — Early development and testing  
**Monthly API Spend** — Approximately 20–40  
**API Used** — Claude API  
**Status** — Actual conversation, paraphrased  

### Background

The participant is a fellow student who uses the Claude API to build and test automation workflows. He uses LLMs to understand available options, provide instructions, and automate parts of his tasks.

While testing workflows, he sometimes makes several API calls to understand how the system responds. The number of calls and token usage can change depending on the task.

### Main Challenges

His biggest challenge is understanding how much each part of an automation workflow costs.

Some tasks require multiple API calls, making it difficult to identify which step is consuming the most tokens. During testing, usage can also increase unexpectedly.

He mentioned that it would be useful to compare a larger model with a smaller model for simpler tasks.

### What He Would Find Useful

- A breakdown of estimated cost for each workflow step.
- A comparison between different models.
- Suggestions for tasks that could use a cheaper model.
- A clear view of monthly API spending.

### Key Insight

Even developers with relatively small monthly API budgets can struggle to understand where their spending comes from.

### Impact on Costellume

This conversation supports adding a workload cost calculator and model comparisons that are easy to understand.

It also suggests that Costellume should explain why a cheaper model might be suitable for a task.

### Anonymous Interview Notes

The participant explained that testing an automation workflow can involve several API calls.

He finds it difficult to identify which step uses the most tokens.

He would prefer to compare model costs before deciding which model to use for simpler tasks.

These notes summarize the conversation in plain language.

---

## Conversation 2 — Freelance Developer

**Participant** — Anonymous Participant B  
**Role** — Freelance Developer  
**Stage** — Working on a paid AI application  
**Monthly API Spend** — Approximately 150–200  
**Use Case** — Discussion analysis and client feedback classification  
**Status** — Actual conversation, paraphrased  

### Background

The participant is a senior freelance developer working on an AI application that analyzes Reddit discussions and classifies feedback.

The application helps organize discussions into categories so that client requirements and feedback can be understood more easily.

The developer uses LLMs for recurring tasks and has an ongoing API budget.

### Main Challenges

The participant described repeated context as a major source of unnecessary token usage.

Similar instructions and background information are included in multiple requests. Over time, this increases the total cost of running the application.

He also explained that knowing the total amount spent is only one part of the problem. Developers need to understand which changes could actually reduce spending.

### What He Would Find Useful

- An estimate of the cost caused by repeated context.
- Suggestions for reducing repeated input tokens.
- Clear links to official model pricing.
- Comparisons between cheaper models and the current model.
- An explanation of possible quality trade-offs.

### Key Insight

Repeated instructions and context can become a meaningful cost driver in applications that process many requests.

The developer also wants confidence that a cheaper model can still handle the task adequately.

### Impact on Costellume

This conversation supports including cache-related savings estimates and model recommendations.

Costellume should show the pricing source and explain the quality considerations behind each recommendation.

### Anonymous Interview Notes

The participant described how repeatedly sending similar context increases API costs.

He wants practical suggestions that could help reduce spending during daily operations.

He would also like to see the pricing source and understand the possible quality trade-offs before trying a cheaper model.

These notes summarize the conversation in plain language.

---

## Conversation 3 — Independent AI Developer

**Participant** — Fictional Participant C  
**Role** — Independent AI Developer  
**Stage** — Building an AI-powered productivity tool  
**Status** — Fictional research scenario  

### Background

This scenario explores an independent developer building a tool that summarizes documents and extracts action items.

The developer uses an LLM for both short summaries and more detailed document analysis.

As usage increases, the developer wants to estimate the cost of serving additional users.

### Main Challenges

The developer may find it difficult to estimate costs because documents vary in length.

Short documents and longer reports can produce very different token usage.

Using the same model for every document may increase costs when simpler tasks could be handled by a smaller model.

### Potential Needs

- Cost estimates for different document lengths.
- Model comparisons for simple and complex tasks.
- Monthly cost projections based on request volume.
- Clear explanations of model selection.

### Hypothetical Insight

An independent developer may benefit from understanding how document length affects monthly spending.

### Potential Impact on Costellume

This scenario suggests supporting different input and output token estimates for each workload.

It also highlights the usefulness of comparing model options before increasing application traffic.

---

## Conversation 4 — AI Product Team

**Participant** — Fictional Participant D  
**Role** — AI Product Developer  
**Stage** — Developing a customer support assistant  
**Status** — Fictional research scenario  

### Background

This scenario explores a product developer working on an AI customer support assistant.

The assistant answers common questions, classifies support tickets, and helps prepare responses.

Some requests are simple and repetitive. Others require more detailed reasoning.

### Main Challenges

The product team may want to control costs as support traffic increases.

Using a powerful model for every request could make routine support tasks unnecessarily expensive.

The team may also have repeated system instructions and support information that could benefit from caching.

### Potential Needs

- Separate cost estimates for different support tasks.
- Suggestions for routing simple tasks to smaller models.
- Estimates of potential caching savings.
- Clear explanations of quality and cost trade-offs.

### Hypothetical Insight

A support application may contain several workloads with different quality requirements.

A single model may not be the most cost-effective choice for every workload.

### Potential Impact on Costellume

This scenario supports comparing multiple workloads and exploring model routing.

It also suggests presenting estimated savings alongside the assumptions used to calculate them.

---

## Research Summary

### Findings From Actual Conversations

1. Developers need clearer visibility into API spending.
2. Repeated context can increase token usage.
3. Model comparisons can help identify lower-cost options.
4. Pricing sources and quality trade-offs matter when evaluating recommendations.

### Additional Ideas From Fictional Scenarios

1. Document length can affect cost estimates.
2. Different workloads may require different models.
3. Routing and caching may offer savings in repetitive workflows.

These ideas remain hypotheses until validated through further customer conversations.

### Product Priorities

| Priority | Feature | Reason |
|---|---|---|
| High | Monthly cost estimation | Helps developers understand spending |
| High | Model comparison | Helps identify lower-cost alternatives |
| High | Pricing sources | Builds confidence in estimates |
| High | Quality trade-off explanations | Helps developers evaluate recommendations |
| Medium | Cache savings estimation | Addresses repeated context |
| Medium | Workload routing | Supports tasks with different requirements |

## Research Status

- Actual anonymous conversations completed — 2
- Fictional exploration scenarios — 2
- Anonymous documentation permission — Received for actual participants
