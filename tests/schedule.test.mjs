import assert from "node:assert/strict";
import test from "node:test";

import { getNextWeekdayRange } from "../src/lib/schedule.ts";

test("returns a selected weekday in the browser's timezone", () => {
  const now = new Date("2026-12-28T08:00:00.000Z");
  const range = getNextWeekdayRange("monday", "Europe/Helsinki", now);
  assert.equal(range.date, "2026-12-28");
  assert.equal(range.from, Math.floor(Date.parse("2026-12-27T22:00:00.000Z") / 1000));
  assert.ok(range.from < Math.floor(now.getTime() / 1000));
  assert.equal(new Intl.DateTimeFormat("en", { timeZone: range.timezone, weekday: "long" }).format(new Date(range.to * 1000)), "Tuesday");
});

test("selecting a weekday that already passed moves it to the next week", () => {
  const now = new Date("2026-12-29T08:00:00.000Z");
  const range = getNextWeekdayRange("monday", "Europe/Helsinki", now);
  assert.equal(range.date, "2027-01-04");
  assert.ok(range.from > Math.floor(now.getTime() / 1000));
});

test("schedule day boundaries account for daylight saving time", () => {
  const now = new Date("2027-03-27T12:00:00.000Z");
  const range = getNextWeekdayRange("sunday", "Europe/Helsinki", now);
  assert.equal(range.date, "2027-03-28");
  assert.equal(range.to - range.from, 23 * 60 * 60);
});

test("unknown timezones fall back to UTC instead of failing the route", () => {
  const range = getNextWeekdayRange("monday", "Mars/Olympus_Mons", new Date("2026-12-28T10:00:00.000Z"));
  assert.equal(range.timezone, "UTC");
  assert.equal(range.date, "2026-12-28");
});
