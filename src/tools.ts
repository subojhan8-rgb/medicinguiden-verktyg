import type { refs } from "./ref.ts";
export const [
  lung,
  heart,
  acute,
  kidney,
  endo,
  blood,
  liver,
  infection,
  neuro,
  nutrition,
  ob,
  ped,
] = [
  "Lungmedicin",
  "Kardiologi",
  "Akutmedicin",
  "Njurmedicin",
  "Endokrinologi",
  "Blodgas",
  "Hepatologi",
  "Infektionsmedicin",
  "Neurologi",
  "Nutrition",
  "Obstetrik",
  "Pediatrik",
];
export const risk = "Riskmodell",
  calc = "Beräkning",
  diag = "Diagnostiska kriterier",
  screen = "Screening",
  group = "Klassifikation";
type Field = {
  label: string;
  unit: string;
  min: number;
  max: number;
  choices?: string[];
  alt?: [string, number];
  integer?: boolean;
};
type Result = { value: string; level?: number; points?: number[] };
export type Tool = {
  id: string;
  name: string;
  area: string;
  kind: string;
  description: string;
  search: string;
  source: keyof typeof refs;
  method: string;
  note: string;
  fields: Field[];
  run: (v: number[]) => Result;
};
export const tools: Tool[] = [];
function add(
  id: string,
  name: string,
  area: string,
  kind: string,
  description: string,
  search: string,
  source: Tool["source"],
  method: string,
  note: string,
  fields: Field[],
  run: Tool["run"],
) {
  tools.push({
    id,
    name,
    area,
    kind,
    description,
    search,
    source,
    method,
    note,
    fields,
    run,
  });
}
const n = (
  label: string,
  unit: string,
  min = 0,
  max = 9999,
  alt?: [string, number],
  integer = false,
): Field => ({ label, unit, min, max, alt, integer });
const select = (label: string, ...choices: string[]): Field => ({
  ...n(label, "", 0, choices.length - 1, undefined, true),
  choices,
});
const yes = (label: string) => select(label, "Nej", "Ja");
const age = n("Ålder", "år", 18, 125, undefined, true),
  rr = n("Andningsfrekvens", "/min", 1, 150),
  bp = n("Systoliskt blodtryck", "mmHg", 1, 400),
  pulse = n("Hjärtfrekvens", "/min", 1, 350);
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
const fmt = (x: number) =>
  x.toLocaleString("sv-SE", { maximumFractionDigits: 2 });
