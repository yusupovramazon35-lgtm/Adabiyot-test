import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();
async function main() {
 const email = process.env.ADMIN_EMAIL || 'yusupovramazon35@gmail.com';
 const password = process.env.ADMIN_PASSWORD || 'change-this-immediately';
 const hash = await bcrypt.hash(password, 12);
 await prisma.user.upsert({ where: { email }, update: { role: Role.SUPER_ADMIN }, create: { email, passwordHash: hash, firstName: 'Super', lastName: 'Admin', role: Role.SUPER_ADMIN, mustChangeCredentials: true } });
 await prisma.subscriptionPlan.createMany({ data: [{ name: '1 KUN PRO', description: 'Bir kunlik PRO access', price: 10000, durationDays: 1 }, { name: '1 OY PRO', description: 'Bir oylik PRO access', price: 50000, durationDays: 30 }], skipDuplicates: true });
}
main().finally(() => prisma.$disconnect());
