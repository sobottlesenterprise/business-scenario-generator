# Business Scenario Generator

Realistic Irish business case studies for **Junior Cycle** and **Leaving Cert Business**, made on demand:
a named (fictional) Irish business, real towns, € figures, questions graded by difficulty with marks, a
hidden marking scheme, and the key terms for the topic.

- 16 topics grouped by syllabus unit: Entrepreneurship, Marketing Mix, Market Research, Break-even,
  Cash Flow Forecasts, Ratio Analysis, Sources of Finance, Management Skills, HRM, Industrial Relations,
  Ethics & CSR, Consumer Rights, Insurance, Business Organisations, Globalisation & EU, Business Plans
- Three levels (JC / LC Ordinary / LC Higher), three lengths (5-minute starter → exam-style ABQ), 3–8 questions
- **Works with no internet and no API key**: a built-in bank of 20 scenarios that get new names, towns and figures every time
- With an API key, Claude writes brand-new scenarios, and follows your "custom twist" (e.g. *set in a Cork coffee shop*)
- **Calculations are always right**: break-even, cash flow, ratios and the insurance average clause are calculated by the app, never by the AI
- Teacher tools: Regenerate, **New numbers only** (same story, fresh figures, answers re-worked), edit any text,
  save to a searchable library, copy, print a student copy or a teacher copy, and **Projector mode**

---

## The easy way: put it online (about 10 minutes, free)

You need a free **GitHub** account (to hold the code) and a free **Vercel** account (to run the website).

1. Create a GitHub account at <https://github.com/signup> if you don't have one.
2. Make a new empty repository called `business-scenario-generator` at <https://github.com/new>,
   then upload this folder's files to it (on the new repository page click **"uploading an existing file"**
   and drag in everything *except* the `node_modules` and `.next` folders).
3. Go to <https://vercel.com/new>, sign in with GitHub, choose the `business-scenario-generator` repository and press **Deploy**.
4. After a minute you get a link like `https://business-scenario-generator-abc.vercel.app`. Bookmark it. That's the app.

It works straight away using the offline scenario bank. To switch on AI-written scenarios, see below.

> **One-click button.** Once the code is on GitHub, you can also share this button (replace `YOUR-GITHUB-NAME`):
>
> `[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR-GITHUB-NAME/business-scenario-generator&env=ANTHROPIC_API_KEY&envDescription=Optional%20Claude%20API%20key%20for%20AI-written%20scenarios)`
>
> **Prefer Netlify?** At <https://app.netlify.com/start> pick the same GitHub repository and press **Deploy**. Netlify detects everything automatically.

### Switching on AI-written scenarios (optional)

1. Get an API key: sign in at <https://console.anthropic.com>, add a little credit under **Billing**,
   then go to **API keys → Create key** and copy it (it starts with `sk-ant-`).
2. In Vercel: open your project → **Settings → Environment Variables**. Add
   - Name: `ANTHROPIC_API_KEY`  Value: *your key*
3. Go to **Deployments**, click the three dots on the latest one and choose **Redeploy**.

The settings panel will now say "AI writing is on". Each AI scenario takes 20–40 seconds and costs a few
cent. If the AI is ever unavailable, the app quietly uses the offline bank instead.

**Keep strangers from using your credit (recommended once the key is set):** also add an environment
variable `ACCESS_CODE` with any password you like. The app will then show an "Access code" box. The
code is remembered on each computer, so you only type it once.

---

## Running it on your own computer

1. Install **Node.js** (the "LTS" version) from <https://nodejs.org>.
2. Open this folder in a terminal (on Windows: right-click the folder → *Open in Terminal*).
3. Run these two commands:

```bash
npm install
```

```bash
npm run dev
```

4. Open <http://localhost:3000> in your browser.

For AI scenarios on your computer, copy the file `.env.example` to a new file called `.env.local`
and paste your key after `ANTHROPIC_API_KEY=`, then restart `npm run dev`.

---

## How to use it in class

| Button | What it does |
| --- | --- |
| **Generate scenario** | A new case study for the chosen level, topic, length and number of questions |
| **Regenerate** | A different scenario with the same settings |
| **New numbers only** | Keeps every word and changes the figures, with every calculated answer worked out again. Handy for giving two classes different versions |
| **Edit text** | Change any wording, marks, difficulty, answers or key terms. Add or remove questions |
| **Show marking scheme** | Reveals the answers (in red, like a marked copy) |
| **Save to library** | Keeps the scenario in this browser. **My library** lets you search and reopen saved ones. Use *Download library* to move them to another computer |
| **Copy / Copy with answers** | Plain text for Word, Google Docs, Teams or OneNote |
| **Print student copy** | Clean sheet with name/class lines and writing space, no answers. Cash flow tables print with blanks to fill in |
| **Print teacher copy** | The same sheet with the full marking scheme |
| **Projector mode** | Full screen with big text. Keys: <kbd>A</kbd> answers on/off, <kbd>+</kbd>/<kbd>−</kbd> text size, <kbd>←</kbd>/<kbd>→</kbd> case study or questions, <kbd>Esc</kbd> close |

The library and your last scenario are saved in the browser on that computer. Clearing browser data removes them, so download a backup now and then.

---

## For the technically curious

- **Next.js 16 + React 19 + TypeScript**, plain CSS. One API route (`app/api/generate`) talks to Claude so the API key never reaches the browser.
- **Model:** `claude-sonnet-5-5` by default (change with `ANTHROPIC_MODEL`; effort with `ANTHROPIC_EFFORT` = low/medium/high).
  The request uses structured outputs (a JSON schema) and server-side refusal fallbacks. The reply is validated with Zod and extra checks.
  If it fails validation, Claude gets one retry with the list of problems. If that fails too, the offline bank is used.
- **Numbers never come from the AI.** Scenarios are stored as templates with `{{placeholders}}` plus a table of values.
  For numeric topics a seeded calculation engine (`lib/calc/`) produces the figures and the worked answers. Claude only writes the story around them.
  This is also what makes "New numbers only" possible, and inline edits are mapped back to placeholders.
- Offline bank: `lib/offline/templates.ts`. Add a scenario by copying one of the entries.

```bash
npm test
```

runs 1,200+ checks: every calculation across 300 random seeds per engine, every topic × level × length × question count in the offline bank,
templating round-trips, and the AI pipeline against a fake Claude.
