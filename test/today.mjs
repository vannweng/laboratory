import { test } from "node:test";
import assert from "node:assert/strict";
import { wordPlan, todayNumber, recallPlan, followPlan } from "../english/listening/plan.mjs";

test("first run fills three distinct slots and reviews forgotten words tomorrow", () => {
  const first = wordPlan(100, {}, {}, "A1");
  assert.equal(new Set(first.map(w => w.name)).size, 3);
  assert.ok(first.every(w => w.fresh));
  const history = Object.fromEntries(first.map((w,i) => [w.name, { day:100, forgot:i === 2 }]));
  const next = wordPlan(101, {}, history, "A1");
  assert.deepEqual(next.map(w => w.fresh), [false,false,true]);
  assert.equal(next[0].name, first[2].name);
  assert.ok(!history[next[2].name]);
});

test("yesterday's bookmark and a forgotten word get priority", () => {
  const [a,b,c] = wordPlan(100, {}, {}, "A2");
  const history = { [a.name]: {day:20}, [b.name]: {day:90,forgot:true} };
  const plan = wordPlan(101, {100:c.value}, history, "A1");
  assert.deepEqual(plan.slice(0,2).map(w => w.name), [c.name,b.name]);
  assert.ok(plan[2].fresh);
});

test("follow-along persists independently of memorization and recall waits overnight", () => {
  const item = {id:1,start:0,markers:[3,6],completed:[]};
  const daily = followPlan([item]);
  daily.entries[0].done = true;
  assert.ok(followPlan([item],daily).entries[0].done);
  assert.equal(recallPlan([item]).entry,null);
  item.completed.push("0:3");
  item.reviewedDays = {"0:3":todayNumber()};
  assert.equal(recallPlan([item]).entry,null);
  item.reviewedDays["0:3"]--;
  assert.equal(recallPlan([item]).entry.end,3);
});
