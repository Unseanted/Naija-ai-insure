import { getAllClaims } from "@/server/services/claim";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default async function AdminClaimsPage() {
    const claims = await getAllClaims();

    return (
        <div className="p-8 max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Claims Dashboard</h1>
                <Link href="/simulator" className="text-blue-600 hover:underline">
                    Go to Simulator
                </Link>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fraud Score</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {claims.map((claim: any) => (
                            <tr key={claim.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">#{claim.id.substring(0, 8)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{claim.user.phoneNumber}</td>
                                <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">{claim.description}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                    ${claim.status === 'APPROVED' ? 'bg-green-100 text-green-800' : ''}
                    ${claim.status === 'REJECTED' ? 'bg-red-100 text-red-800' : ''}
                    ${claim.status.includes('PENDING') ? 'bg-yellow-100 text-yellow-800' : ''}
                  `}>
                                        {claim.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {claim.fraudScore ? claim.fraudScore.toFixed(2) : '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 hover:text-blue-900">
                                    <Link href={`/admin/claims/${claim.id}`}>Review</Link>
                                </td>
                            </tr>
                        ))}
                        {claims.length === 0 && (
                            <tr>
                                <td colSpan={6} className="px-6 py-10 text-center text-gray-500">No claims found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
