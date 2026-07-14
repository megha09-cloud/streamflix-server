require('dotenv').config()
const mongoose = require('mongoose')
const connectDB = require('../config/db')
const Title = require('../models/Title')

const sampleTitles = [
  { title: 'Lock Upp', type: 'series', trendingRank: 1, posterColor: '#701a75', genres: ['reality', 'drama'], releaseYear: 2026 },
  { title: 'Ghost Bangla', type: 'movie', trendingRank: 2, posterColor: '#1e3a5f', genres: ['horror'], releaseYear: 2026 },
  { title: 'Blast', type: 'movie', trendingRank: 3, posterColor: '#7f1d1d', genres: ['action', 'thriller'], releaseYear: 2026 },
  { title: 'Peddi', type: 'movie', trendingRank: 4, posterColor: '#78350f', genres: ['action'], releaseYear: 2026 },
  { title: 'Teach a Lesson', type: 'series', trendingRank: 5, posterColor: '#3730a3', genres: ['drama'], releaseYear: 2026 },
  { title: 'Formline', type: 'movie', trendingRank: 6, posterColor: '#134e3a', genres: ['sci-fi'], releaseYear: 2025 },
  { title: 'Even Odds', type: 'movie', trendingRank: 7, posterColor: '#581c1a', genres: ['thriller'], releaseYear: 2025 },
  { title: 'Midnight Circuit', type: 'series', posterColor: '#7c2d12', genres: ['sci-fi', 'drama'], releaseYear: 2025 },
  { title: 'The Wondertools', type: 'series', posterColor: '#78350f', genres: ['kids', 'animation'], releaseYear: 2025 },
  { title: 'Blindside', type: 'movie', posterColor: '#312e81', genres: ['thriller'], releaseYear: 2025 },
]

const run = async () => {
  await connectDB()

  const destroy = process.argv.includes('-d')

  if (destroy) {
    await Title.deleteMany()
    console.log('[seed] All titles removed')
    process.exit(0)
  }

  await Title.deleteMany()
  await Title.insertMany(sampleTitles)
  console.log(`[seed] Inserted ${sampleTitles.length} sample titles`)
  process.exit(0)
}

run().catch((err) => {
  console.error('[seed] Failed:', err)
  process.exit(1)
})
