// Contrôles de réservation et de permis, partagés par le serveur (et reproduits côté client).
// Un véhicule ou un chauffeur est occupé par toute demande « Approuvé » ou « En route » ;
// une mission en retard l'occupe jusqu'à son retour effectif.

// Catégorie de permis exigée par type de véhicule (usage en RDC : A moto, B voiture et pick-up, C camion, D minibus).
const CATEGORY = { 'Moto': 'A', '4x4 station wagon': 'B', 'Pick-up': 'B', 'Minibus': 'D', 'Camion': 'C' };
const BUSY = ['Approuvé', 'En route'];

const toMs = s => {
  if (!s) return NaN;
  const [d, t = '00:00'] = String(s).split('T');
  const [y, m, j] = d.split('-').map(Number);
  const [h, mi] = t.slice(0, 5).split(':').map(Number);
  return new Date(y, m - 1, j, h || 0, mi || 0).getTime();
};
const endMs = (m, now) => (m.statut === 'En route' ? Math.max(toMs(m.retour), now) : toMs(m.retour));
const overlaps = (a, b, now) => toMs(a.depart) < endMs(b, now) && toMs(b.depart) < endMs(a, now);
const cats = d => String((d && d.categories) || '').toUpperCase().split(/[^A-Z]+/).filter(Boolean);

// Renvoie { hard: [...], soft: [...] } : hard bloque toujours, soft peut être forcé avec un motif.
function bookingIssues(m, others, vehicle, driver, now = Date.now()) {
  const hard = [], soft = [];
  if (vehicle && ['Hors service', 'En maintenance'].includes(vehicle.statut)) soft.push(`${vehicle.immat} est ${vehicle.statut.toLowerCase()}.`);
  for (const o of others) {
    if (o.id === m.id || !BUSY.includes(o.statut) || !overlaps(m, o, now)) continue;
    if (m.vehicule && o.vehicule === m.vehicule) soft.push(`${vehicle ? vehicle.immat : 'Ce véhicule'} est déjà réservé sur ${o.ref} (${o.destination}).`);
    if (m.chauffeur && o.chauffeur === m.chauffeur) soft.push(`${driver ? driver.nom : 'Ce chauffeur'} est déjà affecté à ${o.ref} (${o.destination}).`);
  }
  if (driver) {
    if (driver.statut === 'Inactif') hard.push(`${driver.nom} est inactif.`);
    if (driver.permisExp && toMs(driver.permisExp + 'T23:59') < toMs(m.retour)) hard.push(`Le permis de ${driver.nom} expire avant le retour prévu.`);
    const need = vehicle && CATEGORY[vehicle.type], has = cats(driver);
    if (need && has.length && !has.includes(need)) hard.push(`${driver.nom} n’a pas le permis de catégorie ${need} exigé pour ce véhicule (${vehicle.type.toLowerCase()}).`);
  }
  return { hard, soft };
}

module.exports = { bookingIssues, CATEGORY, BUSY };