const result = (value: string, level = 0) => ({ value, level });
function score(points: number[], max: number, label = "", level = 0) {
  return {
    ...result(
      fmt(sum(points)) +
        " av " +
        fmt(max) +
        " poäng" +
        (label ? " · " + label : ""),
      level,
    ),
    points,
  };
}
export function parse(f: Field, s = "", alt = false) {
  if (!/^\d+([.,]\d+)?$/.test(s)) return NaN;
  const x = Number(s.replace(",", ".")) * (alt && f.alt ? f.alt[1] : 1);
  return x >= f.min && x <= f.max && (!f.integer || Number.isInteger(x))
    ? x
    : NaN;
}
export function evaluate(t: Tool, v: number[]) {
  if (
    t.fields.some(
      (f, i) =>
        !Number.isFinite(v[i]) ||
        v[i] < f.min ||
        v[i] > f.max ||
        (f.integer && !Number.isInteger(v[i])),
    )
  )
    return;
  return t.run(v);
}
for (const hospital of [true, false]) {
  add(
    hospital ? "curb-65" : "crb-65",
    hospital ? "CURB-65" : "CRB-65",
    lung,
    risk,
    "Allvarlighetsgrad vid pneumoni",
    "lunginflammation pneumonia hosta feber",
    "crb",
    "BTS · Ett poäng vardera för konfusion, " +
      (hospital ? "urea >7 mmol/L, " : "") +
      "andningsfrekvens ≥30/min, lågt blodtryck och ålder ≥65 år.",
    "Vuxna med samhällsförvärvad pneumoni " +
      (hospital ? "på sjukhus." : "i primärvård.") +
      " Avser mortalitetsrisk. Beakta graviditet och samsjuklighet. Tecken på sepsis eller andningssvikt kräver akut bedömning oavsett poäng.",
    [
      yes("Nytillkommen konfusion"),
      ...(hospital ? [n("Urea", "mmol/L", 0, 200)] : []),
      rr,
      yes("Systoliskt tryck <90 eller diastoliskt ≤60 mmHg"),
      age,
    ],
    (v) => {
      const [a, b, c] = v.slice(-3),
        p = [
          v[0],
          ...(hospital ? [+(v[1] > 7)] : []),
          +(a >= 30),
          b,
          +(c >= 65),
        ],
        s = sum(p),
        l = s <= (hospital ? 1 : 0) ? 1 : s < 3 ? 2 : 4;
      return score(
        p,
        p.length,
        ["", "Låg risk", "Intermediär risk", "", "Hög risk"][l],
        l,
      );
    },
  );
}
add(
  "cha2ds2-vasc",
  "CHA₂DS₂-VASc",
  heart,
  risk,
  "Strokerisk vid förmaksflimmer",
  "atrial fibrillation stroke tia",
  "af",
  "Lip 2010 · Ålder 65–74 ger 1, ≥75 ger 2. Tidigare stroke/TIA ger 2. Övriga ja ger 1 vardera.",
  "För vuxna med förmaksflimmer. Kontrollera tidigare händelser och aktuell riktlinje. Denna äldre modell ska inte ensam styra antikoagulation.",
  [
    yes("Hjärtsvikt"),
    yes("Hypertoni i anamnesen"),
    age,
    yes("Diabetes"),
    yes("Tidigare stroke eller TIA"),
    yes("Kärlsjukdom"),
    yes("Kvinnligt kön enligt modellen"),
  ],
  ([h, b, a, d, s, v, f]) =>
    score([h, b, a >= 75 ? 2 : +(a >= 65), d, 2 * s, v, f], 9),
);
add(
  "qsofa",
  "qSOFA",
  acute,
  risk,
  "Risk vid misstänkt infektion",
  "sepsis quick sofa",
  "qs",
  "Sepsis-3 · Ett poäng för systoliskt tryck ≤100, andningsfrekvens ≥22 respektive förändrat mentalt status.",
  "Vuxna utanför intensivvård. Bedöm organpåverkan och vitalparametrar skyndsamt vid misstänkt sepsis. Låg poäng utesluter inte sepsis.",
  [bp, rr, yes("Förändrat mentalt status")],
  ([b, r, m]) => score([+(b <= 100), +(r >= 22), m], 3),
);
add(
  "egfr",
  "eGFR · CKD-EPI",
  kidney,
  calc,
  "Skattning av njurfunktion",
  "kreatinin renal kidney gfr",
  "egfr",
  "CKD-EPI 2021 · 142 × min(Scr/κ,1)^α × max(Scr/κ,1)^−1,2 × 0,9938^ålder. För kvinnor multipliceras med 1,012. κ och α är 0,7 och −0,241 för kvinnor, 0,9 och −0,302 för män. Scr anges i mg/dL.",
  "Vuxna med stabilt IDMS-standardiserat kreatinin. Olämplig vid akut förändring. Avvikande muskelmassa kan ge fel. Bedöm trend och albuminuri.",
  [
    age,
    select("Kön enligt formeln", "Man", "Kvinna"),
    n("P-kreatinin", "µmol/L", 1, 5000, ["mg/dL", 88.4]),
  ],
  ([a, f, c]) => {
    const x = c / 88.4 / (f ? 0.7 : 0.9);
    return result(
      fmt(
        142 *
          Math.min(x, 1) ** (f ? -0.241 : -0.302) *
          Math.max(x, 1) ** -1.2 *
          0.9938 ** a *
          (f ? 1.012 : 1),
      ) + " ml/min/1,73 m²",
    );
  },
);
add(
  "bmi",
  "BMI",
  endo,
  screen,
  "Kroppsmasseindex för vuxna",
  "body mass index vikt obesitas fetma",
  "bmi",
  "CDC · Vikt i kg delad med längden i meter i kvadrat. Klass före avrundning.",
  "För personer från 20 år. BMI skiljer inte muskler från fett. Beakta kroppssammansättning och viktutveckling. Ej för bedömning under graviditet.",
  [n("Vikt", "kg", 1, 700), n("Längd", "cm", 40, 280, ["m", 100])],
  ([w, h]) => {
    const b = (w * 10000) / (h * h);
    return result(
      fmt(b) +
        " kg/m² · " +
        [
          "Undervikt",
          "Normalvikt",
          "Övervikt",
          "Obesitas grad 1",
          "Obesitas grad 2",
          "Obesitas grad 3",
        ][[18.5, 25, 30, 35, 40, Infinity].findIndex((x) => b < x)],
    );
  },
);
add(
  "gcs",
  "Glasgow Coma Scale",
  acute,
  group,
  "Gradering av medvetandegrad",
  "gcs trauma medvetslöshet",
  "gcs",
  "GCS · Summera bästa ögonreaktion (1–4), verbala svar (1–5) och motorik (1–6).",
  "För vuxna där alla delar kan bedömas. Lämna ej bedömbart svar tomt vid exempelvis intubation. Följ delpoäng över tid. Sjunkande medvetande kräver akut bedömning.",
  [
    select(
      "Ögon",
      "Ingen öppning",
      "Vid smärtstimulus",
      "På uppmaning",
      "Spontant",
    ),
    select(
      "Verbalt",
      "Inget",
      "Ljud",
      "Enstaka olämpliga ord",
      "Förvirrat samtal",
      "Orienterad",
    ),
    select(
      "Motorik",
      "Ingen",
      "Extension",
      "Avvikande flexion",
      "Drar undan",
      "Lokaliserar",
      "Följer uppmaning",
    ),
  ],
  (v) =>
    score(
      v.map((x) => x + 1),
      15,
    ),
);
add(
  "feverpain",
  "FeverPAIN",
  infection,
  screen,
  "Streptokocker vid halsont",
  "sore throat halsfluss tonsillit",
  "fever",
  "FeverPAIN · Ett poäng per uppfyllt kriterium.",
  "Vid akut halsont. Högre poäng talar för ökad sannolikhet för streptokocker. Bedöm virusorsak och provtagningsbehov enligt svensk rutin. Akut bedömning vid luftvägspåverkan.",
  [
    "Feber senaste dygnet",
    "Var på tonsillerna",
    "Kontakt inom tre dygn från symtomstart",
    "Kraftigt inflammerade tonsiller",
    "Varken hosta eller snuva",
  ].map(yes),
  (v) => score(v, v.length),
);
add(
  "shock",
  "Shock Index",
  acute,
  calc,
  "Puls i förhållande till blodtryck",
  "chock trauma blödning",
  "shock",
  "SI = puls / systoliskt blodtryck.",
  "Vuxna vid cirkulatorisk bedömning. Betablockad och rytmrubbning kan påverka index. Bedöm perfusion och vitalparametrar. Misstänkt chock är akut.",
  [pulse, bp],
  ([p, b]) => result(fmt(p / b)),
);
for (const [i, name] of [
  "Bazett",
  "Fridericia",
  "Framingham",
  "Hodges",
].entries())
  add(
    "qtc-" + name.toLowerCase(),
    "QTc · " + name,
    heart,
    calc,
    "Frekvenskorrigerat QT-intervall",
    "ekg ecg arytmi",
    "qt",
    [
      "QT / √RR",
      "QT / ∛RR",
      "QT i ms + 154 × (1 − RR)",
      "QT i ms + 1,75 × (puls − 60)",
    ][i] + ". RR i sekunder = 60 / puls.",
    "För vuxna med regelbunden rytm. Kontrollera QT manuellt. Extrema frekvenser, breddökade QRS och oregelbunden rytm kan ge missvisande resultat.",
    [n("Uppmätt QT", "ms", 1, 1500, ["s", 1000]), pulse],
    ([q, p]) =>
      result(
        fmt(
          [
            q / Math.sqrt(60 / p),
            q / Math.cbrt(60 / p),
            q + 154 * (1 - 60 / p),
            q + 1.75 * (p - 60),
          ][i],
        ) + " ms",
      ),
  );
