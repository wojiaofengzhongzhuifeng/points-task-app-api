const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function add(a, b) {
    return a + b;

}

module.exports = prisma;