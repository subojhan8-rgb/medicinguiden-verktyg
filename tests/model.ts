import { test } from "node:test";
import assert from "node:assert/strict";
import { tools, parse, evaluate } from "../src/tools.ts";
const samples: [string, number[], string][] = [
  ["curb-65", [0, 7, 30, 1, 65], "3 av 5 poäng · Hög"],
  ["crb-65", [0, 29, 0, 65], "1 av 4 poäng · Intermediär"],
  ["cha2ds2-vasc", [0, 1, 75, 1, 1, 1, 0], "7 av"],
  ["qsofa", [100, 22, 0], "2 av"],
  ["egfr", [50, 0, 88.4], "91,69"],
  ["bmi", [80, 200], "20 kg/m² · Normalvikt"],
  ["gcs", [3, 4, 5], "15 av"],
  ["feverpain", [1, 0, 1, 0, 1], "3 av"],
  ["shock", [90, 120], "0,75"],
  ["qtc-bazett", [400, 120], "565,69"],
  ["qtc-fridericia", [400, 120], "503,97"],
  ["qtc-framingham", [400, 120], "477 ms"],
  ["qtc-hodges", [400, 120], "505 ms"],
  ["ckd", [45, 30], "G3a · A2"],
  ["acr", [3], "A2"],
  ["hba1c", [48], "6,54"],
  ["fib-4", [50, 60, 100, 150], "2"],
  ["apri", [80, 40, 200], "1"],
  ["holliday", [25], "1 600"],
  ["migran", [1, 1, 1, 1, 0, 0, 1, 1], "Kriterier uppfyllda"],
  ["spanning", [1, 1, 0, 1, 0, 0, 1, 1], "Kriterier inte"],
  ["kluster", [1, 1, 1, 1], "Typkriterier uppfyllda"],
  ["ag", [140, 104, 24], "12 mmol"],
  ["ag-albumin", [140, 104, 24, 20, 40], "17 mmol"],
  ["delta-gap", [140, 104, 24, 10], "2 mmol"],
  ["winter", [12], "3,2–3,73"],
  ["ma", [12, 3.5], "Förväntat pCO₂ enligt Winter 3,2–3,73"],
  ["mal", [34, 6], "Förväntat pCO₂ cirka 6,13–6,33"],
  ["ra", [26, 60 * 0.133322368], "Förväntat HCO₃ akut 26–28, kroniskt 30–32"],
  ["ral", [22, 30 * 0.133322368], "Förväntat HCO₃ akut 22–23, kroniskt 19–20"],
  ["blodgas", [7.2, 15, 7], "1. Acidemi\n2. Misstänkt blandad"],
];
const get = (id: string) => tools.find((t) => t.id === id)!;
test("unikt testfall per verktyg", () =>
  assert.deepEqual(
    tools.map((t) => t.id).sort(),
    [...new Set(samples.map((a) => a[0]))].sort(),
  ));
for (const [id, v, expected] of samples)
  test(id, () => {
    const t = get(id),
      r = evaluate(t, v)!;
    assert.ok(
      r.value.replace(/\s/g, " ").startsWith(expected.replace(/\s/g, " ")),
      r.value,
    );
    t.fields.forEach((f, i) => {
      for (const bad of [NaN, Infinity, -1, f.min - 1, f.max + 1])
        assert.equal(evaluate(t, v.with(i, bad)), undefined);
      for (const s of ["", " ", "1e2", "-2", "NaN", "1.2.3", "1,2.4"])
        assert.ok(isNaN(parse(f, s)));
      for (const x of [f.min, f.max, v[i]])
        assert.equal(parse(f, String(x).replace(".", ",")), x);
      if (f.alt)
        assert.ok(
          Math.abs(parse(f, String(v[i] / f.alt[1]), true) - v[i]) < 1e-8,
        );
    });
  });