const gfr = n("Relativt GFR", "ml/min/1,73 m²", 0, 300),
  acr = n("U-albumin/kreatinin", "mg/mmol", 0, 5000);
for (const full of [true, false])
  add(
    full ? "ckd" : "acr",
    full ? "Kronisk njursjukdom" : "Albuminuri",
    kidney,
    group,
    full ? "GFR- och albuminurikategori" : "Gradering efter albumin/kreatinin",
    "ckd njursvikt proteinuri",
    "ckd",
    "KDIGO 2024 · A1 <3, A2 3–30, A3 >30." +
      (full
        ? " G1 ≥90, G2 ≥60 till <90, G3a ≥45 till <60, G3b ≥30 till <45, G4 ≥15 till <30, G5 <15."
        : ""),
    "Vuxna med stabila värden. Bekräfta varaktighet och bedöm andra tecken på njurskada. En mätning räcker inte för kronisk diagnos. ACR avser albumin, inte totalt protein.",
    full ? [gfr, acr] : [acr],
    (v) => {
      const a = v.at(-1)!;
      return result(
        (full
          ? ["G1", "G2", "G3a", "G3b", "G4", "G5"][
              [90, 60, 45, 30, 15, 0].findIndex((x) => v[0] >= x)
            ] + " · "
          : "") + (a < 3 ? "A1" : a <= 30 ? "A2" : "A3"),
      );
    },
  );
