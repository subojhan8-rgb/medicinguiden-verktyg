# MedicinGuiden – Medicinska kalkylatorer och kliniska kriterier

Svensk utbildningsversion för fiktiva övningsfall. Ingen oberoende medicinsk granskning har genomförts. Använd inte resultat för patientbeslut, dosering eller patientjournaler. Ingen klinisk överensstämmelse eller CE-märkning har fastställts.

[Checklista över samtliga beställningsposter](STATUS.md) · [Källregister](src/ref.ts) · [Testkörningar](https://github.com/subojhan8-rgb/medicinguiden-verktyg/actions)

## Vad finns i den här versionen?

31 verktyg med egna länkar. Sök på namn, vanliga förkortningar eller utvalda svenska och engelska sökord. Kortkommandot / går till sökfältet. Urvalet på startsidan är redaktionellt. Vi mäter inte vilka verktyg besökare använder mest.

- **Kardiologi** — CHA₂DS₂-VASc och QTc enligt Bazett, Fridericia, Framingham och Hodges.
- **Lungmedicin** — CURB-65 och CRB-65.
- **Akutmedicin** — qSOFA, Glasgow Coma Scale och Shock Index.
- **Njurmedicin** — CKD-EPI 2021 för vuxna, GFR- och albuminurikategorier samt separat ACR-klassifikation.
- **Endokrinologi** — BMI från 20 år och omräkning av HbA1c från IFCC till NGSP.
- **Hepatologi** — FIB-4 och APRI.
- **Infektionsmedicin** — FeverPAIN.
- **Pediatrik** — Holliday–Segar för teoretisk dygnsvolym.
- **Blodgas** — anjongap med och utan albuminkorrigering, Delta Gap, Winters formel, metabol acidos, metabol alkalos, respiratorisk acidos, respiratorisk alkalos samt stegvis blodgasanalys. Den sistnämnda identifierar vissa kombinationer, men kan missa blandade tillstånd. Den kontrollerar inte om pH och övriga provsvar är matematiskt förenliga.
- **Diagnostiska kriterier inom neurologi** — migrän utan aura, sporadisk episodisk spänningshuvudvärk och typiska attacker av klusterhuvudvärk enligt ICHD-3. Självständigt formulerade frågor. Bedöm undantag i originalet.

## Använd sidan

- Öppna ett kort och fyll i alla uppgifter. När alla fält är giltiga visas resultatet. Svarens giltighetsintervall är tekniska inmatningskontroller, inte medicinska referensintervall. Byt enhet med menyn där det finns en sådan.
- Stjärnan sparar en favorit i aktuell webbläsare. Rensa historiken under Senast använda. Mörkt läge väljs med månen.
- Kopiera länk delar endast verktygets adress. Kopiera till journal skapar ett märkt övningsunderlag. Urklipp och utskrifter hanteras av din enhet. Välj Skriv ut / PDF och därefter Spara som PDF om enheten stöder det.
- På iPhone eller iPad, välj Dela i Safari och sedan Lägg till på hemskärmen. I Chrome på Android, välj menyn och Installera app eller Lägg till på startskärmen. Öppna sidan online först så att webbläsaren kan lagra programfilerna. Externa referenser kräver nät. Kontrollera uppdateringar online.
- Använd bara påhittade värden. Appen skickar inga formulärsvar till servern. GitHub Pages hanterar vanliga webbfrågor inklusive IP-adress. Verktygs-ID för historik och favoriter kan avslöja intressen på en delad enhet. Inga analysverktyg, externa fonter vid körning eller annonsnätverk används.

## Ändra text utan terminal

1. Öppna fliken **Code** här på GitHub. Projektets filer visas i en lista.
2. Välj **src** och därefter **main.tsx** för sidtexter eller **tools.ts** för verktygstexter. Klicka på pennan uppe till höger. Ändra bara texten innanför citationstecken. Använd sökfunktionen i webbläsaren för att hitta rätt stycke.
3. Klicka på **Commit changes**. Skriv kort vad du ändrat. Välj helst en ny gren och skapa en **Pull request**, ett ändringsförslag. Granska skillnaden och slå ihop med **Merge pull request** när ändringen är kontrollerad. Ändringar som sparas direkt i huvudgrenen main startar publicering omedelbart.
4. Öppna **Actions → Testa och publicera**. Grönt betyder att test, bygge och publicering gick igenom. Rött betyder att du ska öppna körningen och läsa det röda steget. En tidigare lyckad version ligger normalt kvar. Kontrollera sidan i ett privat webbläsarfönster. Ångra ett sammanslaget ändringsförslag med **Revert** och granska det nya förslaget.

## Lägg till en kalkylator

Du kan be Codex lägga till verktyget i det här projektet utan att själv redigera koden. Ange namn, version, avsedd population och länk till en originalkälla. Be om ett ändringsförslag, dokumenterade rättigheter och tester innan publicering. Medicinsk granskning behöver ordnas separat.

För utvecklaren finns följande arbetsgång.

1. Registrera källan i src/ref.ts. Lägg till ett anrop till add i src/tools.ts med unikt stabilt ID, namn, ämne, typ, beskrivning, sökord, källa, metod, begränsningar, fält och funktion. Återanvänd aldrig ett ID för en annan metod. Uppdatera källdatum per verktyg när källorna får olika kontrolldatum.
2. Lägg till ett oberoende räknat fall i tests/model.ts och testa alla gränser och saknade värden. Uppdatera checklistan. Dokumentera tecken, enheter och modellversion. Låt ansvarig granska resultat, population, rättigheter och risker innan införande.
3. Med Node 24, kör `npm ci`, `npm test` och `npm run build`. För utvecklingsserver används `npm run dev`. För webbläsartest, kör `python3 -m http.server 3000 --directory dist` och sedan `node check.mjs` i ett annat terminalfönster. Miljövariabeln CHROME kan ange sökväg till Chrome eller Chromium. GitHub Actions utför dessa kontroller automatiskt. Inga API-nycklar behövs.
4. Projektet använder React, TypeScript, Vite, Tailwind CSS, Lucide, Inter och vite-plugin-pwa. Hashlänkar fungerar på GitHub Pages utan serverregler. Ändra inte gamla länkar när namn uppdateras.

## Egen domän

Köp eller använd en domän du kontrollerar. Verifiera den först enligt [GitHubs guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages). Gå till projektets **Settings → Pages → Custom domain**, ange exempelvis ditt eget www-namn och välj **Save**. Hos domänleverantören ska www ha en CNAME-post till subojhan8-rgb.github.io utan projektnamn eller snedstreck. För domän utan www, följ [GitHubs aktuella DNS-instruktioner](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). Aktivera **Enforce HTTPS** när certifikatet är klart. Kontrollera direktlänkar och installation på nytt. En egen domän kan kosta pengar.

## Verifiering, rättigheter och medicinteknik

Källjämförelse 2026-12-13. De automatiska testerna avser implementationen. De är inte klinisk validering. Testerna täcker exempel per verktyg, ogiltiga värden, poängkombinationer, utvalda gränser, felstavning, favoriter, länkar, enhetsbyte, offline och mobilbredder. Fullständig WCAG 2.2 AA-revision, fysisk iOS-testning, alla kliniska undantag och oberoende validering återstår.

Referenserna länkar till respektive källa. Inga externa formulär, tabeller eller bilder har kopierats. [ICHD-3](https://ichd-3.org/copyright/) tillåter utbildningsbruk men kräver tillstånd vid kommersiell användning. [NICE](https://www.nice.org.uk/reusing-our-content) anger särskilda villkor för internationell återanvändning. Sju lokala utkast ingår inte i denna distribution. För skyddade instrument, se exempelvis [MoCA](https://mocacognition.com/permission/) och [MMSE-2](https://www.parinc.com/products/MMSE-2). En fullständig rättighetsutredning för katalogen återstår. Inga rättigheter till externa instrument överlåts.

För det föreslagna kliniska ändamålet kan funktionerna vara medicinteknisk programvara. Avsedd användning och faktisk funktion måste dokumenteras per modul. En friskrivning räcker inte. Enligt [EU-förordning 2017/745](https://eur-lex.europa.eu/eli/reg/2017/745/oj/eng), bilaga VIII regel 11, hör beslutsinformation för diagnostik eller terapi normalt till klass IIa. Möjliga allvarliga följder eller kirurgiska ingrepp kan medföra IIb och död eller irreversibel försämring III. Även övervakning har särskilda regler. Utred gränsen mot IVDR för laboratoriefunktioner med hjälp av [MDCG 2019-11 rev.1](https://health.ec.europa.eu/medical-devices-sector/new-regulations/guidance-mdcg-endorsed-documents-and-other-guidance_en).

Före kliniskt införande i Sverige behöver ansvarig tillverkare fastställas och tillämpliga krav bedömas med medicinteknisk expertis. Beakta svensk kompletteringslag (2021:600), Läkemedelsverkets tillsyn, dataskydd och vårdgivarens lokala ansvar. Om MDR gäller krävs bland annat dokumenterad riskhantering, kvalitetssystem, teknisk dokumentation, klinisk utvärdering, användbarhet, cybersäkerhet, uppföljning och tillämplig bedömning av överensstämmelse före CE-märkning. För klass IIa och högre medverkar normalt ett anmält organ. Denna preliminära kartläggning är inget myndighetsbeslut.
