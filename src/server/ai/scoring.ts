// Mock Underwriting AI
export async function calculateRiskScore(profile: { occupation: string; age: number; coverageType: string; }) {
    // Deterministic mock logic
    // High risk occupations
    if (['stuntman', 'miner', 'racer'].includes(profile.occupation.toLowerCase())) {
        return { score: 0.85, reason: "High risk occupation detected" };
    }

    // Default low risk
    return { score: 0.2, reason: "Standard risk profile" };
}

// Mock Fraud Detection AI
export async function detectFraud(claimDescription: string, evidenceCount: number) {
    const lowerDesc = claimDescription.toLowerCase();

    // Trigger "Fraud" if explicitly mentioned for testing, or vague descriptions
    if (lowerDesc.includes('fake') || lowerDesc.includes('fraud') || lowerDesc.length < 5) {
        return { score: 0.9, reason: "Suspicious description patterns detected" };
    }

    if (evidenceCount === 0) {
        return { score: 0.7, reason: "No evidence provided" };
    }

    return { score: 0.1, reason: "Consistent evidence and description" };
}
