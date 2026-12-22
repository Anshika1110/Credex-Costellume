# Costellume Customer Conversations

This document records customer discovery notes for Costellume, an LLM cost optimizer.

The three conversations below are based on discussions with developers. Their notes are paraphrased for clarity. Participants gave permission for documentation. The final section separates unvalidated ideas from interview findings.

## Conversation 1 — Student Developer

**Participant** —  Participant S.J.  
**Role** — Student Developer  
**Stage** — Early development and testing  
**Monthly API Spend** — Approximately $20–40  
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

**Participant** — Participant K.T. 
**Role** — Freelance Developer  
**Stage** — Working on a paid AI application  
**Monthly API Spend** — Approximately $150–200  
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

## Conversation 3 — Startup Founder and Freelance Developer

**Participant** — Participant S.T.

**Role** — Startup Founder and Freelance Developer  
**Stage** — Startup product development  
**APIs Used** — Gemini and Claude  
**Monthly API Spend** — Approximately $25–60, depending on usage  
**Status** — Actual conversation, paraphrased  
**Consent** — Participant permitted documentation


### Background

The participant is a freelance developer and startup founder. He has worked on AI automation projects for companies and is also developing a startup that uses LLM chains for product development.

He currently uses the Gemini API for documentation-related tasks and has experience working with Claude.

His projects involve using language models to process documents and automate development workflows.

### Monthly API Spending

He estimated his monthly API spending at approximately $25–50, sometimes reaching $50–60 depending on usage.

The amount varies with the size and number of documents processed.

### Main Challenges

His main difficulty is the cost of processing large documents.

Long documents consume more input tokens, increasing the overall API cost. When multiple documents need to be processed, the spending can become difficult to predict.

He has not yet implemented a dedicated cost optimization strategy. He is currently exploring smaller models as a possible way to reduce expenses.

### Model Selection and Quality

He would prefer to compare models before making changes to his applications.

For straightforward tasks such as classification, he would be comfortable using a smaller model.

For detailed document analysis, he would prefer a more capable model because the quality of the output is important.

### What He Would Find Useful

- Monthly cost estimates based on document size and usage.
- Comparisons between smaller and more capable models.
- Recommendations based on the type of task.
- Clear information about potential savings and quality trade-offs.
- A way to evaluate alternatives before changing an existing application.

### Key Insight

A developer may be willing to use a smaller model for classification while retaining a more capable model for detailed analysis.

This suggests that cost optimization should consider individual task requirements.

### Impact on Costellume

This conversation supports several Costellume features.

- Document workload cost estimation.
- Model price comparisons.
- Task-based model recommendations.
- Quality trade-off explanations.
- Monthly savings projections.

### Interview Summary

The participant shared that large documents increase token usage and API spending.

He is interested in exploring smaller models, especially for simpler tasks.

Before changing models, he would like to understand the expected savings and the possible effect on output quality.

These notes summarize the conversation in plain language.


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

- Actual conversations documented — 3
- Unvalidated ideas — Listed separately above
- Documentation permission — Received for actual participants

### Interview Quotes and Findings

The interviewer has verified direct quotes from all three participants. The recalled statements below still need to be matched to participants A, B or C and checked for exact wording before they can be presented as direct quotes. English translations are provided for readability.

#### 1. Document Processing Costs

Large documents consume more tokens and increase API spending. Repeatedly sending the same context also increases costs.

#### 2. Model Comparison

**Recalled statement**

“मैं अपने compare करूँगा, you know, models को ताकि मेरा application change होने से पहले मेरे को पता हो, है ना।”

**English translation**

“I would compare models before changing my application so I know what to expect.”

#### 3. Quality Trade-offs

**Recalled statement**

“भाई छोटा-मोटा model ना classification के लिए ठीक रहता है, लेकिन अगर तुमको बहुत अच्छा detailed analysis करना है तो फिर बड़ा model अपन को need रहता है, है ना।”

**English translation**

“A smaller model is fine for classification, but detailed analysis needs a more capable model.”

#### 4. Cost Tracking

**Recalled statement**

“हमें ना देखते रहना, ये हमारा cost कहाँ बढ़ रही है, कहाँ कम हो रही है।”

**English translation**

“We need to keep track of where our costs are increasing and where they are decreasing.”

### Key Findings

- Large documents increase token consumption.
- Repeated context can increase API spending.
- Developers want to compare models before changing applications.
- Smaller models may work well for classification.
- Detailed analysis may require more capable models.
- Developers want clear visibility into spending.

### Impact on Costellume

These findings support the following planned features.

- Monthly API cost estimation
- Model cost comparisons
- Task-based model recommendations
- Quality trade-off explanations
- Cost breakdowns and savings estimates