# Migration vers API Backend Réelle

## État actuel

✅ **Backend déployé et fonctionnel:**
- Serveur Node.js/Express sur `http://localhost:3001`
- Base de données SQLite avec tables Users, Tasks, Contacts
- Authentification JWT fonctionnelle
- Endpoints API pour tasks, contacts, auth
- Health check et documentation Swagger

✅ **Services frontend créés:**
- `apiTaskService.js` - Service pour les tâches avec API réelle
- `apiContactService.js` - Service pour les contacts avec API réelle  
- `apiUserService.js` - Service pour l'authentification avec API réelle
- `apiSyncService.js` - Service de synchronisation hors ligne
- `apiClient.js` - Client HTTP configurable avec intercepteurs

✅ **Configuration:**
- `src/config/api.js` - Configuration centralisée
- `src/services/index.js` - Factory pour basculer entre mock/API réel

## Prochaines étapes

### 1. Configuration environnement
```bash
# .env.local
REACT_APP_API_URL=http://localhost:3001
REACT_APP_USE_REAL_API=true
```

### 2. Intégration authentication
- Créer store Redux pour l'authentification
- Implémenter AsyncStorage pour persister le token
- Ajouter interceptor pour injecter le token dans les requêtes

### 3. Migration progressive des écrans
- **DashboardScreen**: Remplacer les données mock par appels API
- **TasksScreen**: Utiliser `apiTaskService` au lieu de `taskService`
- **ContactsScreen**: Utiliser `apiContactService` au lieu de `contactService`
- **SettingsScreen**: Ajouter gestion déconnexion

### 4. Gestion hors ligne
- Implémenter file d'attente des opérations
- Ajouter indicateur de connectivité
- Synchronisation automatique lors reconnexion

### 5. Tests et validation
- Tester tous les endpoints avec données réelles
- Valider gestion erreurs et états de chargement
- Tester scénarios hors ligne

## Points d'attention

### Performance
- Ajouter pagination pour les listes longues
- Implémenter cache local
- Optimiser les requêtes parallèles

### Sécurité
- Stockage sécurisé du token JWT
- Rafraîchissement automatique du token
- Validation des permissions côté client

### UX
- États de chargement clairs
- Messages d'erreur utilisateur
- Retry automatique pour erreurs réseau

## Documentation API

### Authentification
```
POST /auth/register
POST /auth/login
```

### Tâches
```
GET    /api/tasks
POST   /api/tasks  
GET    /api/tasks/:id
PUT    /api/tasks/:id
DELETE /api/tasks/:id
```

### Contacts
```
GET    /api/contacts
POST   /api/contacts
GET    /api/contacts/:id
PUT    /api/contacts/:id
DELETE /api/contacts/:id
```

### Santé
```
GET /health
```

## Variables d'environnement

### Backend (.env)
```
PORT=3001
JWT_SECRET=votre_secret_jwt
DB_PATH=./database.sqlite
NODE_ENV=development
```

### Frontend (.env.local)
```
REACT_APP_API_URL=http://localhost:3001
REACT_APP_USE_REAL_API=true
```

## Commandes utiles

### Démarrer le backend
```bash
cd backend
npm start
```

### Tester l'API
```bash
# Health check
curl http://localhost:3001/health

# Créer utilisateur test
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@mjoulia.com","password":"test123","name":"Test User"}'

# Lister tâches (avec token)
curl -H "Authorization: Bearer <token>" http://localhost:3001/api/tasks
```

## Dépannage

### Base de données vide
```bash
cd backend
node -e "
  const { sequelize } = require('./src/models/index.js');
  const User = require('./src/models/User.js');
  const Task = require('./src/models/Task.js');
  const Contact = require('./src/models/Contact.js');
  
  sequelize.sync({ force: true }).then(() => {
    console.log('Database recreated');
    process.exit(0);
  });
"
```

### Token invalide
- Vérifier `JWT_SECRET` dans `.env`
- Le token expire après 7 jours
- Régénérer avec nouvelle inscription/connexion

### CORS errors
- Vérifier configuration CORS dans `backend/src/app.js`
- S'assurer que le frontend utilise la bonne URL