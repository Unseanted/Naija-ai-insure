
import { NextResponse } from 'next/server';
import { processMessage } from '@/server/fsm/engine';
import { prisma } from '@/server/database/prisma'; // Ensure DB connection is lively

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { phoneNumber, message, mediaUrl } = body;

        if (!phoneNumber || !message) {
            return NextResponse.json({ error: 'Phone number and message are required' }, { status: 400 });
        }

        // Pass through the FSM engine
        const response = await processMessage(phoneNumber, message, mediaUrl);

        // Prepare log for frontend to see "Bot Response" immediately
        // In a real webhook, we would send an HTTP request to Meta API here.
        // For simulator, we just return the response json.

        // Also log to DB so history persists
        await prisma.message.create({
            data: {
                userId: (await prisma.user.findUnique({ where: { phoneNumber } }))?.id || '',
                content: message,
                sender: 'USER'
            }
        });

        await prisma.message.create({
            data: {
                userId: (await prisma.user.findUnique({ where: { phoneNumber } }))?.id || '',
                content: response.text,
                sender: 'BOT'
            }
        });

        return NextResponse.json({ success: true, response });

    } catch (error) {
        console.error('Simulator Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
