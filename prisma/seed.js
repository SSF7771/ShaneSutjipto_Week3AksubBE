const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..') });

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');

async function main() {
  const hashedPassword = await bcrypt.hash('adminsukasawit@123', 10);

  // upsert -> agar jika di-run berkali-kali tidak error (karena teamName unique)
  await prisma.user.upsert({
    where: { email: 'sawitwowo@gmail.com' },
    update: {},
    create: {
      name: 'Admin',
      email: 'sawitwowo@gmail.com',
      password: hashedPassword,
      role: 'admin',
      dob: new Date('2000-01-10'),
    },
  });

  console.log('Seed Admin Berhasil!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => await prisma.$disconnect());