const criteria = (ok: boolean) =>
  result(ok ? "Kriterier uppfyllda" : "Kriterier inte uppfyllda");
add(
  "hba1c",
  "HbA1c",
  endo,
  calc,
  "Omvandling från IFCC till NGSP",
  "diabetes långtidsblodsocker",
  "ngsp",
  "NGSP (%) = 0,09148 × IFCC + 2,152.",
  "Omvandlar standardiserade laboratoriesvar. Bedömer inte glukoskontroll. Förändrad erytrocytöverlevnad kan påverka klinisk tolkning.",
  [n("HbA1c enligt IFCC", "mmol/mol", 0, 350)],
  ([x]) => result(fmt(x * 0.09148 + 2.152) + " %"),
);
const ast = n("ASAT", "U/L", 0.01, 100000, ["µkat/L", 60]),
  plt = n("Trombocyter", "10⁹/L", 0.01, 5000);
for (const fib of [true, false])
  add(
    fib ? "fib-4" : "apri",
    fib ? "FIB-4" : "APRI",
    liver,
    screen,
    "Icke-invasiv skattning av leverfibros",
    "hepatit levercirros",
    fib ? "liver" : "apri",
    fib
      ? "Ålder × ASAT / (TPK × √ALAT), enzymer i U/L."
      : "100 × ASAT / övre referensgräns för ASAT / TPK.",
    "För vuxna med kronisk hepatit C. Akut inflammation och andra orsaker till trombocytopeni kan påverka utfallet. Tolka med etiologi och kompletterande fibrosbedömning.",
    fib
      ? [age, ast, n("ALAT", "U/L", 0.01, 100000, ["µkat/L", 60]), plt]
      : [
          ast,
          n("Övre referensgräns för ASAT", "U/L", 0.01, 1000, ["µkat/L", 60]),
          plt,
        ],
    ([a, b, c, d]) =>
      result(fmt(fib ? (a * b) / (d * Math.sqrt(c)) : (100 * a) / b / c)),
  );
add(
  "holliday",
  "Holliday–Segar",
  ped,
  calc,
  "Teoretiskt underhållsbehov av vätska",
  "barn vätskebehov",
  "fluid",
  "Holliday–Segar · 100 ml/kg för första 10 kg, 50 ml/kg för följande 10 kg och 20 ml/kg därutöver per dygn.",
  "Barn efter neonatalperioden. Ej ordination, resuscitering eller ersättning av förluster. Bedöm elektrolyter, vätskestatus och behov av restriktion.",
  [n("Vikt", "kg", 0.1, 150)],
  ([w]) =>
    result(
      fmt(
        100 * Math.min(w, 10) +
          50 * Math.min(Math.max(w - 10, 0), 10) +
          20 * Math.max(w - 20, 0),
      ) + " ml/dygn",
    ),
);
const exclude = "Ingen annan ICHD-3-diagnos förklarar besvären bättre",
  head =
    "Vuxna med återkommande huvudvärk. Överväg migrän, spänningshuvudvärk och sekundära orsaker. Bedöm neurologstatus och förlopp. Åskknallshuvudvärk eller nytillkommet neurologiskt bortfall kräver akut utredning.";
