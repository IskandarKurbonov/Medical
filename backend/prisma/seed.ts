import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Хэшируем пароль
  const hashedPassword = await bcrypt.hash('admin123', 10);

  // Создаем первого админа
  const admin = await prisma.user.upsert({
    where: { email: 'admin@medical.uz' },
    update: {},
    create: {
      email: 'admin@medical.uz',
      password: hashedPassword,
      firstName: 'Администратор',
      lastName: 'Системы',
      role: 'ADMIN',
      isActive: true,
    },
  });

  console.log('✅ Seed completed successfully!');
  console.log('📧 Admin email: admin@medical.uz');
  console.log('🔑 Admin password: admin123');
  console.log(`👤 Created user:`, admin);
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
