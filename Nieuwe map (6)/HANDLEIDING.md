# Martijn Captures online zetten met GitHub en Cloudflare (gratis)

Je hebt drie gratis accounts nodig: **GitHub**, **Supabase** en **Cloudflare**. Doe de stappen in volgorde. Zet je e-mailadres alleen op de plekken die hieronder staan.

## Stap 1. Bestanden op GitHub zetten
1. Pak `martijn-captures.zip` uit op je computer. Je krijgt een map met o.a. `app`, `components` en `package.json`.
2. Ga naar **github.com**, maak een account of log in.
3. Klik rechtsboven op **+** > **New repository**. Naam: `martijn-captures`. Kies **Private**. Klik **Create repository**.
4. Klik op **uploading an existing file**.
5. Open de uitgepakte map, druk **Ctrl+A** en sleep alles wat erin staat naar het GitHub-venster. (Niet de zip en niet de map zelf.)
6. Wacht tot alles geladen is en klik onderaan op **Commit changes**.
   Controle: op de hoofdpagina van je repository zie je direct `package.json`, `app` en `components`.

## Stap 2. Supabase (database, inloggen, foto’s)
1. Ga naar **supabase.com**, maak een account en klik **New project**. Kies een naam en een sterk databasewachtwoord (bewaar het) en regio **West EU**.
2. Wacht tot het project klaar is. Ga links naar **SQL Editor** > **New query**.
3. Open in GitHub (of in je uitgepakte map) het bestand `supabase/schema.sql`, kopieer alles en plak het in de editor.
4. **Vervang onderaan `JOUW_EMAILADRES` door je eigen e-mailadres** (laat de aanhalingstekens staan). Klik **Run**. Je ziet “Success”.
5. Ga naar **Authentication** > **Providers** > **Email** en controleer dat **Confirm email** aan staat.
6. Ga naar **Project Settings** > **API**. Je hebt de **Project URL** en de **anon public key** nodig. Laat dit tabblad open.

## Stap 3. Cloudflare
1. Ga naar **dash.cloudflare.com** en log in.
2. Klik links op **Workers & Pages** > **Create application**.
3. Kies **Import a repository** (dus **niet** “Upload your static files”). Koppel je GitHub en kies `martijn-captures`.
4. Vul in:
   - **Project/Worker name:** `martijn-captures` (precies zo)
   - **Build command:** `npx opennextjs-cloudflare build`
   - **Deploy command:** `npx wrangler deploy`
5. Open **Variables** (build variables en runtime variables) en voeg deze vier toe:
   - `NEXT_PUBLIC_SUPABASE_URL` = de Project URL uit stap 2
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = de anon public key uit stap 2
   - `ADMIN_EMAIL` = jouw e-mailadres (hetzelfde als in stap 2)
   - `NEXT_PUBLIC_SITE_URL` = het adres van je site. Dat zie je pas na de eerste keer klaar zijn; vul eerst iets in zoals `https://martijn-captures.jouwnaam.workers.dev` en pas het later aan.
6. Klik **Save and Deploy**. Na een paar minuten staat je site online. Het adres staat bovenaan het project.
   Let op: zet de variabelen zowel bij **Build** als bij **Runtime** (de `NEXT_PUBLIC_…` variabelen zijn bij het bouwen nodig). Na wijzigen: ga naar **Deployments** en start opnieuw.

## Stap 4. Supabase vertellen waar de site staat
1. In Supabase: **Authentication** > **URL Configuration**.
2. Zet **Site URL** op het adres van je site (bijvoorbeeld `https://martijn-captures.jouwnaam.workers.dev`).
3. Voeg onder **Redirect URLs** toe: dat adres met `/**` erachter, en klik **Save**.

## Stap 5. Jouw beheerdersaccount
1. Open je site, klik **Inloggen** > **Nog geen account? Maak er een**.
2. Gebruik **precies het e-mailadres uit stap 2** en kies zelf een wachtwoord (min. 8 tekens).
3. Klik op de bevestigingslink in de e-mail.
4. Log in. Rechtsboven zie je nu **Dashboard**. Alleen jij hebt die knop.

## Stap 6. Beginnen
In het Dashboard plaats en wijzig je artikelen, 112-meldingen, evenementen, foto’s en video’s (YouTube-link plakken), keur je reacties goed, lees je berichten, bekijk je statistieken en schrijf je bij **Over mij** je eigen tekst.

## Checklist vóór je de site deelt
- [ ] Je kunt inloggen en ziet de knop **Dashboard**.
- [ ] Plaats een testartikel met foto en bekijk het op de homepage en op je telefoon.
- [ ] Reageer als gast en keur de reactie goed in het Dashboard.
- [ ] Verstuur een bericht via **Over** en zie het in het Dashboard bij **Berichten**.
- [ ] Schrijf je eigen tekst bij **Over mij**.
- [ ] Verwijder je testberichten.

## Veelgestelde vragen
- **Bouwen mislukt?** Controleer dat de build command en deploy command exact kloppen en dat de naam `martijn-captures` is.
- **Pagina’s geven een foutmelding?** Meestal ontbreekt een variabele of staat die alleen bij “Build” of alleen bij “Runtime”. Zet hem bij allebei en start opnieuw.
- **Foto uploaden werkt niet?** Controleer of je de hele `schema.sql` hebt gedraaid en of je als beheerder bent ingelogd.
- **Geen Dashboard-knop?** `ADMIN_EMAIL` moet exact hetzelfde zijn als waarmee je bent ingelogd.
- **Eigen domein (.nl)?** Optioneel (± €10 per jaar). Je kunt het later koppelen bij Cloudflare onder je Worker > **Settings** > **Domains & Routes**.
- **Je e-mailadres staat nergens op de website of in de code.** Alleen in Supabase en Cloudflare.
