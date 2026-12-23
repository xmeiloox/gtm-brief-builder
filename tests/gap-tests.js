/* Checks that the gap flags and workstream levels behave. Open tests/test.html in a browser, or run: node tests/gap-tests.js */
(function (GB, report) {
  var base = {
    company: "Test Co", feature: "A test feature", stage: "ga", focus: "both", motion: "sales", impact: "some", onboarding: "yes",
    goal: "Grow signups", metric: "500 trials by T plus 4 weeks",
    audience: "Office managers at clinics with 5 to 50 staff", whyNow: "Customers asked for it",
    landscape: "Spreadsheets and one competitor", window: "T minus 6 weeks", materials: "Talk track, one-pager, FAQ"
  };
  function w(over) { var o = {}, k; for (k in base) o[k] = base[k]; for (k in over) o[k] = over[k]; return o; }
  function keys(input) { return GB.build(input).gaps.map(function (g) { return g.key; }); }
  function lvl(input, ws) { return GB.build(input).workstreams.filter(function (x) { return x.key === ws; })[0].level; }
  var results = [];
  function check(name, ok) { results.push({ name: name, ok: !!ok }); }

  check("A complete brief has no gaps", keys(base).length === 0);
  check("Missing audience is flagged", keys(w({ audience: "" })).indexOf("audience") >= 0);
  check("An audience of everyone is flagged", keys(w({ audience: "everyone" })).indexOf("audience") >= 0);
  check("Missing success metric is flagged", keys(w({ metric: "" })).indexOf("metric") >= 0);
  check("A success metric with no number is flagged", keys(w({ metric: "more signups" })).indexOf("metric") >= 0);
  check("Enablement with no materials is flagged", keys(w({ materials: "" })).indexOf("materials") >= 0);
  check("No materials is fine when enablement is skipped", (function () {
    var i = w({ materials: "", motion: "self", stage: "alpha", focus: "ret" });
    return lvl(i, "enablement") === "skip" ? keys(i).indexOf("materials") < 0 : true;
  })());
  check("Unknown impact on existing customers is flagged", keys(w({ impact: "unknown" })).indexOf("impact") >= 0);
  check("Unknown impact is a fix-first flag for a retention launch", GB.build(w({ impact: "unknown", focus: "ret" })).gaps.filter(function (g) { return g.key === "impact"; })[0].sev === "high");
  check("A calendar quarter in the launch window is flagged", keys(w({ window: "end of Q3" })).indexOf("window") >= 0);
  check("A relative launch window is accepted", keys(w({ window: "T minus 8 weeks" })).indexOf("window") < 0 && GB.parseWeeks("T minus 8 weeks") === 8);
  check("Retention focus skips acquisition", lvl(w({ focus: "ret" }), "acquisition") === "skip");
  check("Retention focus requires adoption", lvl(w({ focus: "ret" }), "adoption") === "req");
  check("New-signup focus at GA requires acquisition", lvl(w({ focus: "acq" }), "acquisition") === "req");
  check("Alpha skips acquisition", lvl(w({ stage: "alpha", focus: "acq" }), "acquisition") === "skip");
  check("Onboarding marked no is skipped", lvl(w({ onboarding: "no" }), "onboarding") === "skip");
  check("Self-serve buying lightens enablement", lvl(w({ motion: "self" }), "enablement") === "light");
  check("The copied brief holds no calendar dates", !/\b(19|20)\d\d\b|\b(January|February|March|April|June|July|August|September|October|November|December)\b|\b\d{1,2}\/\d{1,2}\b/.test(GB.toText(GB.build(base))));
  report(results);
})(typeof GB !== "undefined" ? GB : require("../brief-rules.js"), function (results) {
  var failed = results.filter(function (r) { return !r.ok; });
  if (typeof document !== "undefined" && document.getElementById("out")) {
    document.getElementById("out").innerHTML = results.map(function (r) { return '<li class="' + (r.ok ? "pass" : "fail") + '">' + (r.ok ? "Pass" : "Fail") + ": " + r.name + "</li>"; }).join("");
    document.getElementById("sum").textContent = (results.length - failed.length) + " of " + results.length + " checks pass";
  } else {
    results.forEach(function (r) { console.log((r.ok ? "PASS " : "FAIL ") + r.name); });
    console.log((results.length - failed.length) + " of " + results.length + " checks pass");
    if (failed.length && typeof process !== "undefined") process.exit(1);
  }
});
