# Documentation de build et déploiement avec Expo EAS

## Prérequis

### 1. Compte Expo
- Créer un compte sur [expo.dev](https://expo.dev/)
- Créer un projet dans l'organisation appropriée

### 2. Authentification
Deux méthodes possibles:

#### a. Token d'accès (recommandé)
1. Générer un token depuis [Expo Dashboard > Settings > Access Tokens](https://expo.dev/settings/access-tokens)
2. Ajouter dans `.env.local`:
   ```
   EXPO_TOKEN=votre_token_ici
   ```

#### b. Connexion CLI
```bash
npx eas login
# Suivre les instructions dans le navigateur
```

### 3. Fichiers de configuration requis

#### eas.json (configuré)
```json
{
  "cli": { "version": ">= 0.52.0" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "android": { "gradleCommand": ":app:assembleDebug", "buildType": "apk" },
      "ios": { "simulator": true, "configuration": "Debug" }
    },
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" },
      "ios": { "simulator": false }
    },
    "production": {
      "distribution": "store",
      "autoIncrement": true,
      "android": { "buildType": "app-bundle", "gradleCommand": ":app:bundleRelease" },
      "ios": { "enterpriseProvisioning": "universal", "simulator": false }
    }
  },
  "submit": {
    "production": {
      "android": {
        "serviceAccountKeyPath": "./google-service-account-key.json",
        "track": "internal"
      },
      "ios": {
        "appleId": "",
        "ascAppId": "",
        "appleTeamId": ""
      }
    }
  }
}
```

## Commandes de build

### Build de développement
```bash
# Build pour simulateur/émulateur
npx eas build --platform all --profile development

# Build spécifique
npx eas build --platform ios --profile development
npx eas build --platform android --profile development
```

### Build de prévisualisation
```bash
# Build pour test interne
npx eas build --platform all --profile preview
```

### Build de production
```bash
# Build pour stores
npx eas build --platform all --profile production
```

## Configuration pour les stores

### iOS (App Store / TestFlight)
1. **Identifiants Apple nécessaires:**
   - Apple ID
   - Team ID
   - App Store Connect App ID

2. **Configuration dans eas.json:**
```json
"ios": {
  "appleId": "votre@email.com",
  "ascAppId": "com.votre.entreprise.app",
  "appleTeamId": "TEAM123456"
}
```

3. **Certificats:**
   - Gérés automatiquement par EAS
   - Ou upload manuel via `eas credentials`

### Android (Google Play Console)
1. **Clé de service Google nécessaire:**
   - Télécharger depuis [Google Cloud Console](https://console.cloud.google.com/)
   - Placer dans `./google-service-account-key.json`

2. **Configuration dans eas.json:**
```json
"android": {
  "serviceAccountKeyPath": "./google-service-account-key.json",
  "track": "internal"  # ou "production", "alpha", "beta"
}
```

## Intégration CI/CD

### Variables d'environnement requises
```
EXPO_TOKEN=<votre_token>
EXPO_PROJECT_ID=<project_id>
EXPO_PROJECT_SLUG=<project_slug>
```

### Pipeline GitLab CI/CD
```yaml
build:
  stage: build
  script:
    - npm install
    - npx eas build --platform android --profile production --non-interactive
    - npx eas build --platform ios --profile production --non-interactive
  artifacts:
    paths:
      - build/
```

## Dépannage

### Problèmes courants

#### 1. Authentification échouée
```bash
# Vérifier le token
echo $EXPO_TOKEN

# Tester la connexion
npx eas whoami

# Re-générer le token si nécessaire
```

#### 2. Build iOS échoué
```bash
# Vérifier les certificats
npx eas credentials

# Forcer le re-téléchargement des certificats
npx eas credentials --force
```

#### 3. Build Android échoué
```bash
# Vérifier la clé de service
ls -la google-service-account-key.json

# Vérifier les permissions
npx eas credentials:android
```

#### 4. Dépasse de quota
- Vérifier le quota sur [expo.dev/accounts/.../usage](https://expo.dev/accounts/.../usage)
- Mettre à niveau le plan si nécessaire

## Surveillance et monitoring

### Statut des builds
```bash
# Lister les builds récents
npx eas build:list

# Voir les logs d'un build spécifique
npx eas build:view <build_id>

# Annuler un build en cours
npx eas build:cancel <build_id>
```

### Métriques
- Temps de build moyen: 15-25 minutes
- Coût estimé: Gratuit pour 30 builds/mois (plan gratuit)
- Limitations de taille: 100MB par build

## Procédure de release

### 1. Préparation
```bash
# Mettre à jour le numéro de version
npx eas build:version:set --platform all

# Générer le changelog
npx eas changelog:add "Nouvelle fonctionnalité: ..."
```

### 2. Build production
```bash
# Build iOS
npx eas build --platform ios --profile production --non-interactive

# Build Android
npx eas build --platform android --profile production --non-interactive
```

### 3. Soumission aux stores
```bash
# Soumettre à TestFlight
npx eas submit --platform ios --profile production

# Soumettre à Play Console
npx eas submit --platform android --profile production
```

### 4. Validation
```bash
# Vérifier le statut de soumission
npx eas submit:status

# Surveiller l'approbation
# iOS: App Store Connect
# Android: Play Console
```

## Maintenance

### Mise à jour des dépendances
```bash
# Mettre à jour EAS CLI
npm install -g eas-cli

# Vérifier la compatibilité
npx eas doctor
```

### Rotation des tokens
```bash
# Générer un nouveau token
# Via expo.dev/settings/access-tokens

# Mettre à jour .env.local
EXPO_TOKEN=<nouveau_token>
```

### Sauvegarde des certificats
```bash
# Exporter les certificats
npx eas credentials:export --output ./credentials.zip

# Importer les certificats
npx eas credentials:import ./credentials.zip
```

## Références

- [Documentation officielle EAS](https://docs.expo.dev/build/introduction/)
- [Gestion des certificats](https://docs.expo.dev/build/signing/)
- [Soumission aux stores](https://docs.expo.dev/submit/introduction/)
- [Limites de quota](https://expo.dev/pricing)