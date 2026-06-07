# Configuration des tests E2E avec Detox

## Prérequis

### Environnement de développement
- Node.js 18+
- npm ou yarn
- iOS: Xcode 15+ (pour les tests sur simulateur iOS)
- Android: Android Studio (pour les tests sur émulateur Android)
- Java JDK 11+

### Émulateurs/Simulateurs
- iOS: iPhone 15 simulator (iOS 17+)
- Android: Pixel 4 API 34 (ou équivalent)

## Installation

```bash
# Installer les dépendances Detox
npm install detox@20.25.3 @testing-library/react-native@14.0.0 jest-circus@29.7.0 --save-dev

# Pour iOS (macOS uniquement)
brew tap wix/brew
brew install applesimutils

# Pour Android
# Assurez-vous que ANDROID_HOME est configuré
```

## Configuration

### Fichiers de configuration principaux

1. **detox.config.js** - Configuration principale de Detox
2. **jest.config.e2e.js** - Configuration Jest pour les tests E2E
3. **package.json** - Scripts d'exécution

### Scripts disponibles

Ajouter ces scripts à votre `package.json`:

```json
{
  "scripts": {
    "e2e:ios": "detox test -c ios.sim.debug",
    "e2e:android": "detox test -c android.emu.debug",
    "e2e:build:ios": "detox build -c ios.sim.debug",
    "e2e:build:android": "detox build -c android.emu.debug",
    "e2e:clean": "detox clean-framework-cache && detox build-framework-cache"
  }
}
```

## Structure des tests

```
e2e/
├── onboarding.e2e.js      # Tests flux onboarding
├── dashboard.e2e.js       # Tests navigation dashboard
├── tasks.e2e.js           # Tests gestion tâches
├── contacts.e2e.js        # Tests gestion contacts
└── theme.e2e.js           # Tests dark/light mode
```

## Exécution des tests

### iOS Simulator
```bash
# Lancer le simulateur iPhone 15
xcrun simctl boot "iPhone 15"

# Exécuter les tests
npm run e2e:ios
```

### Android Emulator
```bash
# Démarrer l'émulateur Pixel 4
emulator -avd Pixel_4_API_34

# Exécuter les tests
npm run e2e:android
```

## Développement de tests

### Bonnes pratiques

1. **ID uniques**: Utiliser `testID` dans les composants React Native
   ```jsx
   <TextInput testID="emailInput" />
   ```

2. **Sélecteurs**: Préférer `by.id()` aux sélecteurs textuels
3. **Attentes**: Utiliser `await` pour toutes les interactions
4. **Setup/Teardown**: Nettoyer l'état entre les tests

### Exemple de test

```javascript
describe('Feature', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  it('should do something', async () => {
    await element(by.id('button')).tap();
    await expect(element(by.text('Success'))).toBeVisible();
  });
});
```

## Intégration CI/CD

### GitHub Actions
Voir `MJO-24` pour la configuration complète CI/CD.

### Variables d'environnement
- `DETOX_CONFIGURATION`: Configuration à utiliser (ios.sim.debug, android.emu.debug)
- `DETOX_FORCE_ADB_INSTALL`: Forcer l'installation APK sur Android

## Dépannage

### Problèmes courants

1. **Simulateur non disponible**
   ```bash
   xcrun simctl list devices
   xcrun simctl boot "iPhone 15"
   ```

2. **Émulateur Android lent**
   ```bash
   # Utiliser l'émulateur avec hardware acceleration
   emulator -avd Pixel_4_API_34 -gpu host
   ```

3. **Build iOS échoue**
   ```bash
   cd ios && pod install --repo-update
   ```

4. **Tests timeout**
   - Augmenter `testTimeout` dans `jest.config.e2e.js`
   - Vérifier que l'application se lance correctement

### Logs détaillés
```bash
# Mode verbose
detox test -c ios.sim.debug --loglevel verbose

# Logs d'appareil
detox test -c android.emu.debug --record-logs all
```

## Références

- [Documentation Detox](https://wix.github.io/Detox/)
- [React Native Testing](https://reactnative.dev/docs/testing-overview)
- [Expo + Detox](https://docs.expo.dev/guides/testing-with-detox/)

## Support

Pour les problèmes techniques, créer une issue avec:
1. Configuration utilisée
2. Logs d'erreur complets
3. Steps to reproduce
4. Environnement (OS, versions)