for (const m of [true, false])
  add(
    m ? "migran" : "spanning",
    m ? "Migrän utan aura" : "Spänningshuvudvärk",
    neuro,
    diag,
    m ? "Migrän utan aura hos vuxna" : "Sporadisk episodisk form",
    "headache huvudvärk",
    m ? "mig" : "tension",
    "ICHD-3 · Både anfallsmönster och duration, minst två av fyra smärtdrag, associerade symtom enligt frågan och uteslutning av annan förklaring krävs.",
    head,
    (m
      ? [
          "Minst fem anfall med detta mönster",
          "4–72 timmar utan effektiv behandling",
          "Ensidig",
          "Pulserande",
          "Måttlig eller svår",
          "Vardaglig aktivitet förvärrar eller undviks",
          "Illamående eller kräkning, alternativt både ljus- och ljudkänslighet",
          exclude,
        ]
      : [
          "Minst tio episoder med detta mönster, i snitt <1 dag/månad och <12 dagar/år",
          "30 minuter till sju dygn",
          "Dubbelsidig",
          "Tryckande, inte pulserande",
          "Lindrig eller måttlig",
          "Ingen försämring av vardaglig aktivitet",
          "Varken illamående eller kräkning och högst ett av ljus- och ljudkänslighet",
          exclude,
        ]
    ).map(yes),
    (v) =>
      criteria(!!(v[0] && v[1] && sum(v.slice(2, 6)) >= 2 && v[6] && v[7])),
  );
add(
  "kluster",
  "Klusterhuvudvärk",
  neuro,
  diag,
  "Typiskt attackmönster",
  "cluster headache horton",
  "cluster",
  "ICHD-3 · Alla fyra grupper krävs i typfallet. Källan tillåter undantag för intensitet, längd och frekvens under mindre än halva aktiva perioden.",
  head,
  [
    "Minst fem attacker med svår eller mycket svår ensidig smärta vid eller ovan ögat eller i tinningen, obehandlad i 15–180 minuter",
    "Rastlöshet eller minst ett ensidigt fynd på smärtsidan såsom rött eller tårande öga, nästäppa, rinnsnuva, svullet ögonlock, ansikts- eller pannsvettning, mios eller ptos",
    "En attack varannan dag till åtta per dygn",
    exclude,
  ].map(yes),
  (v) =>
    result(
      v.every(Boolean)
        ? "Typkriterier uppfyllda"
        : "Typkriterier inte uppfyllda · kontrollera undantag",
    ),
);
const bic = n("Bikarbonat", "mmol/L", 0.1, 100),
  co = n("Arteriellt pCO₂", "kPa", 0.1, 40, ["mmHg", 0.133322368]),
  gasnote =
    "För vuxna. Kontrollera provkvalitet, kliniskt förlopp och lokala referensintervall. Tumreglerna förutsätter en enkel primär rubbning. Vid avvikelse överväg blandad rubbning och kontrollera elektrolyter, laktat och anjongap. Akut påverkan kräver omedelbar bedömning.";
for (const [i, name] of [
  "Anjongap",
  "Albuminkorrigerat anjongap",
  "Delta Gap",
].entries())
  add(
    ["ag", "ag-albumin", "delta-gap"][i],
    name,
    blood,
    calc,
    [
      "Omätta joner utan kalium",
      "Korrigering vid lågt albumin",
      "Avvikelse från lokalt normalvärde",
    ][i],
    "anion gap acidos",
    "acid",
    "Na − (Cl + HCO₃)" +
      ["", " + 0,25 × (referensalbumin − albumin)", " − normalt anjongap"][i] +
      ".",
    gasnote,
    [
      n("Natrium", "mmol/L", 1, 250),
      n("Klorid", "mmol/L", 1, 250),
      bic,
      ...(i === 1
        ? [n("Albumin", "g/L", 0, 100), n("Referensalbumin", "g/L", 1, 100)]
        : i === 2
          ? [n("Normalt anjongap", "mmol/L", 0, 40)]
          : []),
    ],
    ([a, b, c, d, e]) =>
      result(
        fmt(a - b - c + (i === 1 ? 0.25 * (e - d) : i === 2 ? -d : 0)) +
          " mmol/L",
      ),
  );
