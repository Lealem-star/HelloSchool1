import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import fs from 'fs'
import path from 'path'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed from prisma/seed-data.json...')

  const seedFilePath = path.join(__dirname, 'seed-data.json')
  if (!fs.existsSync(seedFilePath)) {
    throw new Error(`Seed data file not found at ${seedFilePath}`)
  }

  const seedData = JSON.parse(fs.readFileSync(seedFilePath, 'utf8'))

  // 1. Library Categories
  console.log('  → Syncing Library Categories')
  if (Array.isArray(seedData.libraryCategories)) {
    for (let i = 0; i < seedData.libraryCategories.length; i++) {
      const name = seedData.libraryCategories[i]
      await prisma.category.upsert({
        where: { name },
        update: { sortOrder: i },
        create: { name, type: 'library', sortOrder: i },
      })
    }
  }

  // 2. Library Resources
  console.log('  → Syncing Library Resources')
  if (Array.isArray(seedData.digitalLibraryResources)) {
    for (let i = 0; i < seedData.digitalLibraryResources.length; i++) {
      const r = seedData.digitalLibraryResources[i]
      await prisma.libraryResource.upsert({
        where: { id: r.id },
        update: {
          title: r.title,
          category: r.category,
          description: r.description,
          format: r.format || 'PDF Manual',
          level: r.level || 'All Levels',
          status: r.status || 'Free Access',
          price: r.price || null,
          pages: r.pages || null,
          fileUrl: r.fileUrl || null,
          sortOrder: i,
          published: true,
        },
        create: {
          id: r.id,
          title: r.title,
          category: r.category,
          description: r.description,
          format: r.format || 'PDF Manual',
          level: r.level || 'All Levels',
          status: r.status || 'Free Access',
          price: r.price || null,
          pages: r.pages || null,
          fileUrl: r.fileUrl || null,
          sortOrder: i,
          published: true,
        },
      })
    }
  }

  // 4. Instructors
  if (Array.isArray(seedData.instructors)) {
    console.log('  → Syncing Instructors')
    for (let i = 0; i < seedData.instructors.length; i++) {
      const inst = seedData.instructors[i]
      const specialtiesStr = Array.isArray(inst.specialties)
        ? JSON.stringify(inst.specialties)
        : typeof inst.specialties === 'string'
        ? inst.specialties
        : JSON.stringify([])

      await prisma.instructor.upsert({
        where: { id: inst.id },
        update: {
          name: inst.name,
          role: inst.role,
          experience: inst.experience || null,
          bio: inst.bio || null,
          specialties: specialtiesStr,
          image: inst.image || null,
          sortOrder: typeof inst.sortOrder === 'number' ? inst.sortOrder : i,
          published: true,
        },
        create: {
          id: inst.id,
          name: inst.name,
          role: inst.role,
          experience: inst.experience || null,
          bio: inst.bio || null,
          specialties: specialtiesStr,
          image: inst.image || null,
          sortOrder: typeof inst.sortOrder === 'number' ? inst.sortOrder : i,
          published: true,
        },
      })
    }
  }

  // 5. Default Admin User
  console.log('  → Default Admin User')
  const hashedPassword = await bcrypt.hash('admin123', 10)
  await prisma.adminUser.upsert({
    where: { email: 'admin@hellotvet.edu.et' },
    update: {},
    create: {
      email: 'admin@hellotvet.edu.et',
      name: 'Site Administrator',
      password: hashedPassword,
      role: 'admin',
    },
  })

  console.log('✅ Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
