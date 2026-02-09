import { NextResponse } from 'next/server';
import { processMessage } from '@/server/fsm/engine';
import { sendWhatsAppMessage } from '@/server/services/whatsapp';

const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN;

// GET: Verification Challenge
export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get('hub.mode');
    const token = searchParams.get('hub.verify_token');
    const challenge = searchParams.get('hub.challenge');

    if (mode && token) {
        if (mode === 'subscribe' && token === VERIFY_TOKEN) {
            console.log("WEBHOOK_VERIFIED");
            return new NextResponse(challenge, { status: 200 });
        } else {
            return new NextResponse('Forbidden', { status: 403 });
        }
    }
    return new NextResponse('Bad Request', { status: 400 });
}

// POST: Incoming Message
export async function POST(req: Request) {
    try {
        const body = await req.json();

        // Check if this is an event from a WhatsApp business account
        if (body.object) {
            if (
                body.entry &&
                body.entry[0].changes &&
                body.entry[0].changes[0] &&
                body.entry[0].changes[0].value.messages &&
                body.entry[0].changes[0].value.messages[0]
            ) {
                const messageObj = body.entry[0].changes[0].value.messages[0];
                const from = messageObj.from; // Phone number

                let messageText = '';
                let mediaUrl = undefined;

                if (messageObj.type === 'text') {
                    messageText = messageObj.text.body;
                } else if (messageObj.type === 'interactive' && messageObj.interactive.type === 'button_reply') {
                    messageText = messageObj.interactive.button_reply.title; // Use button title as input
                } else if (messageObj.type === 'image') {
                    // For PoC, we just use the ID or a placeholder as we need another API call to get the URL
                    // In a real app complexity increases here (download media)
                    messageText = "Image Uploaded";
                    mediaUrl = "https://placeholder.com/image_received";
                } else {
                    messageText = "Unsupported message type";
                }

                // Process Logic
                const response = await processMessage(from, messageText, mediaUrl);

                // Send Reply
                await sendWhatsAppMessage(from, {
                    text: response.text,
                    buttons: response.buttons
                });
            }

            return new NextResponse('EVENT_RECEIVED', { status: 200 });
        } else {
            return new NextResponse('Not Found', { status: 404 });
        }
    } catch (error) {
        console.error("Webhook Error:", error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
