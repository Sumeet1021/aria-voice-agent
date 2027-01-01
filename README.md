# Aria: AI Voice Support Agent for Aura Skincare

Aria is a browser-based voice agent that handles customer support calls for Aura Skincare, with a control panel and dashboard for the support manager. No phone number or customer login is needed.

### [▶ Try the live app](https://aria-voice-agent-mu.vercel.app/)

[Features](#features) · [Architecture](#architecture) · [Setup](#setup) · [API](#api-reference) 

---

## Features

### Voice calls
- Calls run in the browser over the computer's microphone and speaker, using the Bolna Web Call SDK.
- A live transcript shows what the customer and Aria say.
- Start, mute and end call controls, with connection status.
- On-screen messages for a blocked microphone, blocked audio playback, busy lines and connection failures.

### Actions during a call
- **Order lookup:** needs both the order ID and the last 4 digits of the phone number.
- **Cancellation:** the server requires matching details, explicit confirmation and an order in `Processing`.
- **Human handoff:** saves the customer, order, reason and conversation summary.

### Control panel
| Setting | Options |
|---|---|
| Voice | Tripti or Kabir, each with a preview |
| Tone | Friendly, Formal, Empathetic |
| Language | Auto-detect, English, Hindi, Hinglish |
| Reply length | Short, Detailed |
| Custom instructions | Up to 500 characters |

These are sent when a call starts, so changes apply from the next call. They are saved in the browser and can be reset to defaults.

### Call records
Each call is saved with its transcript and timestamps. After the call, the server adds Bolna's analysis: summary, intent, language, verification status, sentiment, resolution, tools used and duration.

## My option: Manager dashboard (Option A)

The dashboard is for the support manager at Aura. It shows calls handled, share resolved, top reasons for calling and calls needing follow-up. I chose it so a manager can see what needs attention without reading every transcript.

**Dashboard views**

- **Overview:** total calls, handoffs, resolved calls, resolution rate, 7-day activity, outcomes and top query reasons.
- **Call History:** every call, with a detail view and full transcript.
- **Follow-ups:** calls that are unresolved, transferred or in progress.
- **Human Handoffs:** escalation requests and their status.

## Architecture

<img width="853" height="500" alt="image" src="https://github.com/user-attachments/assets/dae377ea-e5b0-412b-b05a-a88a30e3ba12" />


### How a call works

1. The React app posts the chosen voice and settings to `/api/bolna-session`.
2. The server checks the request origin and rate limit, then asks Bolna for a session. The Bolna API key never reaches the browser.
3. The browser connects to Bolna and the conversation begins.
4. When Aria needs order data, Bolna calls the server's tool endpoints with a shared secret.
5. When the call ends, the browser saves the transcript to MongoDB.
6. The server polls Bolna in the background and updates the record with the post-call analysis.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, plain CSS |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Voice | Bolna (`@bolna/web-call`) |

## Project structure

```
client/
  public/voice-previews/   voice sample audio
  src/
    components/            Sidebar, CallDetails
    pages/                 Overview, CallHistory, FollowUps, HumanHandoffs
    services/api.js        API requests
    App.jsx                navigation, data loading, settings
    VoiceCall.jsx          call lifecycle and live transcript
    VoiceSettings.jsx      control panel
server/
  src/
    config/db.js           database connection
    middleware/            tool secret check
    models/                Order, Call, Handoff
    routes/                API endpoints
    services/              post-call analysis from Bolna
  seedOrders.js            sample orders
  server.js                entry point
```

## Setup

You need Node.js 22.12 or later, MongoDB, and a Bolna account.

1. Configure and start the server:
   ```bash
   cd server
   npm install
   cp .env.example .env   # then fill in the values
   node seedOrders.js     # loads the six sample orders
   npm run dev
   ```
2. In a second terminal, start the client:
   ```bash
   cd client
   npm install
   npm run dev
   ```
3. Open http://localhost:5173 in Chrome and allow microphone access.

### Environment variables

| Variable | Purpose |
|---|---|
| `PORT` | API port. The local client expects `5000`. |
| `MONGO_URI` | MongoDB connection string |
| `BOLNA_API_KEY` | Creates sessions and reads call results |
| `BOLNA_AGENT_ID` | Agent for the Tripti voice |
| `BOLNA_AGENT_ID_KABIR` | Agent for the Kabir voice |
| `TOOL_SECRET` | Shared secret for order and handoff endpoints |
| `ALLOWED_ORIGINS` | Comma-separated frontend URLs allowed to start calls |
| `ELEVENLABS_API_KEY` | Optional, used only by the voice preview API route |

### Bolna agent setup

To use the control panel settings, reference `{{aria_tone}}`, `{{aria_language}}`, `{{aria_reply_length}}` and `{{aria_custom_instructions}}` in the agent prompt.


Bolna must be able to reach the API at a public URL (use a tunnel for local development). Each tool sends the header `x-tool-secret` with the value of `TOOL_SECRET`.

| Tool | Request |
|---|---|
| `get_order_details` | `POST /api/orders/lookup` with `orderId`, `phoneLast4` |
| `cancel_order` | `POST /api/orders/cancel` with `orderId`, `phoneLast4`, `confirmed` |
| `transfer_to_human` | `POST /api/handoffs` with `customerName`, `orderId`, `reason`, `conversationSummary` |

## Deployment

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Voice service | Bolna |

- The frontend calls relative `/api` paths, so Vercel must forward them to the Render service.
- On Render, set the environment variables above and add `https://aria-voice-agent-mu.vercel.app` to `ALLOWED_ORIGINS` (no trailing slash).
- Point the Bolna tools at the Render URL.

## Screenshots

Overview dashboard<img width="1873" height="955" alt="image" src="https://github.com/user-attachments/assets/110a5b66-aed6-4196-9f26-66f73cd26ea1" />
Live Agent <img width="1867" height="946" alt="image" src="https://github.com/user-attachments/assets/79f6f1c3-eb88-40a3-b252-fe87b6b0f49b" />
Voice Settings<img width="1895" height="925" alt="image" src="https://github.com/user-attachments/assets/e0ec6a45-aeba-4821-a131-f9d71a492fa3" />
Call History with transcript<img width="1880" height="852" alt="image" src="https://github.com/user-attachments/assets/8061121f-3c4a-4464-a2bf-b8a604c99e3f" />
<img width="1603" height="931" alt="image" src="https://github.com/user-attachments/assets/85b528c1-0219-4a96-938d-270733a7f669" />
Human Handoffs <img width="1907" height="927" alt="image" src="https://github.com/user-attachments/assets/476ad1f1-aca3-46ea-bc5a-03f740febe1c" />
Follow ups <img width="1892" height="851" alt="image" src="https://github.com/user-attachments/assets/24d95f07-fe1e-4b23-85f5-366b66f860b3" />



## Sample orders

| Order ID | Last 4 digits | Status (after seeding) |
|---|---|---|
| ORD-101 | 4321 | Out for Delivery |
| ORD-102 | 8890 | Delivered |
| ORD-103 | 1177 | Processing |
| ORD-104 | 5602 | Delivered |
| ORD-105 | 7345 | Shipped |
| ORD-106 | 2468 | Delivered |

## API reference

| Method and path | Purpose | Needs tool secret |
|---|---|---|
| `GET /api/health` | Health check | No |
| `POST /api/bolna-session?voice=tripti` | Create a call session (5 per minute per IP) | No |
| `POST /api/orders/lookup` | Verify and fetch an order | Yes |
| `POST /api/orders/cancel` | Cancel a processing order | Yes |
| `POST /api/handoffs` | Create a handoff | Yes |
| `GET /api/handoffs` | List handoffs with full details | Yes |
| `POST /api/calls` | Save a call record | No |
| `GET /api/calls`, `GET /api/calls/:callId` | Read call records | No |
| `GET /api/dashboard/{calls,handoffs,top-reasons,follow-ups}` | Dashboard data | No |
| `GET /api/bolna-voice-previews?voice=jessica` | Generate a preview (`jessica` or `eric`) | No |

## Data models

- **Order:** order ID, customer name, phone last 4, products, amount, payment method, status, courier, tracking ID and delivery dates.
- **Call:** call ID, customer, order, intent, language, transcript, tools used, verification, resolution, handoff, sentiment, summary and duration.
- **Handoff:** customer, order, reason, conversation summary and status (`Pending` or `Resolved`).

