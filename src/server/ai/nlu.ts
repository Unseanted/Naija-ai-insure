export type Intent = 'BUY_INSURANCE' | 'MAKE_CLAIM' | 'CHECK_STATUS' | 'UNKNOWN' | 'GREETING' | 'CONFIRM' | 'CANCEL';

export interface NLUResult {
    intent: Intent;
    entities: Record<string, any>;
    confidence: number;
}

export async function detectIntent(text: string): Promise<NLUResult> {
    const lowerText = text.toLowerCase();

    if (lowerText.includes('buy') || lowerText.includes('get insurance') || lowerText.includes('sign up')) {
        return { intent: 'BUY_INSURANCE', entities: {}, confidence: 0.95 };
    }

    if (lowerText.includes('claim') || lowerText.includes('accident') || lowerText.includes('stolen') || lowerText.includes('crash')) {
        return { intent: 'MAKE_CLAIM', entities: {}, confidence: 0.95 };
    }

    if (lowerText.includes('status') || lowerText.includes('check')) {
        return { intent: 'CHECK_STATUS', entities: {}, confidence: 0.9 };
    }

    if (lowerText.includes('hi') || lowerText.includes('hello') || lowerText.includes('welcome')) {
        return { intent: 'GREETING', entities: {}, confidence: 0.99 };
    }

    if (lowerText === 'yes' || lowerText === 'ok' || lowerText === 'confirm') {
        return { intent: 'CONFIRM', entities: {}, confidence: 0.99 };
    }

    if (lowerText === 'no' || lowerText === 'cancel') {
        return { intent: 'CANCEL', entities: {}, confidence: 0.99 };
    }

    return { intent: 'UNKNOWN', entities: {}, confidence: 0.5 };
}
