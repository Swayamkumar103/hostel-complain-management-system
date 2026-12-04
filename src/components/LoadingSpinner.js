// LoadingSpinner shows a spinning circle while data is loading

export default function LoadingSpinner({ size = 'md', text = 'Loading...' }) {
  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <div
        className={`${sizeClasses[size]} border-4 border-gray-200 rounded-full animate-spin`}
        style={{ borderTopColor: '#5038FF' }}
      />
      {text && <p className="text-sm text-gray-500">{text}</p>}
    </div>
  );
}
