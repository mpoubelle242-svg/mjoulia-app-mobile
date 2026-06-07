# Guide de tests et déploiement

## Tests unitaires

### Configuration Jest
Le projet utilise Jest avec le preset `jest-expo`. Configuration dans `jest.config.cjs`.

**Dépendances installées:**
- jest@30.4.2 (conflit avec jest-expo qui attend 27-29)
- jest-expo@56.0.4
- @testing-library/react-native@14.0.0
- @testing-library/jest-native@5.4.3
- react-test-renderer@19.2.7
- @react-native/jest-preset@0.85.3

**Problème connu:** Conflit de version Jest. Solution en cours d'investigation.

### Structure des tests
```
src/
├── __tests__/
│   ├── Button.test.js    # Tests du composant Button
│   ├── Component.test.js
│   └── utils.test.js
```

### Exécution des tests
```bash
npm test                    # Tous les tests
npm test -- --coverage     # Avec couverture
npm run test:watch         # Mode watch
```

### Coverage minimum
- Branches: 70%
- Functions: 70%
- Lines: 70%
- Statements: 70%

## Tests E2E

### Options évaluées
1. **Detox** (recommandé par Expo)
   - Avantages: Intégration React Native native, support iOS/Android
   - Inconvénients: Configuration complexe, nécessite builds natifs
   - Documentation: https://wix.github.io/Detox

2. **Appium**
   - Avantages: Support multi-plateforme, standard industriel
   - Inconvénients: Plus lent, configuration verbeuse

**Recommandation:** Démarrer avec Detox pour meilleure intégration React Native.

### Configuration Detox (à faire)
```bash
npm install --save-dev detox
npx detox init
```

## Déploiement

### Expo Application Services (EAS)
EAS permet de générer des builds iOS/Android sans machine Mac pour iOS.

**Configuration:**
1. Créer compte sur https://expo.dev
2. Installer EAS CLI: `npm install -g eas-cli`
3. Authentifier: `eas login`
4. Configurer `eas.json`

**Builds:**
- Développement: `eas build --platform ios --profile development`
- Production: `eas build --platform ios --profile production`

### Métadonnées stores

#### iOS (TestFlight/App Store)
- Icônes: 1024x1024 PNG
- Captures d'écran: 6.5" (iPhone 14 Pro Max) et 5.5" (iPhone 8 Plus)
- Description: Français et anglais
- Mots-clés: productivité, créateurs, indépendants, gestion

#### Android (Play Console)
- Icône adaptive: foreground/background/monochrome
- Captures d'écran: 16:9 et 9:16
- Description courte (80 caractères) et longue
- Catégorie: Productivité

### Automatisation CI/CD
Intégration avec MJO-24 (infrastructure CI/CD).

**Pipeline de déploiement:**
1. Tests unitaires
2. Tests E2E sur émulateurs
3. Build staging avec EAS
4. Déploiement TestFlight/Play Console interne
5. Notification équipe

## Documentation release

### Checklist pré-release
- [ ] Tests unitaires passent
- [ ] Tests E2E passent
- [ ] Coverage >70%
- [ ] Build iOS/Android réussis
- [ ] Métadonnées à jour
- [ ] Changelog rempli
- [ ] Backup base de données

### Rollback procédure
1. Identifier version précédente stable
2. Rebuild avec tag git
3. Soumettre à stores
4. Notifier utilisateurs si nécessaire

### Monitoring post-release
- Crash reports (Sentry/Expo)
- Analytics usage
- Store reviews
- Performance metrics

## Troubleshooting

### Problèmes Jest
```
Error: this._moduleMocker.clearMocksOnScope is not a function
```
Solution: Downgrader Jest à version 29.x compatible avec jest-expo.

### Problèmes EAS Build
- Vérifier quotas Expo
- Valider certificats iOS
- Configurer secrets environnement

### Problèmes stores
- Rejet Apple: vérifier guidelines
- Rejet Google: vérifier content policy
- Temps de review: 24-48h