export const metadata = { title: 'Privacyverklaring' };
export default function Privacy() {
  return (
    <main className="wrap"><div className="article">
      <h1>Privacyverklaring</h1>
      <p className="body">Martijn Captures gaat zorgvuldig om met persoonsgegevens. Hieronder lees je wat er wordt bewaard en waarom.</p>
      <h2 style={{ fontSize: 24 }}>Wat bewaren we?</h2>
      <p className="body">{'• Account: naam, e-mailadres en een versleuteld wachtwoord, zodat je kunt inloggen en reageren.\n• Reacties: je naam en de tekst van je reactie. Gastreacties worden eerst gecontroleerd.\n• Berichten via het formulier: je naam, bericht en (optioneel) e-mailadres, zodat we kunnen antwoorden.\n• Bezoekersaantallen per artikel, zonder dat we je persoonlijk volgen.'}</p>
      <h2 style={{ fontSize: 24 }}>Cookies</h2>
      <p className="body">We gebruiken alleen functionele cookies om je ingelogd te houden. Er zijn geen advertentie- of trackingcookies. Video’s worden ingesloten via YouTube in de privacyvriendelijke modus.</p>
      <h2 style={{ fontSize: 24 }}>Je rechten</h2>
      <p className="body">Je kunt vragen om inzage in, correctie of verwijdering van je gegevens. Stuur daarvoor een bericht via het formulier op de pagina “Over”. Je gegevens worden niet verkocht of gedeeld, behalve met de diensten die de site draaien (hosting en database).</p>
    </div></main>
  );
}
