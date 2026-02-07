export default function HomePage() {
  return (
    <div className='min-h-screen bg-gray-50'>
      <main className='container mx-auto px-6 py-12'>
        <div className='text-center'>
          <h1 className='text-4xl font-bold text-gray-900 mb-6'>
            Bienvenue sur Publimatik
          </h1>
          <p className='text-xl text-gray-600 mb-8'>
            La plateforme SaaS pour la planification et gestion de contenu
            marketing
          </p>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-8 mt-16'>
            <div className='bg-white p-6 rounded-xl shadow-md'>
              <div className='w-12 h-12 bg-blue-600 rounded-lg mx-auto mb-4 flex items-center justify-center'>
                <span className='text-white font-bold'>📅</span>
              </div>
              <h3 className='text-lg font-semibold mb-2'>Planification</h3>
              <p className='text-gray-600'>
                Organisez votre contenu avec un calendrier intelligent et des
                outils de planification avancés.
              </p>
            </div>

            <div className='bg-white p-6 rounded-xl shadow-md'>
              <div className='w-12 h-12 bg-green-600 rounded-lg mx-auto mb-4 flex items-center justify-center'>
                <span className='text-white font-bold'>🤖</span>
              </div>
              <h3 className='text-lg font-semibold mb-2'>IA Intégrée</h3>
              <p className='text-gray-600'>
                Bénéficiez de suggestions de contenu intelligentes grâce à notre
                IA avancée.
              </p>
            </div>

            <div className='bg-white p-6 rounded-xl shadow-md'>
              <div className='w-12 h-12 bg-purple-600 rounded-lg mx-auto mb-4 flex items-center justify-center'>
                <span className='text-white font-bold'>📊</span>
              </div>
              <h3 className='text-lg font-semibold mb-2'>Analytics</h3>
              <p className='text-gray-600'>
                Analysez vos performances avec des tableaux de bord détaillés et
                des insights précieux.
              </p>
            </div>
          </div>

          <div className='mt-16'>
            <h2 className='text-2xl font-bold text-gray-900 mb-8'>
              Fonctionnalités du header global :
            </h2>
            <div className='bg-white p-8 rounded-xl shadow-md text-left max-w-2xl mx-auto'>
              <ul className='space-y-4'>
                <li className='flex items-center gap-3'>
                  <span className='w-2 h-2 bg-green-500 rounded-full'></span>
                  <span>Header fixe sur toutes les pages</span>
                </li>
                <li className='flex items-center gap-3'>
                  <span className='w-2 h-2 bg-green-500 rounded-full'></span>
                  <span>Notifications interactives avec dropdown</span>
                </li>
                <li className='flex items-center gap-3'>
                  <span className='w-2 h-2 bg-green-500 rounded-full'></span>
                  <span>Profil utilisateur avec menu déroulant</span>
                </li>
                <li className='flex items-center gap-3'>
                  <span className='w-2 h-2 bg-green-500 rounded-full'></span>
                  <span>Actions contextuelles selon la page</span>
                </li>
                <li className='flex items-center gap-3'>
                  <span className='w-2 h-2 bg-green-500 rounded-full'></span>
                  <span>Barre de recherche sur le dashboard</span>
                </li>
                <li className='flex items-center gap-3'>
                  <span className='w-2 h-2 bg-green-500 rounded-full'></span>
                  <span>Responsive design pour mobile et desktop</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
