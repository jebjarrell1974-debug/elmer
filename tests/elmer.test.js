// Loads the page's own code with a stand-in for the browser, checks the questions, and sits practice exams.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const code = html.match(/<script>([\s\S]*)<\/script>/)[1];

function load(date) {
  const app = { innerHTML: "" };
  const store = {};
  const localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
  class FakeDate extends Date { constructor(...a) { a.length ? super(...a) : super(date + "T12:00:00"); } }
  const run = new Function("document", "window", "localStorage", "Date", code +
    "\nreturn {POOLS,FIGS,LESSONS,VALID,go,startStudy,answer,next,startExam,pick,grade,drillMissed,state:()=>S,db:()=>DB};");
  const api = run({ querySelector: () => app }, { scrollTo() {} }, localStorage, FakeDate);
  return { ...api, page: () => app.innerHTML, store };
}

test("every question is complete", () => {
  const e = load("2026-12-28");
  const expected = { tech: [409, 35], gen: [423, 35], extra: [599, 50] };
  const seen = new Set();
  for (const [k, [count, groups]] of Object.entries(expected)) {
    const { q, exam } = e.POOLS[k];
    assert.equal(q.length, count);
    assert.equal(exam, groups);
    assert.equal(new Set(q.map(x => x.id.slice(0, 3))).size, groups);
    for (const x of q) {
      assert.ok(!seen.has(x.id), "duplicate " + x.id); seen.add(x.id);
      assert.equal(x.a.length, 4, x.id);
      assert.equal(new Set(x.a).size, 4, "repeated choice in " + x.id);
      assert.ok(x.a.every(Boolean) && x.a[x.c], x.id);
      if (x.f) assert.ok(e.FIGS[x.f], "missing diagram for " + x.id);
      assert.ok(e.LESSONS[k][x.id.slice(0, 2)], "missing lesson for " + x.id);
    }
  }
});

test("questions NCVEC withdrew are gone", () => {
  const e = load("2026-12-28");
  const ids = new Set(Object.values(e.POOLS).flatMap(p => p.q.map(x => x.id)));
  for (const id of ["G1A04", "G1C08", "G1C09", "G1C10", "G1E09", "G6B09", "G8C01", "G9C06", "G9D13", "E2A13", "E4D05", "E6D07", "E9E10"])
    assert.ok(!ids.has(id), id);
});

test("practice exams are built and graded like the real ones", () => {
  for (const k of ["tech", "gen", "extra"]) {
    const e = load("2026-12-28"), P = e.POOLS[k];
    e.startExam(k);
    const qs = e.state().exam.qs;
    assert.equal(new Set(qs.map(q => q.id.slice(0, 3))).size, P.exam);
    // Get exactly the passing number right, then one fewer.
    for (const right of [P.pass, P.pass - 1]) {
      e.startExam(k);
      e.state().exam.qs.forEach((q, i) => { e.state().exam.i = i; e.pick(i < right ? q.c : (q.c + 1) % 4); });
      e.grade();
      assert.equal(e.state().exam.right, right);
      assert.equal(e.page().includes("That's a pass"), right === P.pass);
    }
    e.drillMissed();
    assert.equal(e.state().queue.length, P.exam - P.pass + 1);
  }
});

test("study mode saves progress and every page draws", () => {
  const e = load("2026-12-28");
  e.startStudy("tech", "T1");
  const q = e.state().queue[0];
  e.answer(q.c); assert.match(e.page(), /Correct/);
  e.next();
  assert.equal(JSON.parse(e.store["elmer.v1"]).q[q.id].r, 1);
  for (const v of ["home", "stats"]) { e.go(v); assert.ok(e.page().length > 500); }
  for (const k of ["tech", "gen", "extra"]) {
    e.go("cls", { cls: k });
    for (const s of Object.keys(e.LESSONS[k])) { e.go("sub", { cls: k, sub: s }); assert.ok(!e.page().includes("undefined"), s); }
  }
});

test("the page warns once a question pool is out of date", () => {
  const now = load("2027-06-30"); now.go("cls", { cls: "gen" });
  assert.match(now.page(), /Good for exams from July 1, 2023 through June 30, 2027/);
  const later = load("2027-07-01"); later.go("cls", { cls: "gen" });
  assert.match(later.page(), /went out of use on June 30, 2027/);
  later.go("cls", { cls: "tech" });
  assert.match(later.page(), /Good for exams/);
});
