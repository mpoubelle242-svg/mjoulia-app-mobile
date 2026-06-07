# Tests de l'API

## Endpoints testés

### 1. Authentification
- ✅ POST /auth/register - Création de compte
- ✅ POST /auth/login - Connexion

### 2. Tâches
- ✅ GET /api/tasks - Liste des tâches (vide initialement)
- À tester avec token valide :
  - POST /api/tasks - Création
  - GET /api/tasks/:id - Détail
  - PUT /api/tasks/:id - Modification
  - DELETE /api/tasks/:id - Suppression

### 3. Contacts
- À tester avec token valide :
  - GET /api/contacts - Liste
  - POST /api/contacts - Création
  - GET /api/contacts/:id - Détail
  - PUT /api/contacts/:id - Modification
  - DELETE /api/contacts/:id - Suppression

### 4. Synchronisation
- ✅ POST /api/sync - Synchronisation (à tester avec données)

### 5. Health check
- ✅ GET /health - Vérification du serveur

## Tests manuels avec curl

```bash
# 1. Inscription
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'

# 2. Connexion
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# 3. Tâches (avec token obtenu)
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
curl -X GET http://localhost:3001/api/tasks \
  -H "Authorization: Bearer $TOKEN"

# 4. Synchronisation
curl -X POST http://localhost:3001/api/sync \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"tasks":[],"contacts":[],"lastSync":null}'
```

## Prochaines étapes

1. **Tests automatiques** : Implémenter Jest/Supertest
2. **Validation des données** : Améliorer la validation des entrées
3. **Documentation Swagger** : Compléter la documentation OpenAPI
4. **Sécurité** : Ajouter rate limiting, sanitization
5. **Monitoring** : Ajouter logging structuré, métriques