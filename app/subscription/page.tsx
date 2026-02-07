'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, Star, Crown, Zap } from 'lucide-react'

export default function SubscriptionPage() {
  return (
    <div className='space-y-8 p-8'>
      {/* En-tête avec gradient */}
      <div className='text-center space-y-4'>
        <div className='inline-flex items-center space-x-2 bg-gradient-to-r from-blue-50 to-purple-50 px-4 py-2 rounded-full'>
          <Crown className='w-5 h-5 text-purple-600' />
          <span className='text-sm font-medium text-purple-700'>
            Plans et Abonnements
          </span>
        </div>
        <h1 className='text-3xl font-bold bg-gradient-to-r from-gray-900 to-purple-600 bg-clip-text text-transparent'>
          Choisissez votre plan
        </h1>
        <p className='text-gray-600 max-w-2xl mx-auto'>
          Découvrez nos offres adaptées à vos besoins, des créateurs
          indépendants aux grandes entreprises.
        </p>
      </div>

      {/* Statistiques rapides */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
        <Card className='p-6 text-center'>
          <div className='text-2xl font-bold text-blue-600'>10K+</div>
          <div className='text-sm text-gray-600'>Utilisateurs actifs</div>
        </Card>
        <Card className='p-6 text-center'>
          <div className='text-2xl font-bold text-green-600'>99.9%</div>
          <div className='text-sm text-gray-600'>Temps de disponibilité</div>
        </Card>
        <Card className='p-6 text-center'>
          <div className='text-2xl font-bold text-purple-600'>24/7</div>
          <div className='text-sm text-gray-600'>Support technique</div>
        </Card>
      </div>

      {/* Plans d'abonnement */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-8'>
        {/* Plan Starter */}
        <Card className='relative overflow-hidden'>
          <CardHeader className='text-center p-8'>
            <div className='w-12 h-12 mx-auto mb-4 bg-blue-100 rounded-lg flex items-center justify-center'>
              <Zap className='w-6 h-6 text-blue-600' />
            </div>
            <CardTitle className='text-xl mb-2'>Starter</CardTitle>
            <div className='text-3xl font-bold mb-2'>Gratuit</div>
            <p className='text-gray-600'>Parfait pour débuter</p>
          </CardHeader>
          <CardContent className='p-8 pt-0'>
            <ul className='space-y-4 mb-8'>
              <li className='flex items-center'>
                <Check className='w-5 h-5 text-green-500 mr-3' />5 publications
                par mois
              </li>
              <li className='flex items-center'>
                <Check className='w-5 h-5 text-green-500 mr-3' />2 réseaux
                sociaux
              </li>
              <li className='flex items-center'>
                <Check className='w-5 h-5 text-green-500 mr-3' />
                Analytics de base
              </li>
              <li className='flex items-center'>
                <Check className='w-5 h-5 text-green-500 mr-3' />
                Templates basiques
              </li>
            </ul>
            <Button className='w-full' variant='outline'>
              Plan actuel
            </Button>
          </CardContent>
        </Card>

        {/* Plan Pro */}
        <Card className='relative overflow-hidden border-purple-200 shadow-lg'>
          <div className='absolute top-0 left-0 right-0 bg-gradient-to-r from-purple-500 to-blue-500 text-white text-center py-2 text-sm font-medium'>
            ✨ Plus populaire
          </div>
          <CardHeader className='text-center p-8 pt-12'>
            <div className='w-12 h-12 mx-auto mb-4 bg-purple-100 rounded-lg flex items-center justify-center'>
              <Star className='w-6 h-6 text-purple-600' />
            </div>
            <CardTitle className='text-xl mb-2'>Pro</CardTitle>
            <div className='text-3xl font-bold mb-2'>
              29€
              <span className='text-lg font-normal text-gray-600'>/mois</span>
            </div>
            <p className='text-gray-600'>Pour les professionnels</p>
          </CardHeader>
          <CardContent className='p-8 pt-0'>
            <ul className='space-y-4 mb-8'>
              <li className='flex items-center'>
                <Check className='w-5 h-5 text-green-500 mr-3' />
                100 publications par mois
              </li>
              <li className='flex items-center'>
                <Check className='w-5 h-5 text-green-500 mr-3' />
                10 réseaux sociaux
              </li>
              <li className='flex items-center'>
                <Check className='w-5 h-5 text-green-500 mr-3' />
                Analytics avancées
              </li>
              <li className='flex items-center'>
                <Check className='w-5 h-5 text-green-500 mr-3' />
                Templates premium
              </li>
              <li className='flex items-center'>
                <Check className='w-5 h-5 text-green-500 mr-3' />
                IA générative
              </li>
              <li className='flex items-center'>
                <Check className='w-5 h-5 text-green-500 mr-3' />
                Support prioritaire
              </li>
            </ul>
            <Button className='w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600'>
              Mettre à niveau
            </Button>
          </CardContent>
        </Card>

        {/* Plan Enterprise */}
        <Card className='relative overflow-hidden'>
          <CardHeader className='text-center p-8'>
            <div className='w-12 h-12 mx-auto mb-4 bg-gradient-to-r from-yellow-100 to-orange-100 rounded-lg flex items-center justify-center'>
              <Crown className='w-6 h-6 text-orange-600' />
            </div>
            <CardTitle className='text-xl mb-2'>Enterprise</CardTitle>
            <div className='text-3xl font-bold mb-2'>
              99€
              <span className='text-lg font-normal text-gray-600'>/mois</span>
            </div>
            <p className='text-gray-600'>Pour les équipes</p>
          </CardHeader>
          <CardContent className='p-8 pt-0'>
            <ul className='space-y-4 mb-8'>
              <li className='flex items-center'>
                <Check className='w-5 h-5 text-green-500 mr-3' />
                Publications illimitées
              </li>
              <li className='flex items-center'>
                <Check className='w-5 h-5 text-green-500 mr-3' />
                Tous les réseaux
              </li>
              <li className='flex items-center'>
                <Check className='w-5 h-5 text-green-500 mr-3' />
                Analytics enterprise
              </li>
              <li className='flex items-center'>
                <Check className='w-5 h-5 text-green-500 mr-3' />
                Templates custom
              </li>
              <li className='flex items-center'>
                <Check className='w-5 h-5 text-green-500 mr-3' />
                IA avancée
              </li>
              <li className='flex items-center'>
                <Check className='w-5 h-5 text-green-500 mr-3' />
                Support dédié
              </li>
              <li className='flex items-center'>
                <Check className='w-5 h-5 text-green-500 mr-3' />
                API accès
              </li>
            </ul>
            <Button className='w-full bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600'>
              Nous contacter
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Témoignages */}
      <Card className='p-8'>
        <CardHeader className='text-center'>
          <CardTitle className='text-2xl mb-4'>
            Ce que disent nos utilisateurs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
            <div className='space-y-4'>
              <div className='flex items-center space-x-1'>
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className='w-5 h-5 text-yellow-400 fill-current'
                  />
                ))}
              </div>
              <p className='text-gray-600 italic'>
                "Publimatik a révolutionné ma façon de gérer mes réseaux
                sociaux. L'IA m'aide à créer du contenu engageant en quelques
                minutes."
              </p>
              <div className='flex items-center space-x-3'>
                <div className='w-10 h-10 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full'></div>
                <div>
                  <div className='font-medium'>Sarah Martin</div>
                  <div className='text-sm text-gray-500'>Influenceuse Mode</div>
                </div>
              </div>
            </div>
            <div className='space-y-4'>
              <div className='flex items-center space-x-1'>
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className='w-5 h-5 text-yellow-400 fill-current'
                  />
                ))}
              </div>
              <p className='text-gray-600 italic'>
                "Les analytics détaillées m'ont permis d'optimiser ma stratégie
                et d'augmenter mon engagement de 200%."
              </p>
              <div className='flex items-center space-x-3'>
                <div className='w-10 h-10 bg-gradient-to-r from-green-400 to-blue-500 rounded-full'></div>
                <div>
                  <div className='font-medium'>Thomas Dubois</div>
                  <div className='text-sm text-gray-500'>CEO, TechStart</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* FAQ */}
      <Card className='p-8'>
        <CardHeader className='text-center'>
          <CardTitle className='text-2xl mb-6'>Questions fréquentes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
            <div>
              <h3 className='font-semibold mb-2'>
                Puis-je changer de plan à tout moment ?
              </h3>
              <p className='text-gray-600 text-sm'>
                Oui, vous pouvez mettre à niveau ou rétrograder votre plan à
                tout moment. Les changements prennent effet immédiatement.
              </p>
            </div>
            <div>
              <h3 className='font-semibold mb-2'>
                Y a-t-il une période d'essai gratuite ?
              </h3>
              <p className='text-gray-600 text-sm'>
                Le plan Starter est gratuit à vie. Pour les plans Pro et
                Enterprise, nous offrons 14 jours d'essai gratuit.
              </p>
            </div>
            <div>
              <h3 className='font-semibold mb-2'>
                Quels réseaux sociaux sont supportés ?
              </h3>
              <p className='text-gray-600 text-sm'>
                Instagram, Facebook, Twitter, LinkedIn, TikTok, YouTube,
                Pinterest et bien d'autres selon votre plan.
              </p>
            </div>
            <div>
              <h3 className='font-semibold mb-2'>
                Comment fonctionne l'IA générative ?
              </h3>
              <p className='text-gray-600 text-sm'>
                Notre IA analyse vos préférences et votre audience pour générer
                du contenu personnalisé et optimisé pour l'engagement.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
