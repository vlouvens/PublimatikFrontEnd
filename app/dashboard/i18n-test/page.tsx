import { I18nTestPanel } from '@/components/dashboard/i18n-test-panel'

export default function I18nTestPage() {
  return (
    <div className="container mx-auto py-8">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          🌐 Test d'Internationalisation
        </h1>
        <p className="text-xl text-gray-600">
          Testez le système multilingue du dashboard Publimatik
        </p>
      </div>
      
      <I18nTestPanel />
      
      <div className="mt-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
        <h2 className="text-xl font-semibold text-blue-900 mb-3">
          📋 Instructions de Test
        </h2>
        <ol className="list-decimal list-inside space-y-2 text-blue-800">
          <li>Utilisez le sélecteur de langue en haut pour changer entre EN et FR</li>
          <li>Vérifiez que tous les textes changent de langue</li>
          <li>Testez les traductions avec paramètres (time ago)</li>
          <li>Vérifiez que la langue persiste après rechargement</li>
          <li>Testez le sélecteur de langue dans le header du dashboard</li>
        </ol>
      </div>
    </div>
  )
}
