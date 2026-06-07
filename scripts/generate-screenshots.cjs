#!/usr/bin/env node

/**
 * Script de génération de captures d'écran pour les stores
 * 
 * Usage:
 * node scripts/generate-screenshots.cjs --platform ios --device iphone14-pro-max
 * node scripts/generate-screenshots.cjs --platform android --device pixel6
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const SCREENSHOT_DIR = path.join(__dirname, '../assets/screenshots');
const MANIFEST_PATH = path.join(SCREENSHOT_DIR, 'screenshots-manifest.json');

// Dimensions des captures d'écran pour les stores
const DEVICE_SPECS = {
  ios: {
    'iphone14-pro-max': {
      name: 'iPhone 14 Pro Max',
      resolution: '1290x2796',
      display: '6.7"',
      dpi: 458,
      count: 5,
      orientation: 'portrait'
    },
    'iphone8-plus': {
      name: 'iPhone 8 Plus',
      resolution: '1242x2208',
      display: '5.5"',
      dpi: 401,
      count: 5,
      orientation: 'portrait'
    }
  },
  android: {
    'pixel6': {
      name: 'Google Pixel 6',
      resolution: '1080x2400',
      display: '6.4"',
      dpi: 411,
      count: 2,
      orientation: 'portrait'
    },
    'tablet7': {
      name: '7" Tablet',
      resolution: '1600x900',
      display: '7"',
      dpi: 213,
      count: 2,
      orientation: 'landscape'
    }
  }
};

// Noms des écrans de l'application
const SCREENS = [
  {
    name: 'dashboard',
    title: 'Tableau de bord',
    description: 'Vue d\'ensemble des tâches et statistiques'
  },
  {
    name: 'tasks',
    title: 'Liste des tâches',
    description: 'Gestion complète des tâches avec filtres'
  },
  {
    name: 'contacts',
    title: 'Contacts',
    description: 'Répertoire des contacts et équipes'
  },
  {
    name: 'settings',
    title: 'Paramètres',
    description: 'Configuration de l\'application et préférences'
  },
  {
    name: 'login',
    title: 'Connexion',
    description: 'Page d\'authentification sécurisée'
  }
];

function createPlaceholderImage(resolution, text, outputPath) {
  const [width, height] = resolution.split('x').map(Number);
  const textColor = '#FFFFFF';
  const bgColor = '#4A6FA5';
  const borderColor = '#2C3E50';
  
  // Créer un SVG comme image placeholder
  const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="${bgColor}"/>
  <rect x="10" y="10" width="${width - 20}" height="${height - 20}" 
        fill="none" stroke="${borderColor}" stroke-width="2" rx="20"/>
  
  <!-- En-tête de l'application -->
  <rect x="20" y="20" width="${width - 40}" height="60" fill="${borderColor}" rx="10"/>
  <text x="${width/2}" y="55" font-family="Arial, sans-serif" font-size="24" 
        fill="${textColor}" text-anchor="middle" font-weight="bold">Mjoulia</text>
  
  <!-- Zone de contenu -->
  <rect x="40" y="100" width="${width - 80}" height="${height - 180}" fill="#34495E" rx="15"/>
  
  <!-- Titre de la capture -->
  <text x="${width/2}" y="150" font-family="Arial, sans-serif" font-size="32" 
        fill="${textColor}" text-anchor="middle" font-weight="bold">${text.title}</text>
  
  <!-- Description -->
  <text x="${width/2}" y="${height/2}" font-family="Arial, sans-serif" font-size="18" 
        fill="${textColor}" text-anchor="middle">${text.description}</text>
  
  <!-- Informations de résolution -->
  <text x="${width/2}" y="${height - 80}" font-family="Arial, sans-serif" font-size="14" 
        fill="${textColor}" text-anchor="middle">Résolution: ${resolution}</text>
  <text x="${width/2}" y="${height - 50}" font-family="Arial, sans-serif" font-size="14" 
        fill="${textColor}" text-anchor="middle">${text.device}</text>
  
  <!-- État de la capture -->
  <rect x="${width - 180}" y="${height - 120}" width="150" height="40" fill="#27AE60" rx="8"/>
  <text x="${width - 105}" y="${height - 95}" font-family="Arial, sans-serif" font-size="14" 
        fill="white" text-anchor="middle">CAPTURE REQUISE</text>
</svg>`;
  
  fs.writeFileSync(outputPath, svgContent);
  console.log(`✅ Placeholder créé: ${outputPath}`);
}

function generateManifest(platform, device, screens) {
  const manifest = {
    platform,
    device,
    generatedAt: new Date().toISOString(),
    specs: DEVICE_SPECS[platform][device],
    screenshots: screens.map(screen => ({
      name: screen.name,
      title: screen.title,
      path: screen.path,
      resolution: screen.resolution,
      device: screen.device,
      timestamp: screen.timestamp
    }))
  };
  
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  console.log(`✅ Manifest créé: ${MANIFEST_PATH}`);
}

function generateScreenshots(platform, device) {
  const specs = DEVICE_SPECS[platform][device];
  if (!specs) {
    console.error(`❌ Appareil ${device} non supporté pour ${platform}`);
    process.exit(1);
  }
  
  const platformDir = path.join(SCREENSHOT_DIR, platform);
  const deviceDir = path.join(platformDir, device);
  
  if (!fs.existsSync(deviceDir)) {
    fs.mkdirSync(deviceDir, { recursive: true });
  }
  
  const screens = [];
  const screenCount = Math.min(specs.count, SCREENS.length);
  
  console.log(`\n🎨 Génération des captures pour ${specs.name} (${specs.resolution})...`);
  
  for (let i = 0; i < screenCount; i++) {
    const screen = SCREENS[i];
    const filename = `${screen.name}-${device}-${Date.now()}.svg`;
    const outputPath = path.join(deviceDir, filename);
    
    createPlaceholderImage(
      specs.resolution,
      {
        title: screen.title,
        description: screen.description,
        device: specs.name
      },
      outputPath
    );
    
    screens.push({
      name: screen.name,
      title: screen.title,
      path: `assets/screenshots/${platform}/${device}/${filename}`,
      resolution: specs.resolution,
      device: specs.name,
      timestamp: new Date().toISOString()
    });
  }
  
  // Générer le manifest
  generateManifest(platform, device, screens);
  
  console.log(`\n✅ ${screenCount} captures générées pour ${specs.name}`);
  console.log(`📁 Emplacement: ${deviceDir}`);
}

function generateAllScreenshots() {
  console.log('🚀 Génération de toutes les captures d\'écran requises...\n');
  
  // iOS
  generateScreenshots('ios', 'iphone14-pro-max');
  generateScreenshots('ios', 'iphone8-plus');
  
  // Android
  generateScreenshots('android', 'pixel6');
  generateScreenshots('android', 'tablet7');
  
  console.log('\n🎉 Toutes les captures ont été générées !');
  console.log('\n📋 Récapitulatif des captures créées:');
  console.log('  iOS:');
  console.log('    • iPhone 14 Pro Max (1290x2796): 5 captures');
  console.log('    • iPhone 8 Plus (1242x2208): 5 captures');
  console.log('  Android:');
  console.log('    • Pixel 6 (1080x2400): 2 captures');
  console.log('    • 7" Tablet (1600x900): 2 captures');
  console.log(`\n📄 Manifest: ${MANIFEST_PATH}`);
}

// Gestion des arguments
const args = process.argv.slice(2);
const platformArg = args.includes('--platform') ? args[args.indexOf('--platform') + 1] : null;
const deviceArg = args.includes('--device') ? args[args.indexOf('--device') + 1] : null;
const allArg = args.includes('--all');

if (allArg) {
  generateAllScreenshots();
} else if (platformArg && deviceArg) {
  generateScreenshots(platformArg, deviceArg);
} else {
  console.log(`
Usage:
  node scripts/generate-screenshots.cjs --all
  node scripts/generate-screenshots.cjs --platform ios --device iphone14-pro-max
  node scripts/generate-screenshots.cjs --platform android --device pixel6

Options:
  --all                Générer toutes les captures requises
  --platform <ios|android>  Plateforme cible
  --device <device>    Appareil spécifique

Appareils supportés:
  iOS: iphone14-pro-max, iphone8-plus
  Android: pixel6, tablet7

Exigences des stores:
  • iOS: 10 captures (5 par format)
  • Android: 4 captures (2 par format)
`);
}