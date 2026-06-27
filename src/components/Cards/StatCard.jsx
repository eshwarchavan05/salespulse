import { motion } from 'framer-motion';
import { MdTrendingUp, MdTrendingDown, MdTrendingFlat } from 'react-icons/md';

export default function StatCard({ title, value, change, subtitle, icon: Icon, iconColor = 'text-accent', iconBg = 'bg-teal-50 dark:bg-teal-900/30', index = 0 }) {
  const isPos = change > 0;
  const isNeg = change < 0;
  const TrendIcon = isPos ? MdTrendingUp : isNeg ? MdTrendingDown : MdTrendingFlat;
  const trendColor = isPos ? 'text-success' : isNeg ? 'text-danger' : 'text-gray-400';
  const trendBg = isPos ? 'bg-green-50 dark:bg-green-900/20' : isNeg ? 'bg-red-50 dark:bg-red-900/20' : 'bg-gray-50 dark:bg-slate-700';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      className="stat-card"
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center`}>
          {Icon && <Icon className={`text-xl ${iconColor}`} />}
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 px-2 py-1 rounded-lg ${trendBg}`}>
            <TrendIcon className={`text-sm ${trendColor}`} />
            <span className={`text-xs font-semibold ${trendColor}`}>
              {Math.abs(change)}%
            </span>
          </div>
        )}
      </div>
      <div>
        <p className="text-[13px] font-medium text-gray-500 dark:text-slate-400 mb-1">{title}</p>
        <p className="text-2xl font-bold text-primary dark:text-white tracking-tight">{value}</p>
        {subtitle && <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{subtitle}</p>}
      </div>
    </motion.div>
  );
}
