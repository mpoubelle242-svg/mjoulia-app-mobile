# Mjoulia Mobile Backend API

Backend API pour l'application mobile Mjoulia (authentification, données utilisateur, synchronisation).

## Stack technique

- Node.js / Express
- SQLite (développement) / PostgreSQL (production)
- JWT pour l'authentification
- Sequelize ORM
- Swagger pour la documentation

## Installation

```bash
cd backend
npm install
```

## Configuration

Copiez le fichier `.env.example` vers `.env` et ajustez les variables :

```bash
PORT=3000
JWT_SECRET=votre_secret_jwt_ici
DB_PATH=./database.sqlite
NODE_ENV=development
```

## Lancement

Développement (avec hot-reload) :
```bash
npm run dev
```

Production :
```bash
npm start
```

## Endpoints

### Authentification
- `POST /auth/register` - Création de compte
- `POST /auth/login` - Connexion

### Tâches
- `GET /api/tasks` - Liste des tâches
- `POST /api/tasks` - Création d'une tâche
- `GET /api/tasks/:id` - Détail d'une tâche
- `PUT /api/tasks/:id` - Modification d'une tâche
- `DELETE /api/tasks/:id` - Suppression d'une tâche

### Contacts
- `GET /api/contacts` - Liste des contacts
- `POST /api/contacts` - Création d'un contact
- `GET /api/contacts/:id` - Détail d'un contact
- `PUT /api/contacts/:id` - Modification d'un contact
- `DELETE /api/contacts/:id` - Suppression d'un contact

### Synchronisation
- `POST /api/sync` - Synchronisation des données locales avec le cloud

## Documentation API

Accédez à la documentation Swagger :
```
http://localhost:3000/api-docs
```

## Tests

```bash
npm test
```

## Base de données

Le schéma comprend trois tables principales :

1. **Users** : Utilisateurs avec authentification
2. **Tasks** : Tâches associées aux utilisateurs
3. **Contacts** : Contacts clients associés aux utilisateurs

## Déploiement

Pour la production, configurez une base de données PostgreSQL et ajustez la connexion dans `.env` :

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mjoulia
DB_USER=user
DB_PASSWORD=password
```

## Sécurité

- Authentification JWT avec expiration 7 jours
- Hash des mots de passe avec bcrypt
- Validation des données d'entrée
- CORS configuré pour l'app mobile