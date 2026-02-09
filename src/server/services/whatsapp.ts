const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const BASE_URL = `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`;

interface WhatsAppResponse {
    messaging_product: "whatsapp";
    contacts: { input: string; wa_id: string }[];
    messages: { id: string }[];
}

export async function sendWhatsAppMessage(to: string, content: { text?: string; buttons?: string[] }) {
    if (!ACCESS_TOKEN || !PHONE_NUMBER_ID) {
        console.warn("WhatsApp credentials missing. Message not sent:", content);
        return;
    }

    const payload: any = {
        messaging_product: "whatsapp",
        to: to,
        type: content.buttons ? "interactive" : "text",
    };

    if (content.buttons && content.buttons.length > 0) {
        payload.interactive = {
            type: "button",
            body: { text: content.text },
            action: {
                buttons: content.buttons.slice(0, 3).map((btn) => ({
                    type: "reply",
                    reply: {
                        id: btn.toLowerCase().replace(/\s/g, '_'),
                        title: btn
                    }
                }))
            }
        };
    } else {
        payload.text = { body: content.text };
    }

    try {
        const response = await fetch(BASE_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${ACCESS_TOKEN}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const error = await response.json();
            console.error("WhatsApp Send Error:", JSON.stringify(error, null, 2));
            throw new Error(`WhatsApp API Error: ${response.statusText}`);
        }

        const data: WhatsAppResponse = await response.json();
        return data;
    } catch (error) {
        console.error("Failed to send WhatsApp message:", error);
        // Don't crash the app, just log
    }
}
