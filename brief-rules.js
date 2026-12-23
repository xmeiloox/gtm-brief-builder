/* GTM brief builder: the rules. Same logic on the portfolio page, the standalone tool and the test page. */
var GB = (function () {
  var STAGES = {
    alpha: { name: "Alpha", opens: "Alpha opens to a small, hand-picked group", who: "a few hand-picked customers or design partners" },
    beta: { name: "Beta", opens: "Beta opens", who: "a wider set of customers who opt in" },
    ga: { name: "General availability", opens: "General availability", who: "every customer the plan includes" }
  };
  var FOCUS = {
    acq: "New signups and acquisition",
    ret: "Retention and adoption for existing customers",
    both: "Both: new signups and existing customers"
  };
  var LEVEL_WORD = { req: "Required", light: "Lighter", skip: "Skipped" };
  var ORDER = ["req", "light", "skip"];
  function down(l) { return ORDER[Math.min(2, ORDER.indexOf(l) + 1)]; }
  function up(l) { return ORDER[Math.max(0, ORDER.indexOf(l) - 1)]; }

  /* Base level for each workstream by focus, then by stage: [alpha, beta, ga]. */
  var BASE = {
    acquisition: { acq: ["skip", "light", "req"], ret: ["skip", "skip", "skip"], both: ["skip", "light", "req"] },
    enablement: { acq: ["light", "light", "req"], ret: ["light", "light", "req"], both: ["light", "req", "req"] },
    salesops: { acq: ["light", "light", "req"], ret: ["skip", "light", "light"], both: ["light", "light", "req"] },
    onboarding: { acq: ["skip", "light", "req"], ret: ["skip", "skip", "light"], both: ["skip", "light", "req"] },
    adoption: { acq: ["skip", "skip", "light"], ret: ["req", "req", "req"], both: ["light", "req", "req"] }
  };
  var STAGE_IX = { alpha: 0, beta: 1, ga: 2 };

  var WS = {
    acquisition: {
      title: "Acquisition", owner: "Growth or demand gen lead, with the PMM on messaging",
      req: ["Launch message and proof points for the new audience", "Landing page and signup path updated", "Paid, organic, email and partner plan with budget", "Launch post or announcement and press decision"],
      light: ["Waitlist or beta signup page", "Short recruit message for the beta group", "Hold paid spend until the results are in"],
      skip: "Not in scope at this stage. Nothing goes out to new prospects yet."
    },
    enablement: {
      title: "Sales enablement and materials", owner: "PMM, with the sales enablement lead",
      req: ["Pitch and talk track: who it is for, the problem, the proof", "One-pager and demo script", "Objection handling and competitive notes", "Training session and a short recording for reps who miss it", "Pricing and packaging answer, if anything changes"],
      light: ["Short brief for account teams on what it is and who is in the group", "FAQ for questions from customers in the group", "Rule for what reps may and may not promise yet"],
      skip: "Not in scope at this stage."
    },
    salesops: {
      title: "Sales operations and CRM updates", owner: "Sales ops or RevOps lead",
      req: ["Product, plan or add-on set up in the CRM and billing", "Fields to track interest, trials and adoption", "Lead source and campaign tracking for launch traffic", "Routing rules for new inbound leads", "Dashboard for the success metric"],
      light: ["CRM flag for accounts in the alpha or beta group", "Simple view of who is in, who is active and who gave feedback"],
      skip: "No CRM changes at this stage."
    },
    onboarding: {
      title: "Onboarding impact", owner: "Onboarding or implementation lead, with customer success enablement",
      req: ["Decide where the feature shows up in setup and first use", "Update setup guides, help articles and in-app tips", "Train the onboarding team: what changed, what to say, what to watch for", "Materials the onboarding team needs: walkthrough, FAQ, screenshots"],
      light: ["Confirm whether new accounts see it during setup", "Short note to the onboarding team so they are not surprised"],
      skip: "No change to onboarding at this stage."
    },
    adoption: {
      title: "Adoption and rollout for existing customers", owner: "Lifecycle marketing and customer success lead",
      req: ["Decide the rollout: everyone at once, in waves, or opt in", "In-app and email messages for current customers", "Customer success talking points and a plan for accounts at risk", "Adoption metric, a check-in point and a feedback loop", "Change notice if anything they rely on moves or breaks"],
      light: ["Short note to current customers when it reaches them", "Help article and release note"],
      skip: "Current customers are not part of this stage."
    }
  };
  var WS_KEYS = ["acquisition", "enablement", "salesops", "onboarding", "adoption"];

  function clean(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim(); }

  function parseWeeks(win) {
    var t = clean(win).toLowerCase();
    if (!t) return null;
    var m = t.match(/(\d+)\s*(week|wk|w\b)/);
    if (m) return Math.max(1, Math.min(26, parseInt(m[1], 10)));
    var d = t.match(/(\d+)\s*(day|d\b)/);
    if (d) return Math.max(1, Math.round(parseInt(d[1], 10) / 7));
    var mo = t.match(/(\d+)\s*(month|mo\b)/);
    if (mo) return Math.max(1, Math.min(26, parseInt(mo[1], 10) * 4));
    return null;
  }
  function looksLikeDate(win) {
    var t = clean(win).toLowerCase();
    return /\b(19|20)\d\d\b/.test(t) || /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\b/.test(t) || /\b\d{1,2}[\/.]\d{1,2}\b/.test(t) || /\bq[1-4]\b/.test(t);
  }

  function levels(input) {
    var stage = STAGE_IX[input.stage] == null ? 2 : STAGE_IX[input.stage];
    var focus = BASE.acquisition[input.focus] ? input.focus : "both";
    var out = {}, why = {};
    WS_KEYS.forEach(function (k) {
      out[k] = BASE[k][focus][stage];
      why[k] = [];
    });
    if (input.motion === "self") {
      if (out.enablement !== "skip") { out.enablement = down(out.enablement); why.enablement.push("Customers buy on their own, so reps need less."); }
      if (out.salesops === "req") { out.salesops = "light"; why.salesops.push("Self-serve buying keeps CRM work small."); }
    }
    if (input.onboarding === "yes" && out.onboarding === "skip" && input.stage !== "alpha") { out.onboarding = "light"; why.onboarding.push("You said it changes onboarding."); }
    if (input.onboarding === "yes" && out.onboarding === "light" && input.stage === "ga") { out.onboarding = "req"; why.onboarding.push("You said it changes onboarding, and every new account will see it."); }
    if (input.onboarding === "no" && out.onboarding !== "skip") { out.onboarding = "skip"; why.onboarding.push("You said onboarding does not change. Confirm with the onboarding lead."); }
    if (input.impact === "major" && out.adoption !== "req") { out.adoption = up(out.adoption); if (out.adoption === "skip") out.adoption = "light"; why.adoption.push("You said current customers feel a big change."); }
    if (input.impact === "none" && out.adoption === "req") { out.adoption = "light"; why.adoption.push("You said current customers see no change, so a note is enough."); }
    return { level: out, why: why };
  }

  function gaps(input, lv) {
    var g = [];
    var aud = clean(input.audience).toLowerCase();
    if (!aud) g.push({ key: "audience", sev: "high", text: "No audience. Name who it is for: the segment, the role and the problem they have." });
    else if (/^(everyone|all users|all customers|anyone|all)\.?$/.test(aud) || aud.split(" ").length < 3) g.push({ key: "audience", sev: "high", text: "The audience is too broad to plan against. Narrow it to a segment and a role." });
    var met = clean(input.metric);
    if (!met) g.push({ key: "metric", sev: "high", text: "No success metric. Pick the one number that says this worked, with a target and when you will check it." });
    else if (!/\d/.test(met)) g.push({ key: "metric", sev: "med", text: "The success metric has no target number." });
    if (lv.level.enablement !== "skip" && !clean(input.materials)) g.push({ key: "materials", sev: "high", text: "Sales enablement is in scope but no materials are listed. Reps need at least a talk track and an FAQ." });
    if (input.impact === "unknown" || !input.impact) g.push({ key: "impact", sev: input.focus === "acq" ? "med" : "high", text: "Impact on existing customers is unknown. Ask Product what changes for current accounts before the rollout plan is set." });
    if (input.onboarding === "unknown" || !input.onboarding) g.push({ key: "onboarding", sev: "med", text: "Onboarding impact is unknown. Check with the onboarding lead whether setup or first use changes." });
    if (!clean(input.goal)) g.push({ key: "goal", sev: "high", text: "No goal. Say what the business wants from this launch." });
    if (!clean(input.whyNow)) g.push({ key: "whynow", sev: "med", text: "No reason for now. Say what changed: a customer ask, a competitor move, a deal blocker or a roadmap bet." });
    if (!clean(input.landscape)) g.push({ key: "landscape", sev: "med", text: "No market landscape. Name the alternatives customers use today, even if it is a spreadsheet." });
    if (looksLikeDate(input.window)) g.push({ key: "window", sev: "med", text: "Write the launch window as a relative timeline, such as T minus 6 weeks, so the plan holds when the date moves." });
    else if (parseWeeks(input.window) == null) g.push({ key: "window", sev: "med", text: "No launch window. Add how far out the launch is, such as T minus 6 weeks. The timeline uses 6 weeks until you do." });
    return g;
  }

  function timeline(input, lv) {
    var n = parseWeeks(input.window);
    if (n == null || looksLikeDate(input.window)) n = 6;
    var L = lv.level, st = STAGES[input.stage] || STAGES.ga;
    var rows = [];
    function at(w, what, who, ws) { if (!ws || L[ws] !== "skip") rows.push({ w: w, what: what, who: who }); }
    function wk(frac) { return Math.max(1, Math.round(n * frac)); }
    at(n, "Brief signed off: goal, audience, scope and metric", "PMM, with the product and engineering leads");
    at(wk(0.8), "Positioning and messaging drafted and reviewed", "PMM");
    at(wk(0.65), "CRM and tracking changes scoped", "Sales ops or RevOps", "salesops");
    at(wk(0.55), "Materials drafted: talk track, one-pager, FAQ", "PMM", "enablement");
    at(wk(0.5), "Setup guides and help content updated", "Onboarding lead", "onboarding");
    at(wk(0.45), "Rollout plan and customer messages drafted", "Lifecycle marketing", "adoption");
    at(wk(0.4), "Landing page, signup path and channel plan ready", "Growth lead", "acquisition");
    at(wk(0.3), "Enablement session for sales and success", "PMM and sales enablement", "enablement");
    at(wk(0.3), "Onboarding team trained", "Onboarding lead", "onboarding");
    at(wk(0.2), "CRM changes live and tested", "Sales ops or RevOps", "salesops");
    at(1, "Go or no-go: readiness checklist reviewed", "PMM runs it, product lead decides");
    rows.push({ w: 0, what: st.opens, who: "Everyone on the launch" });
    rows.push({ w: -2, what: "First read on the success metric and feedback", who: "PMM" });
    rows.push({ w: -4, what: input.stage === "ga" ? "Launch readout to leadership" : "Decide what changes before the next stage", who: "PMM, with the product lead" });
    rows.sort(function (a, b) { return b.w - a.w; });
    rows.forEach(function (r) { r.t = r.w > 0 ? "T minus " + r.w + (r.w === 1 ? " week" : " weeks") : r.w === 0 ? "T" : "T plus " + (-r.w) + " weeks"; });
    return { weeks: n, rows: rows };
  }

  function checklist(input, lv) {
    var c = ["Goal, audience and success metric agreed with Product", "Scope and stage confirmed with Engineering", "Positioning and messaging approved by the PMM"];
    if (lv.level.acquisition !== "skip") c.push("Launch channels and spend approved");
    if (lv.level.enablement !== "skip") c.push("Reps trained and materials published where they look for them");
    if (lv.level.salesops !== "skip") c.push("CRM fields and tracking tested end to end");
    if (lv.level.onboarding !== "skip") c.push("Onboarding team trained and setup content updated");
    if (lv.level.adoption !== "skip") c.push("Rollout plan and customer messages approved, success team briefed");
    c.push("Support has the FAQ and knows who to escalate to");
    c.push("Dashboard for the success metric is live before launch day");
    if (input.stage !== "ga") c.push("Feedback loop set: where input goes and who reads it");
    return c;
  }

  function build(input) {
    var lv = levels(input);
    var st = STAGES[input.stage] || STAGES.ga;
    var ws = WS_KEYS.map(function (k) {
      var l = lv.level[k], d = WS[k];
      return { key: k, title: d.title, level: l, levelWord: LEVEL_WORD[l], owner: l === "skip" ? "" : d.owner, items: l === "skip" ? [] : d[l], note: l === "skip" ? d.skip : "", why: lv.why[k] };
    });
    return {
      input: input, stage: st, focusName: FOCUS[input.focus] || FOCUS.both,
      workstreams: ws, gaps: gaps(input, lv), timeline: timeline(input, lv), checklist: checklist(input, lv)
    };
  }

  function v(s, fallback) { s = clean(s); return s || fallback; }

  function toText(b) {
    var i = b.input, out = [];
    out.push("GO-TO-MARKET BRIEF: " + v(i.feature, "Untitled feature").split(/[,.]/)[0].toUpperCase());
    out.push((i.company ? clean(i.company) + " | " : "") + "Stage: " + b.stage.name + " | Focus: " + b.focusName + " | Launch: " + (b.timeline.weeks) + " weeks out");
    out.push("Owner: PMM. Product and engineering leads confirm scope. Sign-off by the PMM before anything ships.");
    out.push("");
    out.push("1. GOAL"); out.push(v(i.goal, "[missing]")); out.push("Success metric: " + v(i.metric, "[missing]")); out.push("");
    out.push("2. THE FEATURE"); out.push(v(i.feature, "[missing]") + ". Available to " + b.stage.who + "."); out.push("");
    out.push("3. MARKET LANDSCAPE"); out.push(v(i.landscape, "[missing]")); out.push("");
    out.push("4. WHY WE ARE DOING THIS"); out.push(v(i.whyNow, "[missing]")); out.push("");
    out.push("5. WHO IT IS FOR"); out.push(v(i.audience, "[missing]"));
    out.push("Existing customers: " + ({ none: "no change for them", some: "some change for them", major: "a big change for them", unknown: "impact unknown" })[i.impact || "unknown"] + ".");
    out.push("");
    out.push("6. GO-TO-MARKET ACTIVATION");
    b.workstreams.forEach(function (w) {
      out.push("");
      out.push(w.title + ": " + w.levelWord + (w.owner ? " | Owner: " + w.owner : ""));
      w.why.forEach(function (y) { out.push("  Why: " + y); });
      if (w.note) out.push("  " + w.note);
      w.items.forEach(function (x) { out.push("  - " + x); });
    });
    if (clean(i.materials)) { out.push(""); out.push("Materials planned: " + clean(i.materials)); }
    out.push(""); out.push("7. TIMELINE (relative to launch day, T)");
    b.timeline.rows.forEach(function (r) { out.push("  " + r.t + ": " + r.what + " (" + r.who + ")"); });
    out.push(""); out.push("8. READINESS CHECKLIST");
    b.checklist.forEach(function (x) { out.push("  [ ] " + x); });
    out.push(""); out.push("9. GAPS TO CLOSE");
    if (!b.gaps.length) out.push("  None found.");
    b.gaps.forEach(function (g) { out.push("  [" + (g.sev === "high" ? "Fix first" : "Check") + "] " + g.text); });
    return out.join("\n");
  }

  var PROMPT = [
    "You are helping a product marketing manager draft launch messaging.",
    "Below is a go-to-market brief. Use only the facts in it. Do not invent numbers, customer names, quotes or features.",
    "",
    "Draft:",
    "1. A positioning statement: for whom, the problem, what the feature does, why it is better than the alternatives named in the market landscape.",
    "2. Three key messages, each with the proof point from the brief that supports it. If the brief has no proof for a message, say so.",
    "3. A short launch announcement for the audience in the brief, under 150 words.",
    "4. A talk track for reps: a two-sentence opener, three discovery questions and answers to the two objections you expect.",
    "5. A list of anything in the brief that is missing or unclear and would weaken the messaging.",
    "",
    "Write in plain words. No hype. Mark every claim that needs a source.",
    "",
    "BRIEF:"
  ].join("\n");

  return { build: build, toText: toText, gaps: gaps, levels: levels, parseWeeks: parseWeeks, looksLikeDate: looksLikeDate, PROMPT: PROMPT, STAGES: STAGES, FOCUS: FOCUS };
})();
if (typeof module !== "undefined") module.exports = GB;
