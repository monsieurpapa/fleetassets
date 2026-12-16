# Parc & Actifs RDC

Application web de gestion de flotte et d'actifs pour une organisation humanitaire en RDC : véhicules, demandes de mouvement (validation, départ, retour), carnet de bord, carburant, maintenance, incidents, registre d'actifs avec QR, inventaire physique, journal d'audit. Comptes utilisateurs par rôle.

## Architecture

```
Navigateur (SPA, public/index.html)
   │  HTTPS, cookie de session httpOnly
   ▼
Node.js 20 + Express (server/)
   ├─ /api/login, /api/logout, /api/password    authentification (bcrypt + JWT en cookie)
   ├─ /api/bootstrap                            toutes les données + droits du rôle
   ├─ /api/sync                                 point d'écriture unique, transactionnel
   ├─ /api/users, /api/admin/reset-demo         administration
   └─ fichiers statiques de l'application
   │
   ▼
PostgreSQL
   ├─ users     comptes, rôle, mot de passe haché
   ├─ records   une ligne par enregistrement métier (entity, id, data JSONB)
   └─ audit     journal en ajout seul (qui, quoi, quand)
```

- **Écriture** : le client envoie les enregistrements modifiés à `/api/sync`. Le serveur vérifie les droits du rôle pour chacun et écrit tout dans une seule transaction (tout passe ou rien). En cas de refus, le client affiche le motif et recharge l'état du serveur.
- **Numérotation** : les références `MVT-0000` et étiquettes `AST-0000` sont garanties uniques par le serveur (index unique).
- **Partage** : chaque poste se resynchronise toutes les 30 secondes.
- **Stockage JSONB** : souple pour la phase de validation avec Tearfund. Quand le modèle sera stabilisé, chaque entité pourra passer dans sa propre table typée sans changer l'API.

## Rapports pour les bailleurs

- **Coût par km et grant** : pour un mois donné, coûts de chaque véhicule (carburant + entretiens commencés) ÷ km parcourus = coût par km ; chaque grant reçoit les km de ses trajets × ce coût. Un véhicule sans trajet dans le mois est imputé à son grant de financement. Méthode à valider avec la finance.
- **Clôture de grant** : actifs et véhicules financés par un grant, avec les champs demandés par les bailleurs, un rappel indicatif de la règle de cession du bailleur et un certificat de cession imprimable par actif.
- **Exports** : Excel sur chaque registre et chaque rapport (SheetJS chargé à la demande, CSV si indisponible) ; impression ou PDF via la mise en page d'impression du navigateur. Chaque export est inscrit au journal d'audit.

## Règles des bailleurs et photos

- **Règles par bailleur** (Paramètres, onglet Règles des bailleurs) : seuil d'immobilisation et devise, articles attractifs, fréquence d'inventaire, accord écrit avant cession, délai du plan de cession, durée de conservation, photo du reçu obligatoire. La règle « Par défaut » couvre les bailleurs sans règle propre. Elles déterminent la classe de chaque actif, les actifs à revérifier, l'alerte de plan de cession, l'exigence de référence d'accord à la cession et la photo obligatoire des pleins. Valeurs initiales tirées des textes publics des bailleurs, à confirmer dans les accords.
- **Photos** des reçus de carburant et des incidents : réduites dans le navigateur (1 600 px, JPEG), stockées dans PostgreSQL (table `files`, 5 Mo maximum), servies uniquement aux utilisateurs connectés.

## Planning, dépenses, suivi des incidents, locations et documents

