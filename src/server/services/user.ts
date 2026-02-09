import { prisma } from "@/server/database/prisma";

export async function getOrCreateUser(phoneNumber: string) {
    let user = await prisma.user.findUnique({
        where: { phoneNumber },
    });

    if (!user) {
        user = await prisma.user.create({
            data: {
                phoneNumber,
                conversationState: "START",
            },
        });
    }

    return user;
}

export async function updateUserState(phoneNumber: string, newState: string, data?: any) {
    const updateData: any = { conversationState: newState };
    if (data) {
        updateData.tempData = JSON.stringify(data);
    }

    return await prisma.user.update({
        where: { phoneNumber },
        data: updateData,
    });
}

export async function getUser(phoneNumber: string) {
    return await prisma.user.findUnique({
        where: { phoneNumber },
        include: { policies: true, claims: true }
    });
}
