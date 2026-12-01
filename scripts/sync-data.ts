import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import fs from 'fs'
import path from 'path'

const prisma = new PrismaClient()

async function main() {
  console.log('🔄 Starting data sync from prisma/seed-data.json to MySQL database...')

  const seedFilePath = path.join(process.cwd(), 'prisma', 'seed-data.json')
  if (!fs.existsSync(seedFilePath)) {
    throw new Error(`Seed data file not found at ${seedFilePath}`)
  }

  const rawData = fs.readFileSync(seedFilePath, 'utf8')
  const seedData = JSON.parse(rawData)

  // 1. Sync Library Categories
  console.log('  → Syncing Library Categories...')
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

  // 2. Sync Digital Library Resources
  console.log('  → Syncing Digital Library Resources...')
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
          priceETB: typeof r.priceETB === 'number' ? r.priceETB : 0,
          pages: r.pages || null,
          fileUrl: r.fileUrl || null,
          thumbnailUrl: r.thumbnailUrl || null,
          instructor: r.instructor || null,
          badgeText: r.badgeText || null,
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
          priceETB: typeof r.priceETB === 'number' ? r.priceETB : 0,
          pages: r.pages || null,
          fileUrl: r.fileUrl || null,
          thumbnailUrl: r.thumbnailUrl || null,
          instructor: r.instructor || null,
          badgeText: r.badgeText || null,
          sortOrder: i,
          published: true,
        },
      })
      console.log(`    ✓ Library resource synced: [${r.id}] ${r.title}`)
    }
  }

  // 5. Sync Instructors
  if (Array.isArray(seedData.instructors)) {
    console.log('  → Syncing Instructors...')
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
      console.log(`    ✓ Instructor synced: [${inst.id}] ${inst.name}`)
    }
  }

  // 6. Ensure Default Admin User Exists
  const adminEmail = (process.env.ADMIN_EMAIL || process.env.ADMIN_SEED_EMAIL || 'admin@ethiohello.com').trim().toLowerCase()
  const adminPassword = process.env.ADMIN_PASSWORD || process.env.ADMIN_SEED_PASSWORD || 'Admin@ethiohello'
  const hashedPassword = await bcrypt.hash(adminPassword, 10)

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {
      password: hashedPassword,
      role: 'superadmin',
    },
    create: {
      email: adminEmail,
      name: 'System Administrator',
      password: hashedPassword,
      role: 'superadmin',
    },
  })
  console.log(`    ✓ Admin user synchronized: ${adminEmail}`)

  // Also ensure secondary admin email if different
  if (adminEmail !== 'admin@hellotvet.edu.et') {
    await prisma.adminUser.upsert({
      where: { email: 'admin@hellotvet.edu.et' },
      update: {
        password: hashedPassword,
        role: 'superadmin',
      },
      create: {
        email: 'admin@hellotvet.edu.et',
        name: 'Lead Admissions Administrator',
        password: hashedPassword,
        role: 'superadmin',
      },
    })
  }

  const [libraryCount, categoryCount, instructorCount] =
    await Promise.all([
      prisma.libraryResource.count(),
      prisma.category.count({ where: { type: 'library' } }),
      prisma.instructor.count(),
    ])

  console.log('\n✅ Database synchronization completed successfully!')
  console.log(`   • Library Resources in DB: ${libraryCount}`)
  console.log(`   • Library Categories in DB: ${categoryCount}`)
  console.log(`   • Instructors in DB: ${instructorCount}`)
}

main()
  .catch((e) => {
    console.error('❌ Sync failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
