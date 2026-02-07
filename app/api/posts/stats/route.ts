import { NextResponse } from 'next/server'

export async function GET() {
  // Simuler un délai de chargement
  await new Promise(resolve => setTimeout(resolve, 500))
  
  return NextResponse.json({
    totalPosts: 4,
    publishedPosts: 1,
    scheduledPosts: 1,
    draftPosts: 1,
    failedPosts: 1,
    engagementRate: 0.85,
    averageLikes: 45,
    averageComments: 12,
    averageShares: 8
  })
}