- **Planning** : semaine par véhicule et par chauffeur, demandes à planifier, conflits entourés. À l'approbation, le serveur refuse une double réservation du véhicule ou du chauffeur (sauf motif écrit, inscrit au journal), un permis expirant avant le retour, un chauffeur inactif ou une catégorie de permis inadaptée (A moto, B voiture et pick-up, C camion, D minibus). Règles dans `server/booking.js`.
- **Dépenses** : péages, parking, lavage, pièces, amendes… en USD ou en francs congolais (taux du jour figé à la saisie). Validation par la logistique ou la finance, jamais par la personne qui a saisi. Les dépenses validées vont au grant saisi ; celles marquées non imputables (amendes) ne sont imputées à aucun bailleur.
- **Incidents** : mesures immédiates, actions correctives avec responsable et échéance, alertes de retard, indicateurs (incidents ouverts, critiques, actions en retard, accidents par 100 000 km). Les vols et pillages ne sont visibles des chauffeurs et demandeurs que s'ils les ont déclarés.
- **Véhicules loués** : loueur, tarif journalier et période ; le coût de location du mois entre dans le coût par km. Prix et date d'achat, carburant et chauffeur habituel sur chaque véhicule.
- **Documents** : cartes grises, assurances, permis, contrats… en PDF ou photo, rattachés aux véhicules et aux chauffeurs.

## Filtres et exports PDF

- **Filtres** sur les registres : recherche, statut, grant et période (du… au…). Les exports Excel et PDF reprennent exactement les lignes filtrées.
- **PDF** (jsPDF, chargé à la demande) : registres filtrés, fiche de chaque enregistrement, coût par km et grant, clôture de grant, feuille d'inventaire avec colonne de constat, certificat de cession. En-tête aux couleurs de l'organisation (logo, nom, couleur, mention de pied de page) et marque Parc & Actifs, numéros de page, blocs de signature. Chaque export est inscrit au journal d'audit.
- **Identité des documents** (Paramètres, administrateurs) : nom, sous-titre, couleur, mention de pied de page et logo fourni par l'organisation, avec un aperçu PDF.

## Rôles

| Rôle | Droits |
|---|---|
| Administrateur | Tout, gestion des utilisateurs et des données |
| Logistique | Flotte, actifs, validations des mouvements, paramètres |
| Finance | Lecture de tout, gestion des grants, correction des pleins |
| Chauffeur | Départ et arrivée des missions, trajets, pleins, incidents |
| Demandeur | Demandes de mouvement, déclarations d'incident |
| Lecture seule | Consultation (auditeur, direction) |

La matrice est dans `server/perms.js`. Le serveur l'applique à chaque écriture ; l'interface masque les boutons non autorisés.

## Variables d'environnement

| Variable | Rôle |
|---|---|
| `DATABASE_URL` | Connexion PostgreSQL (fournie par Railway) |
| `JWT_SECRET` | Clé de signature des sessions (longue chaîne aléatoire) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Premier administrateur, créé si aucun compte n'existe |
| `DEMO_PASSWORD` | Facultatif : crée un compte de démonstration par rôle (`logistique@demo.local`, `chauffeur@demo.local`…) |
| `SEED_DEMO` | `false` pour démarrer sans données d'exemple |
| `TZ` | Fuseau horaire, par exemple `Africa/Lubumbashi` |
| `NODE_ENV` | `production` en ligne (cookie sécurisé) |

## Lancer en local

```bash
npm install
DATABASE_URL=postgres://user:pass@localhost:5432/fleet \
ADMIN_EMAIL=admin@example.org ADMIN_PASSWORD=motdepasse123 \
npm run dev
```

Puis ouvrir http://localhost:3000.

## Déploiement Railway

1. Un service PostgreSQL et un service relié à ce dépôt.
2. Sur le service web : `DATABASE_URL=${{Postgres.DATABASE_URL}}`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NODE_ENV=production`, `TZ=Africa/Lubumbashi`.
3. Générer un domaine public. Le contrôle de santé est `/healthz`.

## Prochaines étapes prévues

- Application mobile hors-ligne pour les chauffeurs et l'inventaire (synchronisation différée).
- Règles par bailleur (seuils, fréquence d'inventaire, cession) paramétrables.
- Tables typées par entité.
