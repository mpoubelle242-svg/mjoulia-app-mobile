# Plan de tests et déploiement - État actuel

## Problème identifié: Conflit de versions Jest/React

### Situation actuelle
- Projet utilise React 19.2.3 et React Native 0.85.3
- `jest-expo@56.0.4` requiert Jest 27-29, mais installe Jest 30.4.2
- `react-test-renderer@^18.0.0` incompatible avec React 19
- `@testing-library/react-native@12.9.0` incompatible avec React 19

### Solutions possibles

#### Option 1: Downgrader React à 18.x
**Avantages:**
- Compatibilité avec `react-test-renderer` et `@testing-library/react-native`
- Supporté par `jest-expo`

**Inconvénients:**
- Perte des fonctionnalités React 19
- Risque d'incompatibilité avec d'autres dépendances

#### Option 2: Trouver alternatives de test compatibles React 19
**À explorer:**
- `@testing-library/react-native@14.0.0` (déjà installé, mais nécessite react-test-renderer compatible)
- Utiliser `jest-expo` sans `react-test-renderer`
- Tests avec `react-native-testing-library` moderne

#### Option 3: Tests sans Jest
**Alternatives:**
- Tests E2E uniquement avec Detox
- Tests unitaires avec autre framework (Vitest?)
- Tests manuels jusqu'à résolution

## Recommandation immédiate

**Priorité 1:** Configurer tests E2E avec Detox (indépendant de Jest)
**Priorité 2:** Configurer builds Expo EAS
**Priorité 3:** Revisiter tests unitaires après MVP

## Plan d'action détaillé

### Phase 1: Tests E2E avec Detox (1 jour)
1. Installer Detox et dépendances
2. Configurer émulateurs iOS/Android
3. Écrire tests E2E pour flux principaux:
   - Onboarding
   - Création tâche
   - Navigation dashboard
   - Dark/light mode toggle

### Phase 2: Builds Expo EAS (1 jour)
1. Installer EAS CLI
2. Configurer `eas.json`
3. Générer builds développement
4. Préparer builds production

### Phase 3: Métadonnées stores (0.5 jour)
1. Créer assets icônes
2. Captures d'écran
3. Descriptions français/anglais
4. Mots-clés

### Phase 4: Intégration CI/CD (0.5 jour)
1. Intégrer avec MJO-24
2. Pipeline automatisé
3. Notifications

## Prochaines étapes immédiates

1. **Installer Detox:**
   ```bash
   npm install --save-dev detox @config/detox-cli
   npx detox init
   ```

2. **Configurer EAS:**
   ```bash
   npm install -g eas-cli
   eas login
   eas build:configure
   ```

3. **Créer issues enfants pour:**
   - MJO-32-1: Résolution conflit Jest
   - MJO-32-2: Tests E2E Detox
   - MJO-32-3: Builds Expo EAS
   - MJO-32-4: Métadonnées stores

## Risques et mitigation

| Risque | Impact | Probabilité | Mitigation |
|--------|--------|-------------|------------|
| Conflit versions Jest | Haut | Élevée | Déléguer à expert React Native |
| Problèmes build EAS | Moyen | Moyenne | Documentation Expo, support communautaire |
| Rejet stores | Moyen | Faible | Suivre guidelines Apple/Google |
| Tests E2E flaky | Bas | Élevée | Retries, monitoring |

## Livrables attendus

1. ✅ Documentation testing (TESTING.md)
2. 🔄 Plan détaillé (ce document)
3. ⏳ Configuration Detox
4. ⏳ Configuration EAS
5. ⏳ Pipeline CI/CD
6. ⏳ Builds iOS/Android

## Décision requise

**Question:** Doit-on continuer avec React 19 et trouver une solution de test alternative, ou downgrader à React 18 pour compatibilité Jest?

**Recommandation:** Continuer avec React 19 et:
1. Prioriser tests E2E Detox (indépendants de Jest)
2. Chercher solution tests unitaires compatibles React 19
3. Si blocage persiste, créer issue dédiée pour résolution technique

---

*Document créé: 2026-06-07*
*Dernière mise à jour: 2026-06-07*