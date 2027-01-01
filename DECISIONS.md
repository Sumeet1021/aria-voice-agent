# DECISIONS.md

## 1. Who Uses Aria and Why I Built It

Aria is designed for two types of users:

- **Customers:** They can ask questions about orders, cancellations, returns and delivery through a natural voice conversation without logging in.
- **Support Managers:** They can configure Aria's voice and communication style, review call history, monitor follow-ups and manage human handoffs.

I chose Option A – Manager Dashboard because customer support teams need more than an automated agent. Managers should also be able to understand what happened during calls and identify issues that need attention.

## 2. Three Technical Decisions

### Decision 1: Bolna for Voice Conversations

I chose Bolna to handle browser-based voice conversations instead of building my own speech-to-text, language model and text-to-speech pipeline.

This allowed me to focus on the customer support workflow, order management and dashboard rather than building an entire voice infrastructure from scratch.

### Decision 2: React and Node.js with Express

I used React with Vite for the frontend and Node.js with Express for the backend.

I kept the frontend and backend separate so that the user interface, API routes and business logic could be developed and maintained independently.

I did not choose a single combined application structure because separating these responsibilities makes the project easier to maintain.

### Decision 3: MongoDB for Persistent Data

I used MongoDB with Mongoose to store orders, call records and human handoff information.

This allows the application to retain important information after a page refresh and makes it easier to extend the data structure as new features are added.

## 3. One Thing AI Got Wrong and How I Caught It

During implementation, I encountered a bug in the order cancellation functionality: the code referenced `confirmed` without defining it in the relevant scope.

This caused the cancellation request to fail.

I checked the backend code, corrected the confirmation handling and tested the cancellation API again. I also tested that an order in Delivered status could not be cancelled.

This taught me that AI-generated code should never be trusted without reviewing and testing it.

## 4. What Would Break First With 50 Simultaneous Calls?

The first likely bottleneck would be the voice service provider's concurrent session capacity and API limits.

The backend and database would also need to handle multiple simultaneous requests, while the free hosting environment could introduce performance limitations.

To prepare for this scale, I would:

- Check the voice provider's concurrency limits and upgrade capacity if required.
- Add proper request queuing and rate limiting.
- Monitor API response times and database performance.
- Use scalable backend hosting and test the application under concurrent load.

I have not yet performed a 50-call load test, so these are expected bottlenecks rather than measured results.

## 5. Final Note

My main priority was to build a working end-to-end customer support system that I could understand, test and explain. I focused on connecting voice conversations with real backend actions, enforcing business rules and providing managers with visibility into customer interactions.
