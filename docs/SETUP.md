# Setup du projet React Native

## Prérequis
- Node.js v18+
- npm ou yarn
- Expo CLI installé globalement (`npm install -g expo-cli`)

## Installation
```bash
npm install
```

## Lancement
- **iOS** : `npm run ios`
- **Android** : `npm run android`
- **Web** : `npm run web`
- **Développement** : `npm start`

## Linting et formatage
- `npm run lint` : Vérification ESLint
- `npm run format` : Formatage Prettier
- Les hooks Git exécutent automatiquement lint et format avant chaque commit.

## Structure du projet
```
.
├── App.js                 # Point d'entrée
├── design-system/         # Système de design (MJO-23)
│   ├── colors.js
│   ├── typography.js
│   ├── spacing.js
│   └── index.js
├── navigation/           # Configuration React Navigation
├── screens/              # Écrans de l'application
├── components/           # Composants réutilisables
└── docs/                 # Documentation
```

## Intégration CI/CD
Le projet est prêt pour l'intégration avec la CI/CD configurée dans MJO-24.
Le dépôt Git contient déjà la configuration pour les builds iOS/Android via Expo.