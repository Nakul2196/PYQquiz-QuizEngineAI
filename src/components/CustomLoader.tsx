const CustomLoader = ({ message = 'Processing...' }: { message?: string }) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-6 py-12 animate-fade-in">
      {/* Custom loading animation */}
      <div className="relative">
        {/* Outer rotating ring */}
        <div className="w-20 h-20 rounded-full border-4 border-gray-100 animate-spin" style={{ borderTopColor: 'transparent', animationDuration: '1.5s' }}></div>
        
        {/* Middle ring */}
        <div className="absolute inset-2 rounded-full border-4 border-accent-light/30 animate-spin" style={{ borderBottomColor: 'transparent', animationDuration: '1s', animationDirection: 'reverse' }}></div>
        
        {/* Inner glow */}
        <div className="absolute inset-4 rounded-full bg-gradient-to-br from-accent/20 to-accent-dark/20 animate-pulse-soft"></div>
        
        {/* Center dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-3 h-3 rounded-full bg-gradient-to-r from-accent to-accent-dark"></div>
        </div>
      </div>

      {/* Loading message */}
      <div className="text-center space-y-2">
        <p className="text-lg font-semibold text-dark">{message}</p>
        <div className="loading-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  );
};

export default CustomLoader;

