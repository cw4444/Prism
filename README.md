# Prism - Alternate Timeline Explorer

Live Demo: https://prism-one-swart.vercel.app/

Ever wonder what would have happened if you'd said yes instead of no? Taken the other job? Sent that text? This app lets you write about something that happened to you and then shows you **5 alternate versions of reality** where things went differently. Some are only slightly different. Some go completely off the rails.

Inspired by the "Prism" device in Ted Chiang's short story *"Anxiety Is the Dizziness of Freedom"*.

---

## What You Need Before You Start

1. **Node.js** — this is what runs the app on your computer. Download it here: https://nodejs.org (click the big green button that says "LTS" and install it like any normal program).

2. **An API key** from one of:
   - **OpenAI** (the ChatGPT people) — sign up at https://platform.openai.com, go to API Keys, and create one. It'll look like `sk-...`
   - **Anthropic** (the Claude people) — sign up at https://console.anthropic.com, go to API Keys, and create one. It'll look like `sk-ant-...`

   - **xAI (Grok)** - create an API key at https://console.x.ai/.

   These charge per use; cost depends on the selected model and entry length. You'll need to add credit to your account.
   Your key is entered in the app and sent only to Prism's own API routes for that request. Do not put API keys into Vercel env vars for this project, because Vite client variables are bundled into the public site.

---

## How to Get It Running (Step by Step)

### Step 1: Download the project

Click the green **"Code"** button at the top of this page, then click **"Download ZIP"**. Unzip it somewhere you'll remember (like your Desktop).

Or if you have Git installed, open a terminal and type:
```
git clone https://github.com/cw4444/Claude-Prism-MWI.git
```

### Step 2: Open a terminal in the project folder

- **Windows**: Open the unzipped folder, click in the address bar at the top of the File Explorer window, type `cmd`, and press Enter.
- **Mac**: Open the unzipped folder in Finder, then go to the menu bar and click **Services > New Terminal at Folder**. (Or open Terminal and type `cd ` then drag the folder into the Terminal window and press Enter.)

### Step 3: Install the app

In your terminal, type this and press Enter:
```
npm install
```

It'll download a bunch of stuff. Wait for it to finish (takes about 30 seconds). You only need to do this once.

### Step 4: Start the app

In the same terminal, type:
```
npm run dev
```

You'll see something like:
```
VITE ready in 400ms

  ➜  Local: http://localhost:5173/
```

### Step 5: Open it in your browser

Open your web browser (Chrome, Firefox, Edge, whatever) and go to:

**http://localhost:5173**

You should see the Prism app with a dark background and a text box.

### Step 6: Paste your API key

At the top of the page you'll see a settings bar. Paste your API key into the key field. Prism automatically selects Anthropic, OpenAI, or xAI/Grok for recognised key prefixes. For older or unrecognised formats, choose the provider from the dropdown. It remembers each provider's key separately in this browser. Only save keys on a device you trust.

Leave **Advanced > Custom model override** blank for **Automatic**. Each activation fetches the live model list using your key, then prefers the newest recognised general-purpose model: Sonnet for Anthropic, full-size GPT for OpenAI, or Grok for xAI. Specialised coding, image, audio, search and premium Pro/Heavy models are excluded. Other text models are fallbacks when preferred ones are unavailable. The selected model ID appears in the settings bar.

Providers require an explicit model ID and do not publish a shared "standard model" setting. Automatic is Prism's selection rule, not a provider guarantee. It follows new versions within recognised families without a pinned model ID. If a model is rejected as unavailable, Prism tries the next candidate; invalid keys, billing errors and rate limits are reported directly. New naming conventions may need an update.

To choose a specific model or use a key without model-list permission, enter an exact ID in **Advanced**. A custom override is used as-is; clear it to return to Automatic.

### Step 7: Write and activate

Write something in the text box. It works best with diary-style entries about real things that happened to you — a conversation, a decision, a moment where things could have gone differently. Then hit **"Activate Prism"** and wait about 10-15 seconds.

---

## What You'll See

Five alternate timeline versions of your diary entry, each one showing:
- **Where reality branched** — the moment things diverged
- **The diary entry from that other timeline** — written in your voice, as if you lived it
- **A mood** — the emotional tone of that alternate reality
- **A divergence score** — how far that timeline drifted from what actually happened

The first timeline will be almost the same as yours. The last one might be unrecognisable.

---

## Shutting It Down

To stop the app, go back to your terminal and press **Ctrl+C**.

To start it again later, just repeat Steps 2, 4, and 5. You don't need to install again.

---

## Troubleshooting

**"npm is not recognised"** — You need to install Node.js (see "What You Need" above). After installing, close and reopen your terminal.

**The page is blank** — Make sure you went to `http://localhost:5173` (not localhost:3000). Check your terminal is still running `npm run dev`.

**"API error"** — Double-check your API key is correct and that you have credit on your selected provider account.

**Deploying on Vercel** — This app uses serverless API routes under `/api/*` to keep provider calls off the browser. Leave API keys out of Vercel environment variables and let users enter their own keys in the app.

---

Built with [OpenAI Codex](https://openai.com/codex) and [Claude](https://www.anthropic.com/claude), plus React + Vite. Have fun ruining your Saturday with the multiverse.

## Development checks

Run `npm test`, `npm run lint`, and `npm run build`. Tests use mocked provider responses and do not spend API credit. `npm run dev` and `npm run preview` include the same provider relay used by Vercel. A plain static-file host cannot run `/api/provider`; use Vercel or a Node server with that handler.

Provider API references: [OpenAI models](https://developers.openai.com/api/reference/resources/models), [Anthropic models](https://platform.claude.com/docs/en/api/models/list), and [xAI models](https://docs.x.ai/developers/rest-api-reference/inference/models).
