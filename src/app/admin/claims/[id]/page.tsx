import { getClaimById, updateClaimStatus } from "@/server/services/claim";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import Image from "next/image";

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function ClaimDetailPage(props: PageProps) {
    const params = await props.params; // Await params here
    const { id } = params;
    const claim = await getClaimById(id);

    if (!claim) {
        return <div className="p-8">Claim not found</div>;
    }

    async function approveClaim() {
        'use server';
        await updateClaimStatus(id, 'APPROVED');
        revalidatePath('/admin/claims');
        redirect('/admin/claims');
    }

    async function rejectClaim() {
        'use server';
        await updateClaimStatus(id, 'REJECTED');
        revalidatePath('/admin/claims');
        redirect('/admin/claims');
    }

    const media: string[] = claim.evidenceMedia ? JSON.parse(claim.evidenceMedia) : [];

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold mb-4">Claim Review: #{claim.id}</h1>

            <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-6">
                <div className="px-4 py-5 sm:px-6 bg-gray-50 border-b border-gray-200">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Applicant Details</h3>
                </div>
                <div className="border-t border-gray-200 dl-horizontal px-4 py-5">
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500">User Phone</dt>
                            <dd className="mt-1 text-sm text-gray-900">{claim.user.phoneNumber}</dd>
                        </div>
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500">Current Status</dt>
                            <dd className="mt-1 text-sm text-gray-900">{claim.status}</dd>
                        </div>
                        <div className="sm:col-span-2">
                            <dt className="text-sm font-medium text-gray-500">Description</dt>
                            <dd className="mt-1 text-sm text-gray-900">{claim.description}</dd>
                        </div>
                        <div className="sm:col-span-2">
                            <dt className="text-sm font-medium text-gray-500">AI Fraud Analysis</dt>
                            <dd className="mt-1 text-sm text-gray-900 bg-yellow-50 p-2 rounded border border-yellow-200">
                                <strong>Score: {claim.fraudScore || 'N/A'}</strong> <br />
                                <span className="text-gray-600">Reasoning: {claim.aiReasoning || 'Pending analysis'}</span>
                            </dd>
                        </div>
                    </dl>
                </div>
            </div>

            <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Evidence Media</h3>
                <div className="grid grid-cols-2 gap-4">
                    {media.map((url, i) => (
                        <div key={i} className="relative h-48 bg-gray-100 rounded border flex items-center justify-center">
                            {url.includes("http") ? (
                                <img src={url} alt="Evidence" className="max-h-full object-contain" />
                            ) : (
                                <span className="text-gray-500 italic p-2">{url} (Mock Image)</span>
                            )}
                        </div>
                    ))}
                    {media.length === 0 && <p className="text-gray-500">No media uploaded.</p>}
                </div>
            </div>

            <div className="flex gap-4 border-t pt-6">
                <form action={approveClaim}>
                    <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded shadow hover:bg-green-700">
                        Approve Claim
                    </button>
                </form>
                <form action={rejectClaim}>
                    <button type="submit" className="bg-red-600 text-white px-6 py-2 rounded shadow hover:bg-red-700">
                        Reject Claim
                    </button>
                </form>
            </div>
        </div>
    );
}
