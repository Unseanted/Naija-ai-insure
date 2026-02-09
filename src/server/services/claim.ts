import { prisma } from "@/server/database/prisma";

export async function createClaim(userId: string, description: string, evidenceMedia: string[]) {
    return await prisma.claim.create({
        data: {
            userId,
            description,
            evidenceMedia: JSON.stringify(evidenceMedia),
            status: "PENDING_AI",
        },
    });
}

export async function updateClaimStatus(claimId: string, status: string, fraudScore?: number, aiReasoning?: string) {
    const data: any = { status };
    if (fraudScore !== undefined) data.fraudScore = fraudScore;
    if (aiReasoning !== undefined) data.aiReasoning = aiReasoning;

    return await prisma.claim.update({
        where: { id: claimId },
        data,
    });
}

export async function getAllClaims() {
    return await prisma.claim.findMany({
        include: { user: true },
        orderBy: { createdAt: 'desc' }
    });
}

export async function getClaimById(id: string) {
    return await prisma.claim.findUnique({
        where: { id },
        include: { user: true }
    });
}
