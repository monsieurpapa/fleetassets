// Matrice des droits par rôle. Le serveur l'applique à chaque écriture ;
// le client la reçoit pour masquer les boutons inutiles.
// 1 = autorisé ; un tableau = modification limitée à ces champs.

const ENTITIES = ['vehicles', 'drivers', 'movements', 'trips', 'fuel', 'maint', 'incidents', 'assets', 'grants', 'sites', 'staff', 'donors', 'expenses', 'actions', 'settings'];
const FILE_ENTITIES = ['fuel', 'incidents', 'expenses', 'vehicles', 'drivers'];

const ROLES = {
  admin: 'Administrateur',
  logistique: 'Logistique',
  finance: 'Finance',
  chauffeur: 'Chauffeur',
  demandeur: 'Demandeur',
  lecture: 'Lecture seule'
};

const ROLE_HELP = {
  admin: 'Tous les droits, gestion des utilisateurs et des données.',
  logistique: 'Gère la flotte, les actifs, les validations et les paramètres.',
  finance: 'Consulte tout, gère les grants et corrige les pleins.',
  chauffeur: 'Départ et arrivée des missions, trajets, pleins et incidents.',
  demandeur: 'Demande des mouvements et déclare des incidents.',
  lecture: 'Consulte tout, sans rien modifier (auditeur, direction).'
};

const ALL = { c: 1, u: 1, d: 1 };
const everything = (except = []) => Object.fromEntries(ENTITIES.filter(e => !except.includes(e)).map(e => [e, ALL]));

const MATRIX = {
  admin: everything(),
  logistique: everything(['settings']),
  finance: { grants: ALL, donors: ALL, fuel: { u: 1 }, expenses: { c: 1, u: 1 } },
  chauffeur: {
    trips: { c: 1, u: 1 },
    fuel: { c: 1 },
    incidents: { c: 1 },
    expenses: { c: 1 },
    movements: { u: ['statut', 'kmDepart', 'kmArrivee', 'checkout', 'checkin'] },
    vehicles: { u: ['km', 'statut'] },
    assets: { u: ['statut', 'hist'] }
  },
  demandeur: {
    movements: { c: 1 },
    incidents: { c: 1 },
    expenses: { c: 1 },
    assets: { u: ['statut', 'hist'] }
  },
  lecture: {}
};

const VALIDATORS = ['admin', 'logistique'];
const EXPENSE_VALIDATORS = ['admin', 'logistique', 'finance'];
// Incidents de sécurité masqués aux chauffeurs et demandeurs, sauf ceux qu’ils ont déclarés.
const RESTRICTED_INCIDENTS = ['Vol', 'Pillage'];
const canSeeIncident = (u, d) => !['chauffeur', 'demandeur'].includes(u.role) || !RESTRICTED_INCIDENTS.includes(d.type) || d.creePar === u.id;

const permsFor = role => MATRIX[role] || {};
const can = (role, e, op) => {
  const p = permsFor(role)[e];
  return !!(p && p[op]);
};
const fieldsAllowed = (role, e) => {
  const p = permsFor(role)[e];
  return p && Array.isArray(p.u) ? p.u : null;
};

// Renvoie un message d'erreur, ou null si l'écriture est permise.
function check(role, e, before, after) {
  if (after === 'delete') return can(role, e, 'd') ? null : 'Suppression non autorisée pour votre rôle.';
  if (!before) return can(role, e, 'c') ? null : 'Création non autorisée pour votre rôle.';
  if (!can(role, e, 'u')) return 'Modification non autorisée pour votre rôle.';
  if (e === 'expenses' && after.statut !== before.statut) {
    if (!EXPENSE_VALIDATORS.includes(role)) return 'Seules la logistique et la finance valident les dépenses.';
  }
  if (e === 'movements' && !VALIDATORS.includes(role) && after.statut !== before.statut) {
    const ok = (before.statut === 'Approuvé' && after.statut === 'En route') ||
      (before.statut === 'En route' && after.statut === 'Terminé');
    if (!ok) return 'Seule la logistique peut approuver ou rejeter une demande.';
  }
  return null;
}

module.exports = { ENTITIES, FILE_ENTITIES, EXPENSE_VALIDATORS, canSeeIncident, ROLES, ROLE_HELP, VALIDATORS, permsFor, can, fieldsAllowed, check };