test("gränser för BMI, ACR, GFR och vätska", () => {
  for (const [i, x] of [18.5, 25, 30, 35, 40].entries())
    for (const d of [-0.01, 0, 0.01])
      assert.ok(
        get("bmi")
          .run([4 * (x + d), 200])
          .value.endsWith(
            [
              "Undervikt",
              "Normalvikt",
              "Övervikt",
              "grad 1",
              "grad 2",
              "grad 3",
            ][i + +(d >= 0)],
          ),
      );
  for (const x of [2.99, 3, 3.01, 29.99, 30, 30.01])
    assert.equal(
      get("acr").run([x]).value,
      x < 3 ? "A1" : x > 30 ? "A3" : "A2",
    );
  for (const [i, x] of [15, 30, 45, 60, 90].entries())
    for (const d of [-0.1, 0, 0.1])
      assert.ok(
        get("ckd")
          .run([x + d, 0])
          .value.startsWith(
            ["G5", "G4", "G3b", "G3a", "G2", "G1"][i + +(d >= 0)],
          ),
      );
  for (const [i, w] of [9.9, 10, 10.1, 19.9, 20, 20.1].entries())
    assert.equal(
      parseInt(get("holliday").run([w]).value.replace(/\s/g, "")),
      [990, 1000, 1005, 1495, 1500, 1502][i],
    );
});
test("poäng vid brytpunkter", () => {
  for (const d of [-1, 0, 1]) {
    assert.deepEqual(
      get("curb-65").run([0, 7 + d * 0.1, 30 + d, 0, 65 + d]).points,
      [0, +(d > 0), +(d >= 0), 0, +(d >= 0)],
    );
    assert.deepEqual(get("qsofa").run([100 + d, 22 + d, 1]).points, [
      +(d <= 0),
      +(d >= 0),
      1,
    ]);

    for (const a of [65, 75])
      assert.equal(
        get("cha2ds2-vasc").run([0, 0, a + d, 0, 0, 0, 0]).points![2],
        +(a === 75) + +(d >= 0),
      );
  }
});
test("samtliga poängkombinationer och ytterligheter", () => {
  for (const [id, min, max] of [
    ["curb-65", 0, 5],
    ["crb-65", 0, 4],
    ["cha2ds2-vasc", 0, 9],
    ["gcs", 3, 15],
    ["feverpain", 0, 5],
    ["qsofa", 0, 3],
  ] as const) {
    const t = get(id);
    const totals = t.fields
      .reduce<number[][]>(
        (prev, f) =>
          prev.flatMap((a) =>
            (f.choices
              ? f.choices.map((_, i) => i)
              : f.unit === "år"
                ? [18, 65, 75]
                : [f.min, f.max]
            ).map((x) => [...a, x]),
          ),
        [[]],
      )
      .map((v) => {
        const r = t.run(v),
          s = r.points!.reduce((a, b) => a + b);
        assert.equal(
          Number(r.value.split(" ")[0].replace("−", "-").replace(",", ".")),
          s,
        );
        return s;
      });
    assert.equal(Math.min(...totals), min);
    assert.equal(Math.max(...totals), max);
  }
});
test("samtliga kombinationer i huvudvärkskriterierna", () => {
  for (const id of ["migran", "spanning", "kluster"]) {
    const t = get(id),
      length = t.fields.length;
    for (let bits = 0; bits < 2 ** length; bits++) {
      const v = Array.from({ length }, (_, i) => (bits >> i) & 1);
      const ok =
        length === 4
          ? bits === 15
          : [0, 1, 6, 7].every((i) => v[i]) &&
            v.slice(2, 6).filter(Boolean).length >= 2;
      assert.equal(t.run(v).value.includes("inte"), !ok);
    }
  }
});
test("pH-värden på båda sidor om referensintervallet", () => {
  for (const ph of [7.349, 7.35, 7.351, 7.449, 7.45, 7.451])
    assert.ok(
      get("blodgas")
        .run([ph, 24, 5.3])
        .value.includes(
          ph < 7.35 ? "Acidemi" : ph > 7.45 ? "Alkalemi" : "7,35–7,45",
        ),
    );
});
test("riskgrupper pneumoni", () => {
  for (const id of ["curb-65", "crb-65"]) {
    const t = get(id);
    for (let i = 0; i <= t.fields.length; i++) {
      const v = (id === "curb-65" ? [1, 8, 30, 1, 65] : [1, 30, 1, 65]).map(
        (x, j) => (j < i ? x : t.fields[j].min),
      );
      assert.equal(
        t.run(v).level,
        (id === "curb-65" ? [1, 1, 2, 4, 4, 4] : [1, 2, 2, 4, 4])[i],
      );
    }
  }
});
test("kreatinin och könsspecifika brytpunkter", () => {
  for (const female of [0, 1]) {
    const k = female ? 0.7 : 0.9;
    for (const x of [k - 0.001, k, k + 0.001]) {
      const val = Number(
        get("egfr")
          .run([45, female, x * 88.4])
          .value.split(" ")[0]
          .replace(",", "."),
      );
      const power = x > k ? -1.2 : female ? -0.241 : -0.302;
      assert.ok(
        Math.abs(
          val - 142 * (female ? 1.012 : 1) * 0.9938 ** 45 * (x / k) ** power,
        ) < 0.006,
      );
    }
  }
});
