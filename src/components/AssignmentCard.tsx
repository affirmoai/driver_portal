interface AssignmentCardProps {
    assignment: {
        id: number;
        date: string;
        status: string;
        route_number?: string;
        wave?: string;
        staging?: string;
        van_id?: string;
        van_type?: string;
        fuel_card?: string;
        package_count?: number;
        checked_in: boolean;
        checked_out: boolean;
    };
    onCheckIn?: () => void;
    onCheckOut?: () => void;
    isLoading?: boolean;
}

export default function AssignmentCard({
    assignment,
    onCheckIn,
    onCheckOut,
    isLoading = false
}: AssignmentCardProps) {
    const statusColors: Record<string, string> = {
        rostered: 'bg-blue-100 text-blue-800',
        backup: 'bg-yellow-100 text-yellow-800',
        extra: 'bg-purple-100 text-purple-800',
        checked_in: 'bg-green-100 text-green-800',
        checked_out: 'bg-gray-100 text-gray-800',
    };

    const status = assignment?.status || 'unknown';
    const statusColor = statusColors[status.toLowerCase()] || 'bg-gray-100 text-gray-800';

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Status Header */}
            <div className="bg-gradient-to-r from-teal-600 to-teal-500 px-4 py-3">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-teal-100 text-xs">Today&apos;s Assignment</p>
                        <p className="text-white font-bold text-xl">
                            {assignment?.route_number || 'No Route'}
                        </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor}`}>
                        {status.replace('_', ' ').toUpperCase()}
                    </span>
                </div>
            </div>

            {/* Assignment Details */}
            <div className="p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                    <InfoItem label="Wave" value={assignment.wave || '-'} />
                    <InfoItem label="Staging" value={assignment.staging || '-'} />
                    <InfoItem label="Van ID" value={assignment.van_id || '-'} />
                    <InfoItem label="Van Type" value={assignment.van_type || '-'} />
                    <InfoItem label="Fuel Card" value={assignment.fuel_card || '-'} />
                    <InfoItem label="Packages" value={assignment.package_count?.toString() || '-'} />
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-gray-100">
                    {!assignment.checked_in ? (
                        <button
                            onClick={onCheckIn}
                            disabled={isLoading}
                            className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white font-semibold rounded-xl transition-colors"
                        >
                            {isLoading ? 'Checking In...' : 'Check In'}
                        </button>
                    ) : !assignment.checked_out ? (
                        <button
                            onClick={onCheckOut}
                            disabled={isLoading}
                            className="w-full py-3 bg-slate-800 hover:bg-slate-900 disabled:bg-gray-300 text-white font-semibold rounded-xl transition-colors"
                        >
                            {isLoading ? 'Checking Out...' : 'Check Out'}
                        </button>
                    ) : (
                        <div className="text-center py-2 text-green-600 font-medium">
                            ✓ Shift Completed
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function InfoItem({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <p className="text-xs text-gray-500">{label}</p>
            <p className="font-semibold text-gray-900">{value}</p>
        </div>
    );
}
