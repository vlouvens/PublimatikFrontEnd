import { NextResponse } from 'next/server'

export async function GET() {
  // Simuler un délai de chargement
  await new Promise(resolve => setTimeout(resolve, 300))
  
  return NextResponse.json([
    { tag: 'marketing', count: 2, popularity: 0.9 },
    { tag: 'digital', count: 1, popularity: 0.8 },
    { tag: 'tendances', count: 1, popularity: 0.7 },
    { tag: 'seo', count: 1, popularity: 0.6 },
    { tag: 'sociaux', count: 1, popularity: 0.5 },
    { tag: 'événement', count: 1, popularity: 0.4 }
  ])
}
