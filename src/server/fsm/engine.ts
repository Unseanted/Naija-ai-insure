import { getOrCreateUser, updateUserState } from "../services/user";
import { detectIntent } from "../ai/nlu";
import { calculateRiskScore, detectFraud } from "../ai/scoring";
import { createPolicy, getUserPolicies } from "../services/policy";
import { createClaim } from "../services/claim";

export type ConversationState =
    | 'START'
    | 'ONBOARDING_NAME'
    | 'SELECT_ACTION'
    | 'BUY_OCCUPATION'
    | 'BUY_CONFIRM'
    | 'CLAIM_DESC'
    | 'CLAIM_MEDIA';

interface Response {
    text: string;
    buttons?: string[]; // Quick replies
}

export async function processMessage(phoneNumber: string, messageText: string, mediaUrl?: string): Promise<Response> {
    const user = await getOrCreateUser(phoneNumber);
    const currentState = user.conversationState as ConversationState;
    const tempData = user.tempData ? JSON.parse(user.tempData) : {};

    // Global "Cancel" handler
    if (messageText.toLowerCase() === 'cancel') {
        await updateUserState(phoneNumber, 'START', {});
        return { text: "Action cancelled. What would you like to do?", buttons: ["Buy Insurance", "Make a Claim", "Check Status"] };
    }

    // --- State Machine ---
    switch (currentState) {
        case 'START':
        case 'SELECT_ACTION':
            return handleStart(phoneNumber, messageText);

        case 'ONBOARDING_NAME':
            await prisma.user.update({
                where: { phoneNumber },
                data: { name: messageText }
            });
            await updateUserState(phoneNumber, 'SELECT_ACTION');
            return { text: `Nice to meet you, ${messageText}! How can I help you today?`, buttons: ["Buy Insurance", "Make a Claim"] };

        case 'BUY_OCCUPATION':
            const risk = await calculateRiskScore({ occupation: messageText, age: 30, coverageType: "general" });
            // Save risk data temporarily
            await updateUserState(phoneNumber, 'BUY_CONFIRM', { ...tempData, occupation: messageText, riskScore: risk.score });
            return { text: `Based on your occupation (${messageText}), we can offer you a premium of ₦${Math.floor(5000 * (1 + risk.score))}/month. Do you want to proceed?`, buttons: ["Yes", "No"] };

        case 'BUY_CONFIRM':
            const intent = await detectIntent(messageText);
            if (intent.intent === 'CONFIRM') {
                await createPolicy(user.id, 'General Business', 5000 * (1 + tempData.riskScore), tempData.riskScore);
                await updateUserState(phoneNumber, 'START', {});
                return { text: "Congratulations! Your policy has been created. Use 'Check Status' to view it anytime.", buttons: ["Menu"] };
            } else {
                await updateUserState(phoneNumber, 'START', {});
                return { text: "No problem. Let me know when you're ready.", buttons: ["Menu"] };
            }

        case 'CLAIM_DESC':
            await updateUserState(phoneNumber, 'CLAIM_MEDIA', { ...tempData, claimDesc: messageText });
            return { text: "I'm sorry to hear that. Please upload a photo or video of the incident." };

        case 'CLAIM_MEDIA':
            if (!mediaUrl && !messageText.includes("http")) { // Basic check, in real app check for attachment
                return { text: "Please upload an image or provide a link to the evidence." };
            }
            const evidence = mediaUrl || messageText; // In simulator, text might be the URL

            // Run AI Fraud Check
            const fraudResult = await detectFraud(tempData.claimDesc, 1);

            await createClaim(user.id, tempData.claimDesc, [evidence]);

            let responseMsg = "Claim submitted. ";
            if (fraudResult.score > 0.8) {
                responseMsg += "Your claim has been flagged for manual review due to some inconsistencies.";
            } else {
                responseMsg += "It is now being processed by our AI.";
            }

            await updateUserState(phoneNumber, 'START', {});
            return { text: responseMsg, buttons: ["Menu"] };
    }

    return { text: "I didn't understand. Type 'cancel' to restart." };
}

async function handleStart(phoneNumber: string, text: string): Promise<Response> {
    const nlu = await detectIntent(text);

    if (nlu.intent === 'GREETING') {
        return { text: "Welcome to InsureAI Naija! What can I do for you?", buttons: ["Buy Insurance", "Make a Claim"] };
    }

    if (nlu.intent === 'BUY_INSURANCE') {
        await updateUserState(phoneNumber, 'BUY_OCCUPATION');
        return { text: "Great! To give you a quote, what is your occupation?" };
    }

    if (nlu.intent === 'MAKE_CLAIM') {
        await updateUserState(phoneNumber, 'CLAIM_DESC');
        return { text: "Please describe what happened." };
    }

    if (nlu.intent === 'CHECK_STATUS') {
        const user = await getOrCreateUser(phoneNumber);
        const policies = await getUserPolicies(user.id);
        if (policies.length === 0) return { text: "You have no active policies." };
        return { text: `You have ${policies.length} active policy(ies). Policy ID: ${policies[0].id.substring(0, 8)}...` };
    }

    // Default Fallback
    return { text: "I can help you Buy Insurance or Make a Claim. Which would you like?", buttons: ["Buy Insurance", "Make a Claim"] };
}

import { prisma } from "@/server/database/prisma";
