import { PrismaClient } from "@prisma/client";
import { resetDemoData, DEMO_CONTACTS } from "../demo";

const prisma = new PrismaClient();

// Seeds the demo account, its 4 contacts and 13 past transactions.
// Safe to run again: it resets the demo data instead of duplicating it.
async function main() {
    const demo = await resetDemoData(prisma);
    const balance = await prisma.balance.findUnique({ where: { userId: demo.id } });
    console.log(`Demo user ${demo.name} (${demo.number}), balance ₹${((balance?.amount ?? 0) / 100).toLocaleString("en-IN")}`);
    console.log(`Contacts: ${DEMO_CONTACTS.map(c => `${c.name} ${c.phone}`).join(", ")}`);
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
