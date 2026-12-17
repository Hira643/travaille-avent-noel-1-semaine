# Les Butineuses

API REST de gestion d’une coopérative apicole, réalisée en TypeScript avec Express, TypeORM et PostgreSQL. Le projet couvre les cinq étapes du niveau 1 et le niveau 2 du sujet. Le schéma final comporte les dix tables du MPD fourni.

## Lancer le projet avec Docker Desktop

Dans PowerShell, depuis le dossier qui contient ce README, démarrer Docker Desktop puis exécuter les commandes suivantes. Le premier démarrage construit l’application, crée la base `butineuses`, synchronise les dix tables et charge les variétés et les formats de pots.

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
docker compose up --build -d
docker compose logs -f api
```

Dès que le journal affiche « API Les Butineuses », ouvrir [la liste des variétés](http://localhost:3000/varietes). Avec les données initiales, elle contient Acacia, Châtaignier et Tilleul. Les formats disponibles pour une vente sont `P250` (250 g) et `P500` (500 g). Le chargement initial peut être relancé sans écraser une fiche existante.

Pour arrêter les services en conservant les données, utiliser `docker compose down`. Le volume nommé `postgres_data` conserve la base. Le fichier local `.env` contient les paramètres de connexion et figure dans `.gitignore`.

### Développer avec Node.js

Avec Node.js 20 ou plus et npm, on peut démarrer uniquement PostgreSQL dans Docker et exécuter l’API dans PowerShell. Utiliser un seul mode de démarrage à la fois.

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
docker compose up -d --wait db
npm ci
npm run build
npm run seed
npm start
```

Pour travailler avec le rechargement automatique, utiliser `npm run dev` à la place de `npm start`. Avec une installation PostgreSQL locale, créer une base `butineuses` appartenant au compte indiqué dans `.env`, puis commencer à `npm ci`. Le paramètre `DB_SYNCHRONIZE=true` active la création du schéma par TypeORM pour cet exercice.

## Tester le scénario

Ouvrir [requests.http](./requests.http) avec l’extension REST Client de VS Code et exécuter les blocs dans l’ordre sur une base d’exercice neuve. Les requêtes réutilisent les identifiants retournés par l’API.

| Action | Résultat attendu dans le scénario |
| --- | --- |
| Récolter au Verger, puis déplacer la ruche vers Le Bois | L’historique contient deux emplacements. Le premier se termine le 5 mai 2025 et le second commence ce même jour. |
| Enregistrer une nouvelle récolte le jour du déplacement | Le Verger totalise 12,50 kg, Le Bois 3,25 kg et la variété Acacia 15,75 kg. |
| Vendre trois pots d’acacia à 4,50 l’unité | Le marché totalise 3 pots et un chiffre d’affaires de 13,50. |
| Répéter une visite avec les mêmes identifiants et la même date | L’API renvoie `409` et conserve la première visite. |
| Supprimer un responsable de rucher | L’API renvoie `409`. Le dernier exemple montre aussi la suppression réussie d’un adhérent libre (`204`). |

## Correspondance avec le schéma

Chaque table a son fichier dans [src/entities](./src/entities). Les propriétés exposées en JSON reprennent les noms de colonnes du MPD. Chaque clé étrangère est associée à un `@ManyToOne` et un `@JoinColumn` côté enfant et à un `@OneToMany` côté parent. Les identifiants entiers simples sont générés par PostgreSQL.

| Table | Clé primaire | Clés étrangères |
| --- | --- | --- |
| `apiculteur` | `num_adherent` | — |
| `rucher` | `code_rucher` | `num_adherent` → apiculteur |
| `ruche` | `num_ruche` | — |
| `visite` | `num_adherent, num_ruche, date_visite` | apiculteur, ruche |
| `emplacement` | `num_ruche, code_rucher, date_debut` | ruche, rucher |
| `variete` | `code_variete` | — |
| `recolte` | `num_recolte` | `num_ruche` → ruche, `code_variete` → variété |
| `marche` | `num_marche` | — |
| `format_pot` | `code_format` | — |
| `vente` | `num_marche, code_variete, code_format` | marché, variété, format de pot |

**Hypothèse sur les valeurs autorisées.** L’énoncé cite trois listes sans en donner le contenu. Les valeurs suivantes servent à l’exercice. Elles sont centralisées dans [src/valeurs.ts](./src/valeurs.ts) et protégées par des contraintes PostgreSQL `CHECK`.

| Champ | Valeurs retenues |
| --- | --- |
| `type_emplacement` | `rural`, `urbain`, `forestier` |
| `modele` | `Dadant`, `Langstroth`, `Warré` |
| `couleur` | `clair`, `ambré`, `foncé`, ou `null` comme sur le MPD |

## Routes et règles de gestion

