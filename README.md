# Prism — Elsewhere, today

Five fictional counterparts keep diaries in worlds that cannot reach each other. A woman who shares your impatience might spend the day restoring a ceiling in Valparaíso. Another might walk a snowy railway platform, deciding whether to ring her brother. Neither needs to have faced your decisions.

![The five illustrated diary tabs and a sample diary from Shetland](preview.png)

## Read without an account

The web app opens on **New reading**. Choose **Sample diaries** or click any of the five landscapes to read an example. Return with **New reading** to pick up your draft.

The sample collection includes five diaries and a second page for each, set a month later. Choose a landscape and select **Read on**. These are prewritten stories. Reading them never calls a provider. Choose **View landscape** beside a diary title to open its postcard. **Save picture** downloads a scalable SVG illustration.

In the portable edition, double-click **Prism.html** for these ten pages and Markdown export.

## How the postcards work

The initial reading asks for each counterpart’s home location, terrain, landmark and light in the same text request as the diary. Prism draws a stylised scene in the browser. The place, title and diary ID determine the composition. Returning to a life keeps its first home view, even when later pages describe travel.

These are imagined views, with no map lookup or additional image service. For older readings or missing scene details, Prism looks for clues in the place name and first diary entry, then falls back to a village in the hills.

## Make a reading

In the Windows portable edition, with Node.js 22.14 or newer installed, extract the entire folder and double-click **Start Prism.cmd**. Open [Prism on this computer](http://127.0.0.1:48371/) and keep the terminal open. Press Ctrl+C in that window to stop. You can also run `node local.mjs` from the extracted folder.

1. Choose **New reading**. Select Anthropic, OpenAI or xAI and enter your own API key. Recognised key prefixes can change the selection. Check the provider before submitting. Each generation or revisit can cost money.
2. Leave the model override blank for automatic selection or enter an exact ID. Automatic ranks the provider’s available models and can retry a rejected model on the same provider. Explicit overrides are used as entered. Each generated page records the provider and model.
3. **Your diary** is an optional local record of your day. Prism leaves it out of requests. **Family resemblance** is the part shared with the model. Try a few dispositions, such as “dry humour, impatient with ceremony, quick to notice who’s missing”. Leave this blank to let the model invent a resemblance. Avoid personal identifiers.
4. Optional effects start at None. Choose a distortion, constraint or tone, or roll each independently. **Open five worlds** asks for five independent lives. The date gives the stories a common frame. There is no common event, communication between worlds or numerical measure of distance.
5. From the latest page, choose a day, month, year or decade and **Revisit**. The model gets that one life’s previous pages, the interval and its creative settings. Long diaries can cost more or reach a model’s context limit. Previous pages stay intact if generation fails.

The model writes fiction on request. Nothing runs between visits. The app validates the page structure and rejects duplicate entries. How recognisable and distinct the lives feel is a matter of writing quality.

## Privacy and portability

- The relay receives your provider key and forwards the request to your selected provider. Initial generation sends the date, optional dispositions and writing instructions. Treat any text placed in the dispositions field as shared. The portable server listens only on this computer.
- New keys are held in memory until the page reloads or closes. **Clear keys & old settings** also removes settings stored by earlier releases on this browser origin. This version does not reuse legacy saved keys.
- The archive includes private diary text in plain browser storage. Other people using your browser profile can read it. A different browser, port or site has a separate archive. Clearing site data removes it. Earlier readings on the same origin remain available to read and export, without the new continuation feature.
- Markdown exports of your readings include the private entry. Keep them out of public repositories. The archive supports deleting individual readings. Export before changing computers.

## Run from source

From the project folder in Ubuntu or WSL with Node.js 22.14 and npm installed, run

```bash
npm ci
npm run dev
```

Open the local address printed by Vite. Both development and preview mount the same provider handler as Vercel. Never put a key in client code or Vite environment variables.

```bash
npm test
npm run lint
npm run portable
```

The tests use mock responses. The portable command builds the web app and produces the standalone folder in `dist/local`. For a regular web build use `npm run build`. A static-only host cannot serve the live relay.

Inspired by Ted Chiang’s *Anxiety Is the Dizziness of Freedom*. Charli’s brief for this edition draws on Lewisian counterparts. Original Prism by Claude and OpenAI Codex with Charli. Counterpart edition and sample diaries by Codex.