const winter = (x: number) =>
  fmt((1.5 * x + 6) * 0.133322368) +
  "–" +
  fmt((1.5 * x + 10) * 0.133322368) +
  " kPa";
add(
  "winter",
  "Winters formel",
  blood,
  calc,
  "Förväntat pCO₂ vid metabol acidos",
  "respiratorisk kompensation",
  "acid",
  "Förväntat pCO₂ i mmHg = 1,5 × HCO₃ + 8 ±2. Omräknat till kPa.",
  gasnote,
  [bic],
  ([x]) =>
    result(
      x >= 24
        ? "Kontrollera indikationen. Bikarbonat är inte under 24 mmol/L."
        : winter(x),
    ),
);
const patterns = [
  "Metabol acidos",
  "Metabol alkalos",
  "Respiratorisk acidos",
  "Respiratorisk alkalos",
];
function compensation(i: number, h: number, p: number) {
  const d = Math.abs(p - 40) / 10;
  if (i === 0)
    return (
      "Förväntat pCO₂ enligt Winter " +
      winter(h) +
      ". " +
      (p < 1.5 * h + 6
        ? "Lägre än förväntat. Överväg samtidig respiratorisk alkalos."
        : p > 1.5 * h + 10
          ? "Högre än förväntat. Överväg samtidig respiratorisk acidos."
          : "Inom förväntat intervall.")
    );
  if (i === 1)
    return (
      "Förväntat pCO₂ cirka " +
      fmt(Math.min(55, 40 + 0.6 * (h - 24)) * 0.133322368) +
      "–" +
      fmt(Math.min(55, 40 + 0.75 * (h - 24)) * 0.133322368) +
      " kPa."
    );
  return (
    "Förväntat HCO₃ akut " +
    fmt(24 + (i === 2 ? 1 : -2) * d) +
    "–" +
    fmt(24 + (i === 2 ? 2 : -1) * d) +
    ", kroniskt " +
    fmt(24 + (i === 2 ? 3 : -5) * d) +
    "–" +
    fmt(24 + (i === 2 ? 4 : -4) * d) +
    " mmol/L."
  );
}
const method =
  "Merck Manual · Referenspunkter 24 mmol/L och 40 mmHg. Winter vid metabol acidos. Vid metabol alkalos ökar pCO₂ 0,6–0,75 mmHg per mmol/L, högst 55 mmHg. Per 10 mmHg ändras HCO₃ akut 1–2, kroniskt +3 till +4 vid acidos eller −4 till −5 vid alkalos.";
patterns.forEach((name, i) =>
  add(
    ["ma", "mal", "ra", "ral"][i],
    name,
    blood,
    calc,
    "Förväntad kompensation",
    "syra bas metabol respiratorisk",
    "acid",
    method,
    gasnote,
    [bic, co],
    ([h, c]) =>
      result(
        [h < 24, h > 24, c / 0.133322368 > 40, c / 0.133322368 < 40][i]
          ? compensation(i, h, c / 0.133322368)
          : "Kontrollera vald primärrubbning och provvärden.",
      ),
  ),
);
add(
  "blodgas",
  "Arteriell blodgas",
  blood,
  calc,
  "Stegvis syra–basbedömning",
  "abg acidos alkalos blandade rubbningar",
  "acid",
  method,
  gasnote,
  [n("Arteriellt pH", "", 6, 8), bic, co],
  ([ph, h, c]) => {
    const p = c / 0.133322368;
    const candidates = [
      ph < 7.35 && h < 24,
      ph > 7.45 && h > 24,
      ph < 7.35 && p > 40,
      ph > 7.45 && p < 40,
    ].flatMap((b, i) => (b ? [i] : []));
    return result(
      "1. " +
        (ph < 7.35 ? "Acidemi" : ph > 7.45 ? "Alkalemi" : "pH 7,35–7,45") +
        "\n2. " +
        (candidates.length === 1
          ? "Möjlig primär rubbning · " +
            patterns[candidates[0]] +
            "\n3. " +
            compensation(candidates[0], h, p)
          : candidates.length
            ? "Misstänkt blandad rubbning · " +
              candidates.map((i) => patterns[i]).join(" och ")
            : "Ingen entydig primär rubbning. Kompensation eller blandad rubbning kan föreligga."),
    );
  },
);