| Ressource | Routes | Comportement |
| --- | --- | --- |
| Apiculteurs | `GET`, `POST /apiculteurs` · `GET`, `PUT`, `DELETE /apiculteurs/:id` | Lecture avec les ruchers. Le PUT remplace les coordonnées. La suppression est refusée si un rucher ou une visite référence l’adhérent. |
| Ruchers | `GET`, `POST /ruchers` · `GET /ruchers/:code/ruches` | Liste avec le responsable. Les ruches présentes sont calculées à la date du jour. |
| Ruches | `POST /ruches` · `GET /ruches/:id` | À la création, fournir le `code_rucher` initial. La ruche et son premier emplacement sont créés dans une seule transaction. |
| Visites | `POST`, `GET /ruches/:id/visites` | Historique du plus récent au plus ancien. Une visite par apiculteur, ruche et jour. |
| Transhumance | `POST /ruches/:id/deplacements` · `GET /ruches/:id/emplacements` | Fournir le nouveau `code_rucher` et sa `date_debut`. L’historique est trié par date de début décroissante. |
| Miels et récoltes | `GET /varietes` · `POST`, `GET /recoltes` | Filtres facultatifs et cumulables `varieteId`, `du`, `au`. Les deux bornes sont inclusives. |
| Marchés et ventes | `GET`, `POST /marches` · `POST /marches/:id/ventes` | Quantité entière positive et prix unitaire positif à deux décimales au maximum. Chaque combinaison marché, variété et format correspond à une ligne de vente. |
| Statistiques | `GET /stats/production-par-variete` · `GET /stats/production-par-rucher` · `GET /stats/ventes-par-marche` | Agrégations exécutées par PostgreSQL. Les groupes sans récolte ou sans vente figurent avec un total de zéro. |

**Dates d’emplacement.** Un séjour couvre la période allant de `date_debut` incluse à `date_fin` exclue. Une fin à `null` indique le dernier séjour ouvert. À chaque déplacement, la transaction verrouille la ruche, clôture le dernier séjour et ouvre le suivant. Un index unique partiel limite chaque ruche à un seul séjour ouvert. Une contrainte vérifie que la fin est postérieure ou égale au début. Le service exige un rucher différent et une date postérieure au début du séjour précédent. Un déplacement planifié prend effet à la date indiquée.

**Réponses HTTP.** Une consultation ou une modification réussie renvoie `200`, une création `201` et une suppression `204` avec un corps vide. Les erreurs sont au format `{"erreur":"…"}`. Un champ manquant, une date impossible ou un poids invalide donne `400`. Une ressource introuvable donne `404`. Un doublon, une suppression bloquée ou un déplacement incompatible avec l’historique donne `409`. PostgreSQL et son pilote conservent les décimaux et les sommes en haute précision. Les agrégats sont renvoyés sous forme de chaînes dans le JSON.

## SQL généré par TypeORM

Ces trois requêtes proviennent des appels à `getSql()` des [QueryBuilders](./src/services/statistiques.ts). Les retours à la ligne facilitent la lecture. Pour les réafficher, exécuter `docker compose exec api node dist/stats-sql.js` ou, en mode Node.js, `npm run stats:sql` après compilation.

### Production par variété

```sql
SELECT "v"."code_variete" AS "code_variete", "v"."libelle" AS "libelle",
       COALESCE(SUM("r"."poids_kg"), 0) AS "total_kg"
FROM "variete" "v"
LEFT JOIN "recolte" "r" ON "r"."code_variete" = "v"."code_variete"
GROUP BY "v"."code_variete", "v"."libelle"
ORDER BY "v"."code_variete" ASC;
```

### Production par rucher à la date de récolte

```sql
SELECT "a"."code_rucher" AS "code_rucher", "a"."nom_rucher" AS "nom_rucher",
       COALESCE(SUM("r"."poids_kg"), 0) AS "total_kg"
FROM "rucher" "a"
LEFT JOIN "emplacement" "e" ON "e"."code_rucher" = "a"."code_rucher"
LEFT JOIN "recolte" "r" ON "r"."num_ruche" = "e"."num_ruche"
  AND "r"."date_recolte" >= "e"."date_debut"
  AND ("e"."date_fin" IS NULL OR "r"."date_recolte" < "e"."date_fin")
GROUP BY "a"."code_rucher", "a"."nom_rucher"
ORDER BY "a"."code_rucher" ASC;
```

### Ventes par marché

```sql
SELECT "m"."num_marche" AS "num_marche", "m"."commune_marche" AS "commune_marche",
       COALESCE(SUM("v"."quantite"), 0) AS "nombre_pots",
       COALESCE(SUM("v"."quantite" * "v"."prix_unitaire"), 0) AS "chiffre_affaires"
FROM "marche" "m"
LEFT JOIN "vente" "v" ON "v"."num_marche" = "m"."num_marche"
GROUP BY "m"."num_marche", "m"."commune_marche"
ORDER BY "m"."num_marche" ASC;
```
