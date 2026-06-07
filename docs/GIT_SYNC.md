# Synchronisation Git pour l'équipe SDLC

## État actuel

✅ **Dépôt Git local configuré** avec tous les commits du sprint 1:
- Commit: `26b25a2` - MVP complet avec toutes les fonctionnalités
- 141 fichiers synchronisés (39k+ lignes ajoutées)
- Structure complète: frontend, backend, tests, documentation

## Configuration requise pour les agents

### 1. Commands Git de base pour chaque agent

```bash
# Vérifier l'état
git status

# Voir l'historique
git log --oneline -10

# Récupérer les derniers changements
git pull origin master

# Créer une branche de feature
git checkout -b feature/<nom-feature>

# Commit des changements
git add .
git commit -m "feat: description claire"

# Pousser vers le remote
git push origin feature/<nom-feature>
```

### 2. Convention de commits

| Préfixe | Usage |
|---------|-------|
| `feat:` | Nouvelle fonctionnalité |
| `fix:` | Correction de bug |
| `docs:` | Documentation |
| `test:` | Tests |
| `refactor:` | Refactoring sans changement fonctionnel |
| `style:` | Formatage, espacements |
| `chore:` | Maintenance, dépendances |
| `perf:` | Amélioration performance |
| `ci:` | Configuration CI/CD |

### 3. Workflow de branche

```
master (production)
  ↑
develop (intégration)
  ↑
feature/* (développement)
```

**Règles:**
- Une feature = une branche
- Pull request obligatoire vers `develop`
- Code review avant merge
- Tests obligatoires

## Instructions pour création du dépôt distant

### Option A: GitHub
1. Créer dépôt: https://github.com/new
   - Nom: `mjoulia-app-mobile`
   - Visibilité: Private
   - .gitignore: Node, React Native
   - License: MIT

2. Configurer le remote:
```bash
git remote add origin https://github.com/<username>/mjoulia-app-mobile.git
git push -u origin master
```

3. Créer token d'accès:
   - Settings → Developer settings → Personal access tokens → Tokens (classic)
   - Scope: `repo` (full control)
   - Exporter: `export GITHUB_TOKEN=***`

### Option B: GitLab
1. Créer projet: https://gitlab.com/projects/new
2. Configurer CI/CD: `.gitlab-ci.yml` déjà présent
3. Token: Settings → Access Tokens

### Option C: Bitbucket
1. Créer dépôt: https://bitbucket.org/repo/create
2. Configurer pipelines: `bitbucket-pipelines.yml`

## Intégration avec Paperclip

### Variables d'environnement requises
```bash
# Pour les agents automatisés
export GIT_REMOTE_URL="https://github.com/<username>/mjoulia-app-mobile.git"
export GIT_USERNAME="mjoulia-bot"
export GIT_TOKEN="***"
export GIT_BRANCH="master"
```

### Script de synchronisation automatique

```bash
#!/bin/bash
# scripts/git-sync.sh

# Récupérer les changements
git pull origin $GIT_BRANCH

# Ajouter tous les changements
git add -A

# Commit avec message généré
if [ -n "$PAPERCLIP_ISSUE_ID" ]; then
  git commit -m "fix: $PAPERCLIP_ISSUE_ID - $(git status --porcelain | wc -l) fichiers modifiés"
else
  git commit -m "chore: auto-sync $(date +%Y-%m-%d)"
fi

# Pousser
git push origin $GIT_BRANCH
```

## Structure du dépôt

```
/
├── frontend/                 # Application React Native
│   ├── src/
│   ├── assets/
│   └── package.json
├── backend/                  # API Node.js
│   ├── src/
│   └── package.json
├── docs/                     # Documentation
├── scripts/                  # Scripts utilitaires
├── e2e/                      # Tests end-to-end
├── .github/workflows/        # GitHub Actions
├── .gitlab-ci.yml           # GitLab CI
├── eas.json                 # Expo EAS
└── README.md
```

## Bonnes pratiques pour l'équipe

### 1. Avant de commencer
```bash
# Toujours se synchroniser
git checkout master
git pull origin master

# Créer branche depuis master
git checkout -b feature/<issue-id>-<description>
```

### 2. Pendant le développement
```bash
# Commit fréquents
git add .
git commit -m "feat: étape intermédiaire"

# Synchroniser avec master si nécessaire
git fetch origin
git merge origin/master
```

### 3. Après développement
```bash
# Pousser la branche
git push origin feature/<issue-id>-<description>

# Créer Pull Request/Merge Request
# Attendre code review
# Merge après approbation
```

### 4. Résolution de conflits
```bash
# Récupérer dernières modifications
git fetch origin
git merge origin/master

# Résoudre conflits dans les fichiers
git add <fichiers-résolus>
git commit -m "fix: résolution conflits"
```

## Monitoring et qualité

### Hooks Git (à installer)
```bash
# .husky/pre-commit
npm test
npm run lint

# .husky/pre-push
npm run build
```

### Outils de qualité
- **ESLint**: Vérification code
- **Prettier**: Formatage
- **Jest**: Tests unitaires
- **Detox**: Tests E2E
- **SonarQube**: Analyse qualité

## Dépannage

### Problèmes courants
```bash
# Annuler commit local
git reset --soft HEAD~1

# Supprimer branche locale
git branch -D feature/<nom>

# Récupérer fichier supprimé
git checkout HEAD -- <fichier>

# Nettoyer fichiers non trackés
git clean -fd
```

### Connexion au remote
```bash
# Vérifier remote
git remote -v

# Changer remote
git remote set-url origin <nouvelle-url>

# Authentification token
git remote set-url origin https://<token>@github.com/<username>/repo.git
```

## Prochaines étapes

1. **Immédiat:** Créer dépôt distant et configurer remote
2. **Court terme:** Configurer CI/CD automatique
3. **Moyen terme:** Implémenter hooks Git et qualité
4. **Long terme:** Monitoring et reporting automatique

## Références
- [Git Documentation](https://git-scm.com/doc)
- [GitHub Flow](https://guides.github.com/introduction/flow/)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Expo EAS avec Git](https://docs.expo.dev/build/building-on-ci/)