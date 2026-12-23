# GTM brief builder

A one-page tool for product marketers. You answer a few questions about a launch, and it builds a full go-to-market brief. The brief covers the goal, the feature, the market landscape, why you are doing it, who it is for and an activation plan by workstream. The plan follows the release stage and the focus of the launch. The tool also flags what is missing and copies a clean brief you can paste into a doc, an email or a chat thread.

[Try it in your browser](https://xmeiloox.github.io/work/tool-gtm-brief-builder.html)

![GTM brief builder running on made-up sample data](docs/demo.png)

Built with Claude from Mei's PMM process.

## How to use it

1. On GitHub, select **Code**, then **Download ZIP**, and unzip the file.
2. Double-click `index.html`. It opens in your browser with a made-up example, so you can see a finished brief.
3. Select **Start blank** for your own launch. **Load the example** brings the example back.
4. Pick the release stage, the GTM focus, how customers buy, the change for existing customers and whether onboarding changes.
5. Fill in the short answers. The brief updates as you type.
6. Read the gaps at the bottom of the brief and close them with the person who knows the answer.
7. Select **Copy brief**, then paste the brief anywhere as plain text.

You need no install, account or internet. The page saves nothing and sends nothing. The example company, Wrenhollow, does not exist.

## The brief sections

1. **Goal**, with one success metric: a number, a target and when you check it.
2. **The feature**: what it is, what it does and who can use it at this stage.
3. **Market landscape**: what customers use today instead.
4. **Why we are doing this**: what changed to make this the right time.
5. **Who it is for**: segment, role and problem, plus what changes for existing customers.
6. **Activation plan** by workstream, each marked Required, Lighter or Skipped with an owner by role:
   - Acquisition
   - Sales enablement and materials
   - Sales operations and CRM updates
   - Onboarding impact and what that team needs
   - Adoption and rollout for existing customers
7. **Timeline**, counted back from launch day (T minus 6 weeks, T, T plus 2 weeks). It never uses calendar dates, so the plan holds when the date moves.
8. **Readiness checklist** for the go or no-go.
9. **Gaps to close.**

## How the focus changes the brief

- **New signups and acquisition.** At general availability, acquisition, sales enablement, CRM updates and onboarding are required. Current customers get a lighter note and a help article.
- **Retention and adoption for existing customers.** Acquisition is skipped. The rollout plan for current customers is required: waves or opt in, in-app and email messages, customer success talking points and an adoption check-in.
- **Both.** At general availability, all five workstreams are required.
- **Earlier stages ask for less.** Alpha skips acquisition and onboarding. Beta adds a waitlist page and a rule for what reps may promise.
- **Your answers adjust it.** Self-serve buying lightens sales work. A big change for current customers moves adoption up. If onboarding does not change, that workstream is skipped.

## What it flags

- No audience, or an audience too broad to plan against
- No success metric, or one with no target number
- Sales enablement in scope with no materials listed
- Impact on existing customers unknown (a fix-first flag when the launch is about current customers)
- Onboarding impact unknown, no goal, no reason for now, no market landscape
- A calendar date in the launch window instead of a relative timeline

## Optional: draft the messaging with AI

When the brief is approved, use **Copy brief with the AI prompt** and paste it into Claude, ChatGPT, Gemini or Grok. The prompt is also in `ai-prompt.txt`. It asks for a positioning statement, three key messages with proof and a short announcement. It also asks for a talk track for reps and a list of what is missing. It tells the AI to use only the facts in the brief and to mark claims that need a source. Read every line before you use any of it.

## How to adapt it

- **Your own template.** `brief-template.md` is the same brief as a fill-in document for teams that work in docs.
- **Your own workstreams, owners and checklists.** They are written in plain sentences in `brief-rules.js`. Open it in any text editor, change the wording, save and refresh the page. A teammate comfortable with simple edits can add a workstream such as legal review or partner enablement.
- **Your own levels.** The same file has a small table of Required, Lighter and Skipped for each workstream by focus and stage. Change a word, save and refresh.
- **Check your changes.** Open `tests/test.html` in a browser. Every line should say Pass. To run the same 18 checks with Node, use `node tests/gap-tests.js`.

## Where it breaks

- It catches empty answers, not weak ones. A vague audience still reads like a finished brief.
- Pricing changes, regulated markets and partner launches need workstreams this version does not include.
- AI drafts can add a number or claim that sounds right. Check every one against the brief.

## Files

- `index.html`: the tool
- `brief-rules.js`: the workstreams, levels, gap flags and timeline the tool uses
- `brief-template.md`: the brief as a fill-in document
- `ai-prompt.txt`: the prompt for the optional AI step
- `tests/test.html`: checks for the gap flags and levels, in the browser
- `tests/gap-tests.js`: the checks themselves, which also run in Node

## License

MIT, see [LICENSE](LICENSE).
