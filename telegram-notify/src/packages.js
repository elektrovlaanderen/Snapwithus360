// Vaste vastgoedpakketten. Eén bron voor de boekingspagina, de worker, de mails en het dashboard.
// minutes = tijd ter plaatse (blokkeert je agenda), daarna volgt nog de reistijd (SHOOT_BUFFER_MIN).
// Prijzen aanpassen? Doe het hier én in be/index.html / us/index.html (de pakketkaarten op de site).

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
];

export function packageFor(id, region) {
  const p = PACKAGES.find((x) => x.id === id);
  if (!p) return null;
  const r = region === "us" ? p.us : p.be;
  return { id: p.id, minutes: p.minutes, popular: !!p.popular, ...r, label: `${r.tier} – ${r.name}` };
}

export function packageList(region) {
  return PACKAGES.map((p) => packageFor(p.id, region));
}

export function formatPrice(pkg) {
  return pkg.currency === "USD" ? `$${pkg.price}` : `€${pkg.price}`;
}
