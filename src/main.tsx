import "@fontsource-variable/inter/index.css";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  HeartPulse,
  Star,
  Moon,
  Sun,
  Search,
  ArrowRight,
  Flame,
  Clock3,
  Brain,
  Stethoscope,
  FlaskConical,
  Scale,
  Baby,
  ClipboardList,
  Copy,
  Link2,
  Printer,
  RotateCcw,
  Layers,
  ChevronRight,
  Menu,
  X,
  Apple,
  Droplets,
  HeartHandshake,
  Microscope,
  Wind,
  BookOpen,
} from "lucide-react";
import {
  tools,
  parse,
  evaluate,
  diag,
  acute,
  blood,
  type Tool,
} from "./tools.ts";
import { refs } from "./ref.ts";
import "./style.css";
const areas = [...new Set(tools.map((t) => t.area))];
const icons: Record<string, typeof Activity> = {
  Kardiologi: HeartPulse,
  Akutmedicin: Activity,
  Lungmedicin: Wind,
  Njurmedicin: Droplets,
  Endokrinologi: Scale,
  Infektionsmedicin: Microscope,
  Blodgas: FlaskConical,
  Neurologi: Brain,
  Hepatologi: Stethoscope,
  Pediatrik: Baby,
  Nutrition: Apple,
  Obstetrik: HeartHandshake,
};
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]/g, "");
function near(a: string, b: string): boolean {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return (
    a.slice(i + +(a.length >= b.length)) ===
      b.slice(i + +(b.length >= a.length)) ||
    (a[i] === b[i + 1] &&
      a[i + 1] === b[i] &&
      a.slice(i + 2) === b.slice(i + 2))
  );
}
function read(k: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(k) || "[]").filter((id: string) =>
      tools.some((t) => t.id === id),
    );
  } catch {
    return [];
  }
}
function save(k: string, ids: string[]) {
  try {
    localStorage.setItem(k, JSON.stringify(ids));
  } catch {}
}
function Wave() {
  return (
    <svg
      aria-hidden
      className="wave"
      viewBox="0 0 1440 340"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="fade">
          <stop stopColor="#0dafa8" />
          <stop offset=".32" stopColor="#6fcbd5" stopOpacity="0" />
          <stop offset=".65" stopColor="#74bded" stopOpacity="0" />
          <stop offset="1" stopColor="#16b3ae" />
        </linearGradient>
      </defs>
      {Array.from({ length: 34 }, (_, i) => (
        <path
          key={i}
          d={`M-20 ${75 + i * 5} C135 ${20 + i * 9},195 ${385 - i * 6},460 210 S850 130,990 205 S1280 ${-30 + i * 9},1460 ${125 + i * 4}`}
          stroke="url(#fade)"
          fill="none"
          opacity=".27"
        />
      ))}
    </svg>
  );
}
const nav = [
  ["", "Start"],
  ["alla", "Kalkylatorer"],
  ["kriterier", diag],
  ["specialiteter", "Specialiteter"],
  ["favoriter", "Favoriter"],
];
function App() {
  const [route, setRoute] = useState(location.hash.slice(1)),
    [dark, setDark] = useState(false),
    [menu, setMenu] = useState(false),
    [q, Q] = useState(""),
    [area, A] = useState(""),
    [kind, K] = useState(""),
    [fav, F] = useState(() => read("favoriter")),
    [history, H] = useState(() => read("senaste"));
  const t = tools.find((t) => t.id === route);
  function clear() {
    Q("");
    A("");
    K("");
    setMenu(false);
  }
  useEffect(() => {
    const change = () => {
      clear();
      setRoute(location.hash.slice(1));
      scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.title = t
      ? t.name + " · MedicinGuiden"
      : "MedicinGuiden – Medicinska kalkylatorer och kliniska kriterier";
    if (t) {
      const list = [t.id, ...read("senaste").filter((x) => x !== t.id)].slice(
        0,
        6,
      );
      save("senaste", list);
      H(list);
    }
  }, [t]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !["INPUT", "SELECT"].includes(document.activeElement?.tagName || "")
      ) {
        e.preventDefault();
        document.getElementById("search")?.focus();
      }
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);
  function star(t: Tool) {
    const active = fav.includes(t.id);
    return (
      <button
        className="star"
        aria-label={"Favorit " + t.name}
        aria-pressed={active}
        onClick={() => {
          const l = active ? fav.filter((x) => x !== t.id) : [t.id, ...fav];
          F(l);
          save("favoriter", l);
        }}
      >
        <Star size={20} fill={active ? "currentColor" : "none"} />
      </button>
    );
  }
  function cards(l: Tool[]) {
    return (
      <div className="cards">
        {l.map((t) => {
          const Icon = icons[t.area];
          return (
            <article key={t.id}>
              <a href={"#" + t.id}>
                <i data-area={t.area}>
                  <Icon />
                </i>
                <div>
                  <small>{t.area}</small>
                  <h3>{t.name}</h3>
                  <p>{t.description}</p>
                </div>
              </a>
              {star(t)}
            </article>
          );
        })}
      </div>
    );
  }
  const list = (ids: string[]) =>
    ids.map((x) => tools.find((t) => t.id === x)!).filter(Boolean);
  const filtered = tools
    .filter(
      (t) =>
        (!area || area === t.area) &&
        (!kind || kind === t.kind) &&
        (!route ||
          route === "alla" ||
          (route === "kriterier" && t.kind === diag) ||
          (route === "favoriter" && fav.includes(t.id)) ||
          route === "specialiteter") &&
        q
          .trim()
          .split(/\s+/)
          .every((word) => {
            const s = [
              t.name,
              t.area,
              t.search,
              t.description,
              t.kind,
              t.id,
            ].join(" ");
            return (
              norm(s).includes(norm(word)) ||
              s.split(" ").some((w) => near(norm(word), norm(w)))
            );
          }),
    )
    .sort((a, b) => a.name.localeCompare(b.name, "sv"));
  const home = !route && !q && !area && !kind;
  const specs = (
    <section>
      <h2>
        <Layers />
        Medicinska specialiteter
      </h2>
      <div className="spec">
        {areas.map((x) => {
          const Icon = icons[x];
          return (
            <button
              key={x}
              onClick={() => {
                A(x);
                scrollTo(0, 0);
              }}
            >
              <Icon />
              {x}
              <ChevronRight />
            </button>
          );
        })}
      </div>
    </section>
  );
  return (
    <div className={dark ? "dark" : ""}>
      <header>
        <div className="wrap flex items-center">
          <a className="logo" onClick={clear} href="#">
            <img width="38" src="./logo.svg" />
            Medicin<span>Guiden</span>
          </a>
          <nav className={menu ? "open" : ""}>
            {nav.map(([r, n]) => (
              <a
                key={r}
                href={"#" + r}
                onClick={clear}
                className={r === route ? "active" : ""}
              >
                {r === "favoriter" && <Star size={17} />}
                {n}
              </a>
            ))}
          </nav>
          <button aria-label="Växla färgläge" onClick={() => setDark(!dark)}>
            {dark ? <Sun /> : <Moon />}
          </button>
          <button
            className="hamb"
            aria-label="Meny"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {t ? (
        <Detail key={t.id} t={t} favorite={star(t)} />
      ) : (
        <>
          <div className="hero">
            <Wave />
            <div className="relative">
              <h1>
                {route ? (
                  nav.find(([id]) => route === id)?.[1] || "Sidan saknas"
                ) : (
                  <>
                    Medicin<span>Guiden</span>
                  </>
                )}
              </h1>
              {!route && (
                <p>
                  Medicinska kalkylatorer och kliniska kriterier – samlade på
                  ett ställe.
                </p>
              )}
              <div className="search">
                <Search />
                <input
                  autoComplete="off"
                  type="search"
                  id="search"
                  value={q}
                  aria-label="Sök verktyg"
                  placeholder="Sök efter kalkylator, diagnos, symtom eller kriterier…"
                  onChange={(e) => Q(e.target.value)}
                />
                <kbd>/</kbd>
              </div>
              {home ? (
                <div className="quick">
                  Snabbsök
                  {["CURB-65", "eGFR", "Blodgas", "BMI"].map((x) => (
                    <button key={x} onClick={() => Q(x)}>
                      {x}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="quick">
                  {route !== "specialiteter" || area ? (
                    <select
                      aria-label="Specialitet"
                      value={area}
                      onChange={(e) => A(e.target.value)}
                    >
                      <option value="">Alla specialiteter</option>
                      {areas.map((a) => (
                        <option key={a}>{a}</option>
                      ))}
                    </select>
                  ) : null}
                  {route !== "kriterier" && (
                    <select
                      aria-label="Användningsområde"
                      value={kind}
                      onChange={(e) => K(e.target.value)}
                    >
                      <option value="">Alla typer</option>
                      {[...new Set(tools.map((t) => t.kind))].map((k) => (
                        <option key={k}>{k}</option>
                      ))}
                    </select>
                  )}
                  <button onClick={clear}>Rensa</button>
                </div>
              )}
            </div>
          </div>
          <main className="wrap">
            {home ? (
              <>
                <section>
                  <h2>
                    <Flame />
                    Utvalda kalkylatorer
                    <a href="#alla">
                      Visa alla <ArrowRight />
                    </a>
                  </h2>
                  {cards(
                    list([
                      "cha2ds2-vasc",
                      "curb-65",
                      "egfr",
                      "qsofa",
                      "bmi",
                      "blodgas",
                    ]),
                  )}
                  <p className="caption">
                    Redaktionellt urval · Utvecklingsversion för övningsfall.
                    Ingen oberoende medicinsk granskning.
                  </p>
                </section>
                {specs}
                <section>
                  <h2>
                    <Star />
                    Mina favoriter
                  </h2>
                  {fav.length ? (
                    cards(list(fav))
                  ) : (
                    <p>
                      Tryck på stjärnan vid ett verktyg för att spara det här.
                    </p>
                  )}
                </section>
                <section>
                  <h2>
                    <Clock3 />
                    Senast använda
                    <button
                      onClick={() => {
                        save("senaste", []);
                        H([]);
                      }}
                    >
                      Rensa
                    </button>
                  </h2>
                  {history.length ? (
                    cards(list(history))
                  ) : (
                    <p>Här visas verktygen du öppnar på den här enheten.</p>
                  )}
                </section>
                {[
                  diag,
                  acute,
                  "Laboratorieberäkningar",
                  "Nyligen uppdaterade verktyg",
                ].map((title, i) => (
                  <section key={title}>
                    <h2>
                      <BookOpen />
                      {title}
                    </h2>
                    {cards(
                      [
                        tools.filter((x) => x.kind === diag),
                        tools.filter((x) => x.area === acute),
                        tools.filter(
                          (x) => x.area === blood || x.area === "Hepatologi",
                        ),
                        tools.slice(-3),
                      ][i],
                    )}
                  </section>
                ))}
                <a className="primary" href="#alla">
                  Alla kalkylatorer A–Ö <ArrowRight />
                </a>
              </>
            ) : route === "specialiteter" && !area && !q && !kind ? (
              specs
            ) : (
              <section>
                <h2>
                  <Search />
                  {q || area || kind
                    ? "Sökresultat"
                    : route === "alla"
                      ? "Alla kalkylatorer A–Ö"
                      : "Verktyg"}{" "}
                  ({filtered.length})
                </h2>
                {filtered.length ? (
                  cards(filtered)
                ) : (
                  <p>
                    {route === "favoriter" && !fav.length
                      ? "Stjärnmarkera verktyg för att spara dem här."
                      : "Inga träffar. Prova ett annat sökord eller rensa filtren."}
                  </p>
                )}
              </section>
            )}
          </main>
        </>
      )}
      <footer>
        MedicinGuiden · Endast för utbildning med fiktiva fall. Ej för
        patientbeslut. <br />
        Beräkningar görs lokalt. Endast verktygs-ID sparas i favoriter och
        historik.
      </footer>
    </div>
  );
}
function Detail({ t, favorite }: { t: Tool; favorite: React.ReactNode }) {
  const [values, V] = useState<string[]>([]),
    [alt, U] = useState<boolean[]>([]),
    [msg, M] = useState("");
  const v = t.fields.map((f, i) => parse(f, values[i], alt[i])),
    r = evaluate(t, v),
    missing = v.filter(isNaN).length;
  const unit = (i: number) => (alt[i] ? t.fields[i].alt![0] : t.fields[i].unit);
  function set(i: number, x: string) {
    const a = [...values];
    a[i] = x;
    V(a);
    M("");
  }
  async function copy(s: string) {
    try {
      await navigator.clipboard.writeText(s);
      M("Kopierat");
    } catch {
      M(s);
    }
  }
  const journal =
    "Övningsfall. " +
    t.name +
    " – " +
    r?.value +
    ". " +
    t.fields
      .map(
        (f, i) =>
          f.label +
          " (" +
          (f.choices?.[v[i]] ?? values[i] + " " + unit(i)) +
          ")" +
          (r?.points ? " " + r.points[i].toLocaleString("sv-SE") + " p" : ""),
      )
      .join(", ") +
    ".";
  return (
    <main className="wrap detail">
      <a className="back" href="#">
        ← Till startsidan
      </a>
      <small>
        {t.area} · {t.kind}
      </small>
      <h1>
        {t.name}
        {favorite}
      </h1>
      <p>{t.description}</p>
      <p className="notice">
        Övningsversion · Ej oberoende medicinskt granskad. Använd endast fiktiva
        fall.
      </p>
      <div className="columns">
        <section className="panel">
          <h2>
            <ClipboardList />
            Underlag
            <button
              onClick={() => {
                V([]);
                U([]);
                M("");
              }}
            >
              <RotateCcw />
              Återställ
            </button>
          </h2>
          {t.fields.map((f, i) => (
            <div className="field" key={i}>
              <label htmlFor={"f" + i}>{f.label}</label>
              {f.choices?.length === 2 ? (
                <div className="options" role="group" aria-label={f.label}>
                  {f.choices.map((x, j) => (
                    <button
                      key={j}
                      aria-pressed={v[i] === j}
                      onClick={() => set(i, String(j))}
                    >
                      {x}
                    </button>
                  ))}
                </div>
              ) : f.choices ? (
                <select
                  id={"f" + i}
                  value={values[i] ?? ""}
                  onChange={(e) => set(i, e.target.value)}
                >
                  <option value="">Välj svar</option>
                  {f.choices.map((x, j) => (
                    <option key={j} value={j}>
                      {x}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="entry">
                  <input
                    id={"f" + i}
                    autoComplete="off"
                    inputMode="decimal"
                    value={values[i] ?? ""}
                    onChange={(e) => set(i, e.target.value)}
                  />
                  {f.alt ? (
                    <select
                      aria-label={"Enhet " + f.label}
                      value={alt[i] ? 1 : 0}
                      onChange={(e) => {
                        const a = [...alt],
                          b = !!Number(e.target.value);
                        a[i] = b;
                        U(a);
                        set(
                          i,
                          isNaN(v[i])
                            ? ""
                            : String(
                                +(v[i] / (b ? f.alt![1] : 1)).toFixed(9),
                              ).replace(".", ","),
                        );
                      }}
                    >
                      <option value="0">{f.unit}</option>
                      <option value="1">{f.alt[0]}</option>
                    </select>
                  ) : (
                    f.unit
                  )}
                </div>
              )}
              {values[i] && isNaN(v[i]) && (
                <b role="alert">
                  Ange {f.integer ? "heltal" : "tal"} inom {f.min}–{f.max}{" "}
                  {f.unit}
                </b>
              )}
            </div>
          ))}
        </section>
        <div>
          <section className="panel">
            <h2>
              <Activity />
              Resultat
            </h2>
            <div role="status" className={"result l" + r?.level}>
              {r?.value ?? missing + " uppgifter saknas eller behöver rättas"}
            </div>
            {t.fields.map((f, i) => (
              <div className="summary" key={i}>
                {f.label}
                <strong>
                  {isNaN(v[i])
                    ? "Saknas"
                    : r?.points
                      ? r.points[i].toLocaleString("sv-SE") + " p"
                      : (f.choices?.[v[i]] ?? values[i] + " " + unit(i))}
                </strong>
              </div>
            ))}
            {t.kind === diag && (
              <p>
                {v.filter((x) => x === 1).length} ja ·{" "}
                {v.filter((x) => x === 0).length} nej · {missing} obesvarade.{" "}
                {t.id !== "kluster" && (
                  <>
                    Smärtdrag {v.slice(2, 6).filter((x) => x === 1).length} av
                    4.
                  </>
                )}
              </p>
            )}
            <div className="actions">
              {r && (
                <>
                  <button className="primary" onClick={() => copy(journal)}>
                    <Copy />
                    Kopiera till journal
                  </button>
                  <button onClick={() => copy(t.name + " – " + r.value)}>
                    Kopiera resultat
                  </button>
                  <button onClick={() => window.print()}>
                    <Printer />
                    Skriv ut / PDF
                  </button>
                </>
              )}
              <button
                onClick={() =>
                  copy(location.origin + location.pathname + "#" + t.id)
                }
              >
                <Link2 />
                Kopiera länk
              </button>
            </div>
            <p role="status">{msg}</p>
          </section>
          <section className="panel">
            <h2>Bakgrund och begränsningar</h2>
            <p>{t.note}</p>
            <h3>Metod</h3>
            <p>{t.method}</p>
            {t.kind === diag && (
              <p>
                Fritt formulerad utbildningsöversikt enligt ICHD-3 ©
                International Headache Society.{" "}
                <a className="back" href="https://ichd-3.org/copyright/">
                  Villkor
                </a>
              </p>
            )}
            {t.id === "egfr" && (
              <a
                className="back"
                href="https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/adults"
              >
                NIDDK · enhetsomvandling
              </a>
            )}
            {t.id.includes("65") && (
              <a
                className="back"
                href="https://www.nice.org.uk/guidance/ng250/chapter/Recommendations"
              >
                NICE NG250 · riskgrupper
              </a>
            )}
            <h3>Källkontroll · 13 december 2026</h3>
            <a
              className="back"
              href={refs[t.source]}
              target="_blank"
              rel="noreferrer"
            >
              {new URL(refs[t.source]).hostname} ↗
            </a>
          </section>
        </div>
      </div>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
