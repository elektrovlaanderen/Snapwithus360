// Vaste vastgoedpakketten. Eén bron voor de boekingspagina, de worker, de mails en het dashboard.
// minutes = tijd ter plaatse (blokkeert je agenda), daarna volgt nog de reistijd (SHOOT_BUFFER_MIN).
// Prijzen aanpassen? Doe het hier én in be/index.html / us/index.html (de pakketkaarten op de site).

// category: "vastgoed", "personal" of "sport". label (optioneel) vervangt "tier – name". fields: extra vragen op de boekingspagina.
// priceText (optioneel) vervangt de prijsweergave, priceFrom toont "vanaf".
export const PACKAGES = [
  {
    id: "essentials", minutes: 60,
    be: { tier: "Starter", name: "Essentials", price: 150, currency: "EUR", priceNote: "excl. btw · per pand", ideal: "Ideaal voor studio's & kleine appartementen",
      features: ["Tot 15 professionele foto's", "Interieur & exterieur", "Professionele nabewerking", "Zelfde dag levering", "Klaar voor portals & brochures"] },
    us: { tier: "Starter", name: "Essentials", price: 150, currency: "USD", priceNote: "excl. tax · per property", ideal: "Best for properties up to 1,000 sq ft",
      features: ["15 professional photos", "5 drone photos", "Interior & exterior", "Professional post-processing", "Same day delivery"] },
  },
  {
    id: "comfort", minutes: 90,
    be: { tier: "Basic", name: "Comfort", price: 299, currency: "EUR", priceNote: "excl. btw · per pand", ideal: "Ideaal voor appartementen & kleinere woningen",
      features: ["Tot 30 professionele foto's", "Interieur & exterieur", "Professionele nabewerking", "Zelfde dag levering", "Klaar voor portals & brochures"] },
    us: { tier: "Basic", name: "Comfort", price: 250, currency: "USD", priceNote: "excl. tax · per property", ideal: "Best for properties up to 3,000 sq ft",
      features: ["25 professional photos", "Short reel (10–15 sec) for Instagram", "Interior & exterior", "Professional post-processing", "Delivered within 24 hours"] },
  },
  {
    id: "visibility", minutes: 150, popular: true,
    be: { tier: "Pro", name: "Visibility", price: 499, currency: "EUR", priceNote: "excl. btw · per pand", ideal: "Ideaal voor villa's, grote woningen & projecten",
      features: ["Tot 50 professionele foto's", "Interieur, exterieur & drone", "Matterport 3D Virtual Tour", "Professioneel vloerplan", "Levering binnen 48u"] },
    us: { tier: "Pro", name: "Visibility", price: 499, currency: "USD", priceNote: "excl. tax · per property", ideal: "Best for properties 2,000 – 4,000 sq ft",
      features: ["Up to 50 professional photos", "Interior, exterior & drone", "Matterport 3D Virtual Tour", "Professional floor plan", "Delivery within 48h"] },
  },
  {
    id: "allin", minutes: 180,
    be: { tier: "Full", name: "All-In", price: 799, currency: "EUR", priceNote: "excl. btw · per pand", ideal: "Ideaal voor nieuwbouw, luxe & commercieel vastgoed",
      features: ["Alles van Pro", "FPV vastgoedfilm (60–90 sec)", "Versie voor social media + portals", "Prioritaire levering binnen 48u", "1× gratis revisie"] },
    us: { tier: "Full", name: "All-In", price: 799, currency: "USD", priceNote: "excl. tax · per property", ideal: "Best for 4,000+ sq ft, luxury & commercial",
      features: ["Everything in Pro", "FPV real estate film (60–90 sec)", "Version for social media + portals", "Priority delivery within 48h", "1× free revision"] },
  },
  {
    // id blijft "sport-individueel" zodat bestaande links en boekingen blijven werken
    id: "sport-individueel", category: "personal", minutes: 30, fields: ["purpose"],
    be: { tier: "Persoonlijk", name: "Persoonlijke shoot", label: "Persoonlijke shoot", price: 250, priceFrom: true, currency: "EUR", priceNote: "30 min · op locatie of in studio", ideal: "Voor atleten, zelfstandigen, merken of gewoon jezelf",
      features: ["Persoonlijke shoot van 30 min", "Voor atleten, zelfstandigen, merken of jezelf", "Op locatie of in studio"] },
    us: { tier: "Personal", name: "Personalized shoot", label: "Personalized shoot", price: 250, priceFrom: true, currency: "USD", priceNote: "30 min · on location or in studio", ideal: "For athletes, entrepreneurs, brands or just yourself",
      features: ["Personal 30-minute shoot", "For athletes, entrepreneurs, brands or yourself", "On location or in studio"] },
  },
  {
    id: "sport-team", category: "sport", minutes: 120, fields: ["club", "sport", "participants"],
    be: { tier: "Ploeg", name: "Teamshoot", price: 19.99, currency: "EUR", priceText: "€19,99 / foto", priceNote: "incl. btw · pakket 8 foto's €44,99 · 1 ploeg, 2 u", ideal: "Eén ploeg of team — de groepsfoto is gratis",
      features: ["Wij komen naar de club", "Minimaal 3 poses per deelnemer", "Individuele download via persoonlijke link", "Geen abonnement, geen verplichtingen"] },
    us: { tier: "Team", name: "Team shoot", price: 400, currency: "USD", priceText: "$400 / team of 10", priceNote: "or parents order at $50 · 1 team, 2 hours", ideal: "One team — the group photo is free", extraFields: ["payer"],
      features: ["We come to your club", "At least 3 poses per participant", "Individual download via personal link", "No subscription, no obligations"] },
  },
  {
    id: "sport-club", category: "sport", minutes: 540, fields: ["club", "sport", "participants"],
    be: { tier: "Club", name: "Clubdag", price: 19.99, currency: "EUR", priceText: "€19,99 / foto", priceNote: "incl. btw · pakket 8 foto's €44,99 · hele dag", ideal: "De hele club op één dag — groepsfoto's gratis",
      features: ["Een volledige dag op jullie club", "Alle ploegen na elkaar", "Minimaal 3 poses per deelnemer", "Individuele download via persoonlijke link"] },
    us: { tier: "Club", name: "Club day", price: 18.8, currency: "USD", priceText: "$18.80 / player", priceNote: "from 20 players · or parents order at $50 · full day", ideal: "Your whole club in one day — group photos free", extraFields: ["payer"],
      features: ["A full day at your club", "All teams back to back", "At least 3 poses per participant", "Individual download via personal link"] },
  },
];

export function packageFor(id, region) {
  const p = PACKAGES.find((x) => x.id === id);
  if (!p) return null;
  const r = region === "us" ? p.us : p.be;
  const fields = [...(p.fields || []), ...(r.extraFields || [])];
  return { id: p.id, category: p.category || "vastgoed", minutes: p.minutes, popular: !!p.popular, fields, ...r, label: r.label || `${r.tier} – ${r.name}` };
}

export function packageList(region) {
  return PACKAGES.map((p) => packageFor(p.id, region));
}

export function formatPrice(pkg) {
  if (pkg.priceText) return pkg.priceText;
  const p = pkg.currency === "USD" ? `$${pkg.price}` : `€${pkg.price}`;
  return pkg.priceFrom ? `${pkg.currency === "USD" ? "From" : "Vanaf"} ${p}` : p;
}
