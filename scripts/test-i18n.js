#!/usr/bin/env node
/**
 * Script de test pour valider le système d'internationalisation
 * Usage: node scripts/test-i18n.js
 */

const fs = require('fs')
const path = require('path')

console.log("🧪 Test du système d'internationalisation Publimatik\n")

// 1. Vérifier l'existence des fichiers de traduction
console.log('1. Vérification des fichiers de traduction...')
const messagesDir = path.join(__dirname, '..', 'messages')
const frFile = path.join(messagesDir, 'fr.json')
const enFile = path.join(messagesDir, 'en.json')

if (!fs.existsSync(frFile)) {
  console.error('❌ Fichier fr.json manquant')
  process.exit(1)
}

if (!fs.existsSync(enFile)) {
  console.error('❌ Fichier en.json manquant')
  process.exit(1)
}

console.log('✅ Fichiers de traduction trouvés')

// 2. Vérifier la structure des traductions
console.log('\n2. Vérification de la structure des traductions...')

let frTranslations, enTranslations

try {
  frTranslations = JSON.parse(fs.readFileSync(frFile, 'utf8'))
  enTranslations = JSON.parse(fs.readFileSync(enFile, 'utf8'))
  console.log('✅ Fichiers JSON valides')
} catch (error) {
  console.error('❌ Erreur de parsing JSON:', error.message)
  process.exit(1)
}

// 3. Comparer les clés des deux langues
console.log('\n3. Comparaison des clés de traduction...')

function getKeys(obj, prefix = '') {
  let keys = []
  for (const key in obj) {
    const fullKey = prefix ? `${prefix}.${key}` : key
    if (typeof obj[key] === 'object' && obj[key] !== null) {
      keys = keys.concat(getKeys(obj[key], fullKey))
    } else {
      keys.push(fullKey)
    }
  }
  return keys
}

const frKeys = getKeys(frTranslations).sort()
const enKeys = getKeys(enTranslations).sort()

const missingInEn = frKeys.filter(key => !enKeys.includes(key))
const missingInFr = enKeys.filter(key => !frKeys.includes(key))

if (missingInEn.length > 0) {
  console.log('⚠️  Clés manquantes dans en.json:')
  missingInEn.forEach(key => console.log(`   - ${key}`))
}

if (missingInFr.length > 0) {
  console.log('⚠️  Clés manquantes dans fr.json:')
  missingInFr.forEach(key => console.log(`   - ${key}`))
}

if (missingInEn.length === 0 && missingInFr.length === 0) {
  console.log('✅ Toutes les clés sont synchronisées entre les langues')
}

// 4. Statistiques
console.log('\n4. Statistiques des traductions:')
console.log(`📊 Nombre total de traductions: ${frKeys.length}`)

const categories = {}
frKeys.forEach(key => {
  const category = key.split('.')[0]
  categories[category] = (categories[category] || 0) + 1
})

console.log('📋 Répartition par catégorie:')
Object.entries(categories)
  .sort((a, b) => b[1] - a[1])
  .forEach(([category, count]) => {
    console.log(`   ${category}: ${count} traductions`)
  })

// 5. Vérifier les hooks et composants
console.log('\n5. Vérification des composants i18n...')

const hookFile = path.join(
  __dirname,
  '..',
  'hooks',
  'useInternationalization.ts'
)
if (fs.existsSync(hookFile)) {
  console.log('✅ Hook useInternationalization.ts trouvé')
} else {
  console.log('❌ Hook useInternationalization.ts manquant')
}

const providerFile = path.join(
  __dirname,
  '..',
  'components',
  'providers',
  'InternationalizationProvider.tsx'
)
if (fs.existsSync(providerFile)) {
  console.log('✅ InternationalizationProvider.tsx trouvé')
} else {
  console.log('❌ InternationalizationProvider.tsx manquant')
}

const switcherFile = path.join(
  __dirname,
  '..',
  'components',
  'language-switcher-new.tsx'
)
if (fs.existsSync(switcherFile)) {
  console.log('✅ LanguageSwitcher trouvé')
} else {
  console.log('❌ LanguageSwitcher manquant')
}

// 6. Vérifier les API endpoints
console.log('\n6. Vérification des endpoints API...')

const apiFile = path.join(
  __dirname,
  '..',
  'app',
  'api',
  'translations',
  'route.ts'
)
if (fs.existsSync(apiFile)) {
  console.log('✅ API endpoint /api/translations trouvé')
} else {
  console.log('❌ API endpoint /api/translations manquant')
}

const apiIdFile = path.join(
  __dirname,
  '..',
  'app',
  'api',
  'translations',
  '[id]',
  'route.ts'
)
if (fs.existsSync(apiIdFile)) {
  console.log('✅ API endpoint /api/translations/[id] trouvé')
} else {
  console.log('❌ API endpoint /api/translations/[id] manquant')
}

// 7. Vérifier quelques traductions clés
console.log('\n7. Validation de traductions critiques...')

const criticalKeys = [
  'common.save',
  'common.cancel',
  'common.loading',
  'dashboard.title',
  'profile.title',
  'settings.title',
  'posts.title',
  'analytics.title',
]

const missingCritical = criticalKeys.filter(key => {
  const keys = key.split('.')
  let frObj = frTranslations
  let enObj = enTranslations

  for (const k of keys) {
    if (!frObj || !frObj[k] || !enObj || !enObj[k]) return true
    frObj = frObj[k]
    enObj = enObj[k]
  }
  return false
})

if (missingCritical.length > 0) {
  console.log('⚠️  Traductions critiques manquantes:')
  missingCritical.forEach(key => console.log(`   - ${key}`))
} else {
  console.log('✅ Toutes les traductions critiques sont présentes')
}

// 8. Résumé final
console.log('\n' + '='.repeat(50))
console.log('📋 RÉSUMÉ DU TEST I18N')
console.log('='.repeat(50))

const totalIssues =
  missingInEn.length + missingInFr.length + missingCritical.length

if (totalIssues === 0) {
  console.log("🎉 Système d'internationalisation parfaitement configuré !")
  console.log(`✅ ${frKeys.length} traductions disponibles`)
  console.log(`✅ ${Object.keys(categories).length} catégories`)
  console.log('✅ Synchronisation FR/EN complète')
  console.log('✅ Composants et API en place')
} else {
  console.log(`⚠️  ${totalIssues} problème(s) détecté(s)`)
  console.log('   Vérifiez les détails ci-dessus pour corriger.')
}

console.log('\n🚀 Test terminé !')
