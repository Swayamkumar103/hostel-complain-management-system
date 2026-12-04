// DashboardCard is the stat card shown on dashboards
// e.g., "Total Complaints: 24"

export default function DashboardCard({ title, value, icon: Icon, color = '#5038FF', bgColor = '#EEF2FF' }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
      {/* Icon circle */}
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: bgColor }}
      >
        {Icon && <Icon size={22} style={{ color: color }} />}
      </div>

      {/* Text content */}
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value ?? 0}</p>
      </div>
    </div>
  );
}
