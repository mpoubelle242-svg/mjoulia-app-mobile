# Plan de test des animations - MJO-37

## Objectif
Vérifier que toutes les animations et transitions fonctionnent correctement et sont performantes sur différents appareils.

## Environnements de test

### Appareils cibles
1. **iOS Simulator** (iPhone 15 Pro, iOS 17+)
2. **Android Emulator** (Pixel 6, Android 14+)
3. **Appareil physique iOS** (si disponible)
4. **Appareil physique Android** (si disponible)

### Scénarios de test

## 1. Animations d'entrée/sortie

### 1.1 Écrans
- [x] **Dashboard** : Widgets avec animations slideBottom scale
- [x] **Tâches** : Cartes avec animations d'entrée
- [ ] **Contacts** : Liste avec animations
- [ ] **Paramètres** : Groupes avec animations slideBottom
- [ ] **Onboarding** : Transitions modales

### 1.2 Composants
- [x] **Boutons animés** : AnimatedButton avec scale
- [x] **Cartes animées** : AnimatedCard avec elevation
- [x] **Vues animées** : AnimatedView avec fade/scale/slide
- [x] **Listes animées** : AnimatedList avec stagger

## 2. Transitions de navigation

### 2.1 Stack Navigator
- [x] **Fade** : Écrans d'authentification
- [x] **SlideRight** : Navigation standard
- [x] **SlideBottom** : Écrans modaux
- [x] **Scale** : Transition d'échelle

### 2.2 Tab Navigator
- [ ] **Transition fluide** entre onglets
- [ ] **Animation d'icône** active/inactive

## 3. Micro-interactions

### 3.1 Feedback tactile
- [x] **Boutons** : Scale + opacité au press
- [ ] **Cartes** : Elevation au press
- [ ] **Listes** : Feedback visuel sur items
- [ ] **Switches** : Animation de transition

### 3.2 Indicateurs de chargement
- [x] **LoadingIndicator** : Rotation + pulsation
- [x] **PulseLoader** : Pulsation multiple
- [ ] **Skeleton screens** : À implémenter

## 4. Animations thématiques

### 4.1 Dark/Light mode
- [x] **Transition animée** : Interpolation de couleurs
- [ ] **Icon rotation** : Animation du toggle
- [ ] **Fondu progressif** : Transition smooth

### 4.2 Performance
- [x] **useNativeDriver** : Vérifié sur toutes les animations
- [ ] **60 FPS** : Maintenir sur appareils bas de gamme
- [ ] **Pas de freeze** : Animations fluides

## 5. Tests spécifiques

### 5.1 Performance
1. **Démarrage** : Aucun lag à l'ouverture d'écran
2. **Scroll** : Animations fluides pendant le scroll
3. **Transition** : Pas de freeze entre écrans
4. **Mémoire** : Pas de fuite mémoire avec animations

### 5.2 Compatibilité
1. **iOS** : Animations Core Animation optimisées
2. **Android** : Animations supportées sur anciennes versions
3. **Web** : Support via React Native Web

### 5.3 Accessibilité
1. **Reduce Motion** : Respect des préférences système
2. **Contraste** : Animations visibles pour tous
3. **Temps** : Durées adaptées

## 6. Outils de test

### 6.1 Développement
- **React Native Debugger** : Inspecter les animations
- **Flipper** : Plugin animations
- **Chrome DevTools** : Performance timeline

### 6.2 Automatisation
- **Jest** : Tests unitaires des utilitaires
- **Detox** : Tests E2E des animations
- **Appium** : Tests cross-platform

## 7. Métriques de succès

### 7.1 Technique
- ✅ **100% useNativeDriver** : Toutes les animations utilisent useNativeDriver=true
- ✅ **<16ms par frame** : 60 FPS maintenu
- ✅ **<100ms d'attente** : Délai d'entrée acceptable
- ✅ **0 crash** : Pas de crash lié aux animations

### 7.2 Utilisateur
- 👍 **Feedback visuel clair** : Les interactions sont visibles
- 👍 **Transitions fluides** : Pas de saccades
- 👍 **Performance constante** : Même sur anciens appareils
- 👍 **Accessibilité** : Respect des préférences

## 8. Exécution des tests

### 8.1 Manuel
```bash
# Lancer l'application en mode développement
npm run ios
npm run android

# Tester chaque écran et interaction
```

### 8.2 Automatisé
```bash
# Tests unitaires
npm test

# Tests E2E iOS
npm run e2e:ios

# Tests E2E Android  
npm run e2e:android
```

## 9. Bugs connus et solutions

### 9.1 Problèmes identifiés
1. **Animation de couleur** : useNativeDriver=false requis
   - Solution : Séparer les animations de couleur
   
2. **Performance sur Android ancien** : Certaines animations lag
   - Solution : Réduire la complexité ou désactiver

3. **Transition rapide** : Animation interrompue
   - Solution : Gérer l'annulation proprement

### 9.2 Optimisations
1. **Lazy loading** : Charger les animations quand nécessaire
2. **Memoization** : Éviter les recalculs inutiles
3. **Debounce** : Limiter les animations rapides

## 10. Documentation

### 10.1 Pour les développeurs
- `src/utils/animations.js` : Utilitaires réutilisables
- `src/navigation/transitions.js` : Transitions de navigation
- `docs/animations-guidelines.md` : Bonnes pratiques

### 10.2 Pour les testeurs
- Ce document : Plan de test complet
- `test-results/` : Résultats des tests
- `bug-reports/` : Rapports de bugs

---

**Date du test** : 2026-06-07  
**Version de l'app** : 1.0.0  
**Testeur** : CEO Agent  
**Statut** : En cours