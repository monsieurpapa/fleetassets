// Jeu de données d'exemple, chargé au premier démarrage si SEED_DEMO n'est pas "false".
// Les dates sont relatives au jour du chargement.
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayOff = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
const dtOff = (n, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return `${ymd(d)}T${pad(h)}:${pad(m)}`; };

function seed(){
 return {
 ctr:{mvt:45,ast:12},
 sites:[{id:'s1',nom:'Goma',type:'Bureau principal'},{id:'s2',nom:'Kinshasa',type:'Bureau de coordination'},{id:'s3',nom:'Bunia',type:'Base terrain'}],
 grants:[{id:'g1',code:'ECHO-2026-014',bailleur:'ECHO',fin:dayOff(210)},{id:'g2',code:'FCDO-DRC-22',bailleur:'FCDO',fin:dayOff(95)},{id:'g3',code:'UNHCR-PA-09',bailleur:'UNHCR',fin:dayOff(400)},{id:'g4',code:'FP-RDC',bailleur:'Fonds propres',fin:''}],
 staff:[{id:'p1',nom:'Grâce Mwamba',poste:'Chargée de programme',site:'s1'},{id:'p2',nom:'Jean-Claude Bahati',poste:'Officier logistique',site:'s1'},{id:'p3',nom:'Esther Kavira',poste:'Responsable finance',site:'s2'},{id:'p4',nom:'Olivier Mutombo',poste:'Coordinateur sécurité',site:'s1'},{id:'p5',nom:'Sarah Lukusa',poste:'Chargée de protection',site:'s1'},{id:'p6',nom:'Daniel Kasereka',poste:'Officier WASH',site:'s3'}],
 drivers:[{id:'d1',nom:'Moïse Paluku',tel:'+243 990 000 101',site:'s1',permis:'NK-55120',permisExp:dayOff(420),categories:'B, C',urgence:'Esther Paluku, +243 990 000 201',typeEmploi:'Salarié',statut:'Actif'},{id:'d2',nom:'Héritier Kakule',tel:'+243 990 000 102',site:'s1',permis:'NK-60231',permisExp:dayOff(19),categories:'B',urgence:'Rose Kakule, +243 990 000 202',typeEmploi:'Salarié',statut:'Actif'},{id:'d3',nom:'Fiston Mumbere',tel:'+243 990 000 103',site:'s1',permis:'NK-71455',permisExp:dayOff(300),categories:'A, B',urgence:'Jeanne Mumbere, +243 990 000 203',typeEmploi:'Salarié',statut:'Actif'},{id:'d4',nom:'Joël Ilunga',tel:'+243 990 000 104',site:'s2',permis:'KN-20981',permisExp:dayOff(610),categories:'B, D',urgence:'Marie Ilunga, +243 990 000 204',typeEmploi:'Salarié',statut:'Actif'}],
 vehicles:[
  {id:'v1',immat:'GO-4521-BA',type:'Pick-up',marque:'Toyota',modele:'Land Cruiser HZJ79',annee:2019,chassis:'JTELB71J0K4011233',site:'s1',grant:'g1',statut:'En mission',km:148230,consoRef:15,intervalle:5000,dernierService:145200,propriete:'Possédé',carburant:'Diesel',dateAchat:dayOff(-2400),prixAchat:62000,chauffeurHabituel:'d1',assurance:dayOff(12),controle:dayOff(140),vignette:dayOff(60)},
  {id:'v2',immat:'GO-3310-BA',type:'4x4 station wagon',marque:'Toyota',modele:'Land Cruiser HZJ76',annee:2021,chassis:'JTERB71J5M0098812',site:'s1',grant:'g2',statut:'Disponible',km:86400,consoRef:14,intervalle:5000,dernierService:83000,propriete:'Possédé',carburant:'Diesel',dateAchat:dayOff(-1700),prixAchat:68000,chauffeurHabituel:'d2',assurance:dayOff(200),controle:dayOff(-3),vignette:dayOff(150)},
  {id:'v3',immat:'KN-0782-AA',type:'Pick-up',marque:'Toyota',modele:'Hilux 2.4 D',annee:2022,chassis:'AHTKB3CD702144501',site:'s2',grant:'g4',statut:'Disponible',km:54210,consoRef:11,intervalle:5000,dernierService:49500,propriete:'Possédé',carburant:'Diesel',dateAchat:dayOff(-1300),prixAchat:41000,chauffeurHabituel:'d4',assurance:dayOff(300),controle:dayOff(90),vignette:dayOff(25)},
  {id:'v4',immat:'BN-1204-CA',type:'Pick-up',marque:'Toyota',modele:'Land Cruiser HZJ79',annee:2018,chassis:'JTELB71J8J4009877',site:'s3',grant:'g3',statut:'En maintenance',km:201560,consoRef:16,intervalle:5000,dernierService:196000,propriete:'Possédé',carburant:'Diesel',dateAchat:dayOff(-2900),prixAchat:58000,chauffeurHabituel:'',assurance:dayOff(160),controle:dayOff(45),vignette:dayOff(110)},
  {id:'v5',immat:'GO-M-0451',type:'Moto',marque:'Yamaha',modele:'AG100',annee:2023,chassis:'ME1AG100X23001451',site:'s1',grant:'g1',statut:'Disponible',km:18450,consoRef:3,intervalle:6000,dernierService:13000,propriete:'Possédé',carburant:'Essence',dateAchat:dayOff(-600),prixAchat:2300,chauffeurHabituel:'d3',assurance:dayOff(220),controle:'',vignette:dayOff(220)},
  {id:'v6',immat:'GO-M-0452',type:'Moto',marque:'Yamaha',modele:'AG100',annee:2023,chassis:'ME1AG100X23001452',site:'s1',grant:'g1',statut:'En mission',km:21020,consoRef:3,intervalle:6000,dernierService:16000,propriete:'Possédé',carburant:'Essence',dateAchat:dayOff(-600),prixAchat:2300,chauffeurHabituel:'d3',assurance:dayOff(220),controle:'',vignette:dayOff(220)},
  {id:'v7',immat:'GO-7719-AB',type:'Pick-up',marque:'Toyota',modele:'Hilux (location)',annee:2020,chassis:'',site:'s1',grant:'g2',statut:'Disponible',km:96500,consoRef:11,intervalle:5000,dernierService:95000,propriete:'Loué',fournisseur:'Kivu Location SARL',tarifJour:85,locationDebut:dayOff(-40),locationFin:dayOff(50),carburant:'Diesel',dateAchat:'',prixAchat:'',chauffeurHabituel:'',assurance:dayOff(50),controle:'',vignette:''}],
 movements:[
  {id:'m3',ref:'MVT-0043',demandeur:'p5',objet:'Évaluation protection',destination:'Rutshuru',depart:dtOff(1,8),retour:dtOff(1,17,30),passagers:2,grant:'g2',statut:'Demandé',note:'Escorte selon l’avis sécurité du jour.'},
  {id:'m4',ref:'MVT-0044',demandeur:'p6',objet:'Suivi des forages',destination:'Minova',depart:dtOff(2,7,30),retour:dtOff(2,16),passagers:4,grant:'g1',statut:'Demandé',note:''},
  {id:'m5',ref:'MVT-0045',demandeur:'p2',objet:'Réception de matériel',destination:'Aéroport de Goma',depart:dtOff(1,10),retour:dtOff(1,12),passagers:1,grant:'g4',statut:'Approuvé',vehicule:'v2',chauffeur:'d2',note:''},
  {id:'m2',ref:'MVT-0042',demandeur:'p1',objet:'Distribution d’articles ménagers',destination:'Kitchanga',depart:dtOff(0,7),retour:dtOff(1,17),passagers:3,grant:'g1',statut:'En route',vehicule:'v1',chauffeur:'d1',kmDepart:148230,checkout:dtOff(0,7,10),note:'Nuit à la base partenaire.'},
  {id:'m1',ref:'MVT-0041',demandeur:'p4',objet:'Visite de sécurité',destination:'Sake',depart:dtOff(-1,8),retour:dtOff(-1,17),passagers:1,grant:'g1',statut:'En route',vehicule:'v6',chauffeur:'d3',kmDepart:21020,checkout:dtOff(-1,8,5),note:''},
  {id:'m6',ref:'MVT-0040',demandeur:'p1',objet:'Formation des relais communautaires',destination:'Sake',depart:dtOff(-2,8),retour:dtOff(-2,15),passagers:3,grant:'g2',statut:'Terminé',vehicule:'v2',chauffeur:'d2',kmDepart:86290,kmArrivee:86400,checkout:dtOff(-2,8,4),checkin:dtOff(-2,14,40),note:''},
  {id:'m7',ref:'MVT-0039',demandeur:'p6',objet:'Visite partenaire',destination:'Masisi',depart:dtOff(-1,7),retour:dtOff(-1,16),passagers:2,grant:'g1',statut:'Rejeté',motif:'Axe Masisi déconseillé par la cellule sécurité cette semaine.',note:''}],
 trips:[
  {id:'t1',date:dayOff(-2),vehicule:'v2',chauffeur:'d2',trajet:'Goma → Sake → Goma',kmDepart:86290,kmArrivee:86400,grant:'g2',mouvement:'m6'},
  {id:'t2',date:dayOff(-3),vehicule:'v1',chauffeur:'d1',trajet:'Goma → Kibumba → Goma',kmDepart:147940,kmArrivee:148100,grant:'g1'},
  {id:'t3',date:dayOff(-3),vehicule:'v3',chauffeur:'d4',trajet:'Gombe → Aéroport de N’djili → Gombe',kmDepart:54150,kmArrivee:54210,grant:'g4'},
  {id:'t4',date:dayOff(-4),vehicule:'v5',chauffeur:'d3',trajet:'Goma → Mugunga → Goma',kmDepart:18390,kmArrivee:18450,grant:'g1'},
  {id:'t5',date:dayOff(-5),vehicule:'v4',chauffeur:'',trajet:'Bunia → Komanda → Bunia',kmDepart:201330,kmArrivee:201560,grant:'g3'},
  {id:'t6',date:dayOff(-6),vehicule:'v1',chauffeur:'d1',trajet:'Goma → Sake → Goma',kmDepart:147830,kmArrivee:147940,grant:'g1'},
  {id:'t8',date:dayOff(-4),vehicule:'v7',chauffeur:'d2',trajet:'Goma → Rutshuru → Goma',kmDepart:96360,kmArrivee:96500,grant:'g2'},
  {id:'t7',date:dayOff(-7),vehicule:'v6',chauffeur:'d3',trajet:'Goma → Munigi → Goma',kmDepart:20970,kmArrivee:21020,grant:'g1'}],
 fuel:[
  {id:'f1',date:dayOff(-1),vehicule:'v1',station:'Engen Goma',bon:'BC-1033',km:148100,litres:70,montant:115,grant:'g1'},
  {id:'f2',date:dayOff(-2),vehicule:'v2',station:'Engen Goma',bon:'BC-1032',km:86390,litres:56,montant:92,grant:'g2'},
  {id:'f3',date:dayOff(-3),vehicule:'v3',station:'SEP Congo Gombe',bon:'BC-1031',km:54200,litres:33,montant:55,grant:'g4'},
  {id:'f4',date:dayOff(-5),vehicule:'v4',station:'Cobil Bunia',bon:'BC-1030',km:201520,litres:85,montant:146,grant:'g3'},
  {id:'f5',date:dayOff(-6),vehicule:'v5',station:'Engen Goma',bon:'BC-1029',km:18300,litres:9,montant:15,grant:'g1'},
  {id:'f6',date:dayOff(-8),vehicule:'v1',station:'Engen Goma',bon:'BC-1027',km:147900,litres:58,montant:96,grant:'g1'},
  {id:'f7',date:dayOff(-10),vehicule:'v2',station:'Engen Goma',bon:'BC-1025',km:86000,litres:58,montant:96,grant:'g2'},
  {id:'f8',date:dayOff(-11),vehicule:'v3',station:'SEP Congo Gombe',bon:'BC-1024',km:53900,litres:46,montant:76,grant:'g4'},
  {id:'f9',date:dayOff(-13),vehicule:'v1',station:'Engen Goma',bon:'BC-1022',km:147520,litres:63,montant:104,grant:'g1'},
  {id:'f10',date:dayOff(-15),vehicule:'v4',station:'Cobil Bunia',bon:'BC-1020',km:201000,litres:80,montant:138,grant:'g3'},
  {id:'f11',date:dayOff(-16),vehicule:'v5',station:'Engen Goma',bon:'BC-1019',km:18000,litres:8,montant:13,grant:'g1'},
  {id:'f12',date:dayOff(-18),vehicule:'v2',station:'Engen Goma',bon:'BC-1017',km:85600,litres:50,montant:83,grant:'g2'},
  {id:'f13',date:dayOff(-19),vehicule:'v3',station:'SEP Congo Gombe',bon:'BC-1016',km:53500,litres:45,montant:74,grant:'g4'},
  {id:'f14',date:dayOff(-20),vehicule:'v1',station:'Engen Goma',bon:'BC-1015',km:147100,litres:60,montant:99,grant:'g1'}],
 maint:[
  {id:'w1',vehicule:'v4',type:'Correctif',description:'Remplacement de l’embrayage',garage:'Garage Ituri Motors',date:dayOff(-1),km:201560,cout:640,statut:'En cours'},
  {id:'w2',vehicule:'v3',type:'Préventif',description:'Service 55 000 km : vidange, filtres, freins',garage:'Toyota CFAO Kinshasa',date:dayOff(3),km:54500,cout:180,statut:'Planifié'},
  {id:'w3',vehicule:'v2',type:'Préventif',description:'Service 83 000 km',garage:'Garage Kivu Auto',date:dayOff(-20),km:83000,cout:165,statut:'Clôturé'},
  {id:'w4',vehicule:'v1',type:'Pneus',description:'Deux pneus tout-terrain neufs',garage:'Garage Kivu Auto',date:dayOff(-35),km:145900,cout:420,statut:'Clôturé'}],
 incidents:[
  {id:'i3',date:dayOff(-1),type:'Panne',gravite:'Mineure',vehicule:'v4',actif:'',lieu:'Bunia, base',description:'Embrayage hors d’usage, véhicule immobilisé.',mesures:'Véhicule remorqué au garage, missions réaffectées.',statut:'Ouvert',assurance:'Non applicable'},
  {id:'i1',date:dayOff(-6),type:'Quasi-accident',gravite:'Mineure',vehicule:'v1',actif:'',lieu:'Route Goma–Sake, km 18',description:'Freinage d’urgence derrière un camion en panne non signalé. Aucun blessé.',mesures:'Arrêt, balisage et signalement à la police routière.',statut:'Clôturé',assurance:'Non applicable'},
  {id:'i2',date:dayOff(-15),type:'Vol',gravite:'Majeure',vehicule:'',actif:'a7',lieu:'Base de Bunia',description:'Téléphone satellitaire volé dans un véhicule stationné.',statut:'En enquête',assurance:'Déclaré'}],
 assets:[
  {id:'a1',tag:'AST-0001',nom:'Ordinateur portable Dell Latitude 5440',categorie:'Informatique',marque:'Dell',serie:'7HXK2Z3',dateAchat:dayOff(-400),cout:1150,grant:'g2',site:'s1',detenteur:'p1',etat:'Bon',statut:'En service',attractif:'Oui',verifie:dayOff(-30),hist:[{d:dayOff(-400),a:'Enregistrement',x:'Ajouté au registre'},{d:dayOff(-398),a:'Affectation',x:'Remis à Grâce Mwamba'},{d:dayOff(-30),a:'Vérification physique',x:'Présent, état bon'}]},
  {id:'a2',tag:'AST-0002',nom:'Ordinateur portable HP ProBook 450',categorie:'Informatique',marque:'HP',serie:'5CD3281LKQ',dateAchat:dayOff(-520),cout:980,grant:'g1',site:'s1',detenteur:'p2',etat:'Moyen',statut:'En service',attractif:'Oui',verifie:dayOff(-200),hist:[{d:dayOff(-520),a:'Enregistrement',x:'Ajouté au registre'}]},
  {id:'a3',tag:'AST-0003',nom:'Téléphone satellitaire Thuraya XT-Pro',categorie:'Télécommunication',marque:'Thuraya',serie:'TH-88231',dateAchat:dayOff(-300),cout:980,grant:'g1',site:'s3',detenteur:'p6',etat:'Bon',statut:'En service',attractif:'Oui',verifie:'',hist:[{d:dayOff(-300),a:'Enregistrement',x:'Ajouté au registre'}]},
  {id:'a4',tag:'AST-0004',nom:'Groupe électrogène Perkins 20 kVA',categorie:'Énergie',marque:'Perkins',serie:'PK20-55190',dateAchat:dayOff(-700),cout:9800,grant:'g1',site:'s1',detenteur:'',etat:'Bon',statut:'En service',attractif:'Non',verifie:dayOff(-90),hist:[{d:dayOff(-700),a:'Enregistrement',x:'Ajouté au registre'}]},
  {id:'a5',tag:'AST-0005',nom:'Kit solaire 3 kW',categorie:'Énergie',marque:'Victron',serie:'VS3K-2201',dateAchat:dayOff(-600),cout:4200,grant:'g2',site:'s3',detenteur:'',etat:'Bon',statut:'En service',attractif:'Non',verifie:dayOff(-400),hist:[{d:dayOff(-600),a:'Enregistrement',x:'Ajouté au registre'}]},
  {id:'a6',tag:'AST-0006',nom:'Photocopieuse Canon iR 2425',categorie:'Informatique',marque:'Canon',serie:'XQD10442',dateAchat:dayOff(-800),cout:1300,grant:'g4',site:'s2',detenteur:'p3',etat:'Moyen',statut:'En service',attractif:'Non',verifie:dayOff(-60),hist:[{d:dayOff(-800),a:'Enregistrement',x:'Ajouté au registre'}]},
  {id:'a7',tag:'AST-0007',nom:'Téléphone satellitaire Iridium 9555',categorie:'Télécommunication',marque:'Iridium',serie:'IR-300125',dateAchat:dayOff(-450),cout:1250,grant:'g3',site:'s3',detenteur:'p6',etat:'Bon',statut:'Volé',attractif:'Oui',verifie:dayOff(-100),hist:[{d:dayOff(-450),a:'Enregistrement',x:'Ajouté au registre'},{d:dayOff(-15),a:'Vol déclaré',x:'Incident de sécurité, enquête en cours'}]},
  {id:'a8',tag:'AST-0008',nom:'Radio VHF Motorola DM4600',categorie:'Télécommunication',marque:'Motorola',serie:'MDM-77410',dateAchat:dayOff(-380),cout:650,grant:'g1',site:'s1',detenteur:'',etat:'Bon',statut:'En service',attractif:'Non',verifie:dayOff(-10),hist:[{d:dayOff(-380),a:'Enregistrement',x:'Installée dans GO-4521-BA'}]},
  {id:'a9',tag:'AST-0009',nom:'Mobilier de bureau, lot de 6 postes',categorie:'Mobilier',marque:'',serie:'',dateAchat:dayOff(-900),cout:900,grant:'g4',site:'s2',detenteur:'',etat:'Moyen',statut:'En service',attractif:'Non',verifie:dayOff(-500),hist:[{d:dayOff(-900),a:'Enregistrement',x:'Ajouté au registre'}]},
  {id:'a10',tag:'AST-0010',nom:'Tablette Samsung Galaxy Tab A8',categorie:'Équipement terrain',marque:'Samsung',serie:'R9KT30ZK1',dateAchat:dayOff(-150),cout:320,grant:'g2',site:'s1',detenteur:'p5',etat:'Bon',statut:'En service',attractif:'Oui',verifie:'',hist:[{d:dayOff(-150),a:'Enregistrement',x:'Ajouté au registre'},{d:dayOff(-148),a:'Affectation',x:'Remis à Sarah Lukusa'}]},
  {id:'a11',tag:'AST-0011',nom:'Kit d’analyse d’eau Wagtech',categorie:'Équipement terrain',marque:'Wagtech',serie:'WT-4410',dateAchat:dayOff(-260),cout:3400,grant:'g1',site:'s3',detenteur:'p6',etat:'Bon',statut:'En service',attractif:'Non',verifie:dayOff(-120),hist:[{d:dayOff(-260),a:'Enregistrement',x:'Ajouté au registre'}]},
  {id:'a12',tag:'AST-0012',nom:'Vidéoprojecteur Epson EB-E01',categorie:'Informatique',marque:'Epson',serie:'X4KF0921',dateAchat:dayOff(-330),cout:520,grant:'g2',site:'s1',detenteur:'',etat:'Bon',statut:'En cession',attractif:'Non',verifie:dayOff(-40),cession:{mode:'Transfert vers un autre projet du même bailleur',appro:'En attente du bailleur'},hist:[{d:dayOff(-330),a:'Enregistrement',x:'Ajouté au registre'},{d:dayOff(-5),a:'Cession proposée',x:'Fin du grant FCDO-DRC-22, en attente du bailleur'}]}],
 expenses:[
  {id:'x1',date:dayOff(-2),categorie:'Péage',vehicule:'v1',grant:'g1',description:'Péage route Goma–Kitchanga',montantDevise:28000,devise:'CDF',taux:2850,montant:9.82,statut:'Validée',eligible:'Oui',creeParNom:'Moïse Paluku',validePar:'Jean-Claude Bahati'},
  {id:'x2',date:dayOff(-3),categorie:'Lavage',vehicule:'v2',grant:'g2',description:'Lavage après mission Sake',montantDevise:15,devise:'USD',taux:'',montant:15,statut:'Validée',eligible:'Oui',creeParNom:'Héritier Kakule',validePar:'Jean-Claude Bahati'},
  {id:'x3',date:dayOff(-1),categorie:'Contravention',vehicule:'v6',grant:'g1',description:'Amende stationnement, Goma centre',montantDevise:50000,devise:'CDF',taux:2850,montant:17.54,statut:'En attente',eligible:'',creeParNom:'Fiston Mumbere'},
  {id:'x4',date:dayOff(-5),categorie:'Pièces détachées',vehicule:'v4',grant:'g3',description:'Filtres et courroie',montantDevise:120,devise:'USD',taux:'',montant:120,statut:'Validée',eligible:'Oui',creeParNom:'Jean-Claude Bahati',validePar:'Esther Kavira'}],
 actions:[
  {id:'ac1',incident:'i3',description:'Remplacer l’embrayage et contrôler la boîte',responsable:'p2',echeance:dayOff(2),statut:'En cours'},
  {id:'ac2',incident:'i1',description:'Rappel aux chauffeurs sur les distances de sécurité et le balisage',responsable:'p4',echeance:dayOff(-2),statut:'À faire'},
  {id:'ac3',incident:'i2',description:'Installer un coffre fixé dans les véhicules de Bunia',responsable:'p4',echeance:dayOff(20),statut:'À faire'}],
 audit:[{t:dtOff(-1,9,12),u:'Responsable logistique',a:'Création',e:'Demande de mouvement',l:'MVT-0043'},{t:dtOff(-1,8,5),u:'Officier logistique',a:'Départ',e:'Demande de mouvement',l:'MVT-0041'}]
 };
}

// Règles par bailleur. Valeurs issues des textes publics des bailleurs ; à confirmer avec les accords de subvention.
function seedDonors() {
  return [
    { id: 'r0', nom: 'Par défaut', seuil: 500, devise: 'USD', taux: 1, attractifs: 'Oui', inventaireMois: 12, approbationCession: 'Non', planCessionJours: '', conservationAns: 5, recuObligatoire: 'Non', destination: 'Selon la politique interne de l’organisation (à préciser).', note: 'Appliquée aux grants dont le bailleur n’a pas de règle propre. Valeurs à valider avec la direction.' },
    { id: 'r1', nom: 'ECHO', seuil: 1000, devise: 'EUR', taux: 1.08, attractifs: 'Oui', inventaireMois: 12, approbationCession: 'Oui', planCessionJours: '', conservationAns: '', recuObligatoire: 'Non', destination: 'Transfert prioritaire vers une autre action financée par ECHO ; autre destinataire avec l’accord d’ECHO. Articles de moins de 1 000 € conservables.', note: 'Lignes directrices partenaires ECHO. Taux de change indicatif, à mettre à jour.' },
    { id: 'r2', nom: 'FCDO', seuil: 500, devise: 'GBP', taux: 1.27, attractifs: 'Oui', inventaireMois: 12, approbationCession: 'Oui', planCessionJours: 14, conservationAns: 5, recuObligatoire: 'Non', destination: 'Le FCDO reste propriétaire jusqu’à son accord écrit de cession.', note: 'Guide FCDO des actifs. Taux de change indicatif, à mettre à jour.' },
    { id: 'r3', nom: 'Fonds US', seuil: 10000, devise: 'USD', taux: 1, attractifs: 'Non', inventaireMois: 24, approbationCession: 'Oui', planCessionJours: '', conservationAns: '', recuObligatoire: 'Non', destination: 'Instructions du bailleur au-delà de 10 000 $ par article ; sans réponse sous 120 jours, conservation ou vente possible.', note: '2 CFR 200.313 (révision 2024).' },
    { id: 'r4', nom: 'UNHCR', seuil: '', devise: 'USD', taux: 1, attractifs: 'Oui', inventaireMois: 12, approbationCession: 'Oui', planCessionJours: '', conservationAns: 6, recuObligatoire: 'Non', destination: 'Selon l’accord de partenariat ; achat de véhicule soumis à autorisation préalable.', note: 'Orientations UNHCR pour les partenaires. Seuil vide : celui de la règle par défaut s’applique.' }
  ];
}

const { ENTITIES } = require('./perms');

// Insère les enregistrements en gardant l'ordre du jeu d'exemple (plus récent en premier).
async function seedDemo(c) {
  const data = seed();
  data.donors = seedDonors();
  for (const e of ENTITIES) {
    const list = data[e] || [];
    for (let i = 0; i < list.length; i++) {
      await c.query(
        "insert into records (entity, id, data, created_at, updated_at) values ($1, $2, $3, now() - make_interval(secs => $4), now()) on conflict do nothing",
        [e, list[i].id, list[i], i]
      );
    }
  }
  for (const a of data.audit || []) {
    await c.query('insert into audit (t, user_nom, action, entity, label) values ($1, $2, $3, $4, $5)', [a.t, a.u, a.a, a.e, a.l]);
  }
}

// Identité imprimée sur les documents PDF ; modifiable par un administrateur (logo compris).
async function ensureSettings(c) {
  const { rows } = await c.query("select 1 from records where entity = 'settings' and id = 'org'");
  if (rows.length) return false;
  await c.query("insert into records (entity, id, data) values ('settings', 'org', $1)", [{ id: 'org', nomOrg: 'Tearfund RDC', sousTitre: 'Logistique : flotte et actifs', couleur: '#0f3b33', piedPage: 'Document interne. Ne pas diffuser sans autorisation.' }]);
  return true;
}

async function ensureDonors(c) {
  const { rows } = await c.query("select count(*)::int as n from records where entity = 'donors'");
  if (rows[0].n) return false;
  const list = seedDonors();
  for (let i = 0; i < list.length; i++) {
    await c.query("insert into records (entity, id, data, created_at) values ('donors', $1, $2, now() - make_interval(secs => $3)) on conflict do nothing", [list[i].id, list[i], i]);
  }
  return true;
}

module.exports = { seedDemo, ensureDonors, ensureSettings };
