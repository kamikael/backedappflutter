# Backend API Express + Prisma + Supabase

API backend Node.js construite avec `Express`, `Prisma` et `PostgreSQL` sur `Supabase`. Le projet expose actuellement des routes d'authentification, de profil, de sessions et d'evenements.

## Stack

- `Node.js`
- `Express`
- `Prisma ORM`
- `PostgreSQL / Supabase`
- `JWT`
- `Zod`
- `Pino`

## Fonctionnalites disponibles

- inscription et connexion utilisateur
- refresh token et logout
- changement de mot de passe
- consultation et revocation des sessions
- lecture, mise a jour et suppression du profil
- creation, listing, participation et desinscription a des evenements
- middlewares de securite avec `helmet`, `cors` et rate limit sur le login

## Structure du projet

```text
backendappflutter/
├── prisma/
│   ├── schema.prisma
│   └── prisma.config.js
├── src/
│   ├── config/
│   ├── controllers/
│   ├── dto/
│   ├── lib/
│   ├── middlewares/
│   ├── routes/
│   ├── schemas/
│   ├── services/
│   ├── app.js
│   └── index.js
├── .env
├── package.json
└── README.md
```

## Installation

```bash
npm install
```

## Variables d'environnement

Exemple minimal pour un projet branche sur Supabase:

```env
PORT=3000
NODE_ENV=development

DATABASE_URL=postgresql://USER:PASSWORD%40@HOST:6543/postgres?sslmode=require&pgbouncer=true
DIRECT_URL=postgresql://USER:PASSWORD%40@HOST:5432/postgres?sslmode=require

JWT_ACCESS_SECRET=change-me-access
JWT_REFRESH_SECRET=change-me-refresh
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d
```

Notes:

- `DATABASE_URL` est utilisee par l'application.
- `DIRECT_URL` est utilisee par Prisma pour les operations de schema comme `db push`.
- si le mot de passe contient `@`, il faut l'encoder en `%40`.

## Base de donnees

Generer le client Prisma:

```bash
npm run db:generate
```

Initialiser ou synchroniser le schema sur la base:

```bash
npm run db:push
```

Lancer Prisma Studio:

```bash
npm run db:studio
```

## Demarrage

En developpement:

```bash
npm run dev
```

En mode normal:

```bash
npm start
```

Serveur par defaut:

`http://localhost:3000`

Health check simple:

`GET /`

## Scripts disponibles

- `npm run dev` : lance le serveur avec watch
- `npm start` : lance le serveur
- `npm run db:generate` : regenere Prisma Client
- `npm run db:push` : pousse le schema Prisma vers la base
- `npm run db:migrate` : lance une migration de dev Prisma
- `npm run db:studio` : ouvre Prisma Studio

## Endpoints

### Auth

- `POST /auth/signup`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `POST /auth/change-password` (auth requis)

Exemple `signup`:

```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "Jean",
  "lastName": "Dupont"
}
```

Exemple `login`:

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Exemple `refresh`:

```json
{
  "refreshToken": "votre_refresh_token"
}
```

Exemple `change-password`:

```json
{
  "oldPassword": "password123",
  "newPassword": "newpassword123"
}
```

### Profil

- `GET /profile/get`
- `PUT /profile/update`
- `DELETE /profile/delete`

Ces routes necessitent le header:

```http
Authorization: Bearer <access_token>
```

### Sessions

- `GET /sessions`
- `POST /sessions/:id/revoke`
- `POST /sessions/revoke-all`

### Evenements

- `GET /events`
- `POST /events`
- `POST /events/:id/join`
- `DELETE /events/:id/join`

Toutes les routes `events` necessitent le header:

```http
Authorization: Bearer <access_token>
```

#### `GET /events`

Recupere la liste des evenements.

Parametres a envoyer:

- aucun parametre dans l'URL
- aucun body JSON

Exemple de requete:

```http
GET /events
Authorization: Bearer <access_token>
```

#### `POST /events`

Cree un nouvel evenement.

Parametres a envoyer:

- aucun parametre dans l'URL
- body JSON obligatoire

JSON a envoyer:

```json
{
  "title": "Meetup Prisma",
  "description": "Session de travail autour du backend",
  "date": "2026-05-01T18:00:00.000Z"
}
```

Champs:

- `title` : chaine obligatoire
- `description` : chaine obligatoire
- `date` : date ISO 8601 optionnelle

#### `POST /events/:id/join`

Permet a l'utilisateur connecte de rejoindre un evenement.

Parametres a envoyer:

- `id` : identifiant UUID de l'evenement dans l'URL
- aucun body JSON

Exemple:

```http
POST /events/2d7d5f0f-98cb-4b45-a7f4-2f7e9b8c0d21/join
Authorization: Bearer <access_token>
```

#### `DELETE /events/:id/join`

Permet a l'utilisateur connecte de quitter un evenement.

Parametres a envoyer:

- `id` : identifiant UUID de l'evenement dans l'URL
- aucun body JSON

Exemple:

```http
DELETE /events/2d7d5f0f-98cb-4b45-a7f4-2f7e9b8c0d21/join
Authorization: Bearer <access_token>
```

## Etat actuel du projet

Le README precedent mentionnait des fonctionnalites non presentes dans le code actuel, notamment:

- verification email
- reset password
- OAuth Google/GitHub
- 2FA

Elles ne sont pas documentees ici tant qu'elles ne sont pas effectivement implementees.

## Remarques

- le schema Prisma est configure pour PostgreSQL avec `Supabase`
- les tokens JWT ont des valeurs de secours en developpement, mais il faut definir de vrais secrets en production
- le fichier `.env` ne doit jamais etre commit avec des credentials de production
