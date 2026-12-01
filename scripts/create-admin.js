/**
 * Standalone Admin Creation & Password Reset Script
 * Usage:
 *   node scripts/create-admin.js
 *   node scripts/create-admin.js admin@ethiohello.com Admin@ethiohello
 */

const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')
const fs = require('fs')
const path = require('path')

// Manually parse .env if not loaded
function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env')
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n')
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eqIdx = trimmed.indexOf('=')
      if (eqIdx !== -1) {
        const key = trimmed.slice(0, eqIdx).trim()
        let val = trimmed.slice(eqIdx + 1).trim()
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1)
        }
        if (!process.env[key]) {
          process.env[key] = val
        }
      }
    }
  }
}

loadEnv()

const prisma = new PrismaClient()

async function main() {
  const emailArg = process.argv[2]
  const passwordArg = process.argv[3]

  const email = (emailArg || process.env.ADMIN_EMAIL || 'admin@ethiohello.com').trim().toLowerCase()
  const password = passwordArg || process.env.ADMIN_PASSWORD || process.env.ADMIN_SEED_PASSWORD || 'Admin@ethiohello'

  console.log('--------------------------------------------------')
  console.log('  HelloSchool Admin User Provisioning Script')
  console.log('--------------------------------------------------')
  console.log(`Target Email:    ${email}`)
  console.log(`Target Password: ${password.replace(/./g, '*')}`)

  const hashedPassword = await bcrypt.hash(password, 10)

  // Upsert primary admin
  const user = await prisma.adminUser.upsert({
    where: { email },
    update: {
      password: hashedPassword,
      role: 'superadmin',
      name: 'System Administrator',
    },
    create: {
      email,
      name: 'System Administrator',
      password: hashedPassword,
      role: 'superadmin',
    },
  })

  // Also ensure fallback email (admin@hellotvet.edu.et) is in sync if different
  if (email !== 'admin@hellotvet.edu.et') {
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

  console.log('\n[SUCCESS] Admin user provisioned and verified in database:')
  console.log(`   - ID:    ${user.id}`)
  console.log(`   - Email: ${user.email}`)
  console.log(`   - Role:  ${user.role}`)
  console.log('\nYou can now log in at /admin with:')
  console.log(`   Email:    ${email}`)
  console.log(`   Password: ${password}`)
  console.log('--------------------------------------------------')
}

main()
  .catch((e) => {
    console.error('\n[ERROR] Failed to provision admin user:', e.message)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

