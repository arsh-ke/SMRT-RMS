export default function Badge({ children, variant = 'default', className = '' }) {
  const variants = {
    default: 'bg-gray-700 text-gray-200',
    success: 'bg-green-500/20 text-green-400 border border-green-500/50',
    warning: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50',
    error: 'bg-red-500/20 text-red-400 border border-red-500/50',
    info: 'bg-blue-500/20 text-blue-400 border border-blue-500/50',
    placed: 'bg-blue-500/20 text-blue-400 border border-blue-500/50',
    preparing: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50',
    ready: 'bg-green-500/20 text-green-400 border border-green-500/50',
    served: 'bg-gray-500/20 text-gray-400 border border-gray-500/50',
    paid: 'bg-green-500/20 text-green-400 border border-green-500/50',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}