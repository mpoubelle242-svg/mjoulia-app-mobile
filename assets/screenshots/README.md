# Captures d'écran pour les stores

Ce dossier contient les captures d'écran requises pour la soumission de l'application aux stores iOS App Store et Google Play Console.

## Structure

```
assets/screenshots/
├── ios/
│   ├── iphone14-pro-max/        # iPhone 14 Pro Max (1290x2796)
│   │   ├── dashboard-*.svg
│   │   ├── tasks-*.svg
│   │   ├── contacts-*.svg
│   │   ├── settings-*.svg
│   │   └── login-*.svg
│   └── iphone8-plus/            # iPhone 8 Plus (1242x2208)
│       ├── dashboard-*.svg
│       ├── tasks-*.svg
│       ├── contacts-*.svg
│       ├── settings-*.svg
│       └── login-*.svg
├── android/
│   ├── pixel6/                  # Google Pixel 6 (1080x2400)
│   │   ├── dashboard-*.svg
│   │   └── tasks-*.svg
│   └── tablet7/                 # 7" Tablet (1600x900)
│       ├── dashboard-*.svg
│       └── tasks-*.svg
├── screenshots-manifest.json     # Manifest principal
└── README.md                    # Ce fichier
```

## Spécifications des captures

### iOS App Store
- **iPhone 14 Pro Max (6.7")** : 1290x2796 pixels, 5 captures
- **iPhone 8 Plus (5.5")** : 1242x2208 pixels, 5 captures
- **Total iOS** : 10 captures

### Google Play Console
- **Pixel 6 (6.4")** : 1080x2400 pixels, 2 captures (portrait)
- **7" Tablet** : 1600x900 pixels, 2 captures (landscape)
- **Total Android** : 4 captures

## Écrans capturés

### iOS (tous les écrans)
1. **Dashboard** - Tableau de bord
2. **Tasks** - Liste des tâches
3. **Contacts** - Répertoire des contacts
4. **Settings** - Paramètres
5. **Login** - Connexion

### Android (écrans principaux)
1. **Dashboard** - Tableau de bord
2. **Tasks** - Liste des tâches

## Format des fichiers

Les captures sont actuellement au format **SVG** (Scalable Vector Graphics) comme placeholders. Pour la soumission aux stores, ces fichiers doivent être convertis en **PNG** avec les caractéristiques suivantes :

- **Compression** : PNG 24-bit avec transparence
- **Débit** : Optimisé pour le web
- **Métadonnées** : Inclure les informations EXIF de résolution
- **Taille** : Respecter exactement les dimensions requises

## Instructions de conversion

Pour convertir les SVG en PNG :

```bash
# Installer ImageMagick (si nécessaire)
# sudo apt-get install imagemagick

# Convertir tous les SVG en PNG
find assets/screenshots -name "*.svg" -exec sh -c '
  for svg; do
    png="${svg%.svg}.png"
    echo "Converting $svg to $png"
    convert "$svg" "$png"
  done
' _ {} +
```

## Vérification des exigences

### Apple App Store
- ✅ 10 captures d'écran (5 par format)
- ✅ Résolutions correctes (1290x2796, 1242x2208)
- ✅ Format portrait uniquement
- ❌ Conversion PNG requise

### Google Play Console
- ✅ 4 captures d'écran (2 par format)
- ✅ Résolutions correctes (1080x2400, 1600x900)
- ✅ Formats portrait et landscape
- ❌ Conversion PNG requise

## Prochaines étapes

1. **Conversion en PNG** - Convertir les SVG en PNG pour soumission
2. **Optimisation** - Compresser les images sans perte de qualité
3. **Vérification** - S'assurer que toutes les captures respectent les guidelines
4. **Soumission** - Ajouter aux métadonnées de l'application

## Scripts disponibles

- `scripts/generate-screenshots.cjs` : Génère des placeholders SVG
- À créer : Script de conversion SVG → PNG
- À créer : Script de vérification des dimensions

## Notes importantes

- Les captures doivent montrer l'application réelle en fonctionnement
- Éviter les barres d'état simulées dans les images
- S'assurer que le texte est lisible
- Vérifier les couleurs et le contraste
- Suivre les guidelines de contenu des stores

## Références

- [Apple App Store Screenshot Guidelines](https://developer.apple.com/app-store/product-page/)
- [Google Play Console Screenshot Requirements](https://support.google.com/googleplay/android-developer/answer/9866151)
- [Expo Screenshot Documentation](https://docs.expo.dev/distribution/app-stores/#screenshots)