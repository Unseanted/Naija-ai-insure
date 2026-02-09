import { prisma } from "@/server/database/prisma";

export async function createPolicy(userId: string, type: string, premium: number, riskScore: number) {
    return await prisma.policy.create({
        data: {
            userId,
            type,
            premium,
            riskScore,
            status: "ACTIVE",
        },
    });
}

export async function getUserPolicies(userId: string) {
    return await prisma.policy.findMany({
        where: { userId },
    });
}
