import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const assignments = await prisma.assignment.findMany();
    console.log(assignments.map(a => ({ id: a.id, status: a.status })));
}

main()
    .catch(e => console.error(e))
    .finally(() => prisma.$disconnect());
