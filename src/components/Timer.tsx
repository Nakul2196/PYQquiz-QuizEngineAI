import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface TimerProps {
  startTime: number;
  duration: number; // in seconds
  onTimeUp: () => void;
}

const Timer = ({ startTime, duration, onTimeUp }: TimerProps) => {
  const [timeRemaining, setTimeRemaining] = useState(duration);

  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = duration - elapsed;

      if (remaining <= 0) {
        setTimeRemaining(0);
        onTimeUp();
        clearInterval(interval);
      } else {
        setTimeRemaining(remaining);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime, duration, onTimeUp]);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs
        .toString()
        .padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const isUrgent = timeRemaining < 300; // Less than 5 minutes
  const isCritical = timeRemaining < 60; // Less than 1 minute
  const progressPercent = (timeRemaining / duration) * 100;

  return (
    <div className={`relative overflow-hidden rounded-2xl transition-all duration-300 ${
      isCritical
        ? 'scale-110'
        : isUrgent
        ? 'scale-105'
        : ''
    }`}>
      {/* Background gradient */}
      <div className={`px-6 py-3.5 ${
        isCritical
          ? 'bg-gradient-to-r from-red-500 to-red-600'
          : isUrgent
          ? 'bg-gradient-to-r from-orange-500 to-orange-600'
          : 'bg-gradient-to-r from-accent to-accent-dark'
      }`}>
        <div className="flex items-center space-x-3">
          <Clock className={`w-5 h-5 text-white ${isCritical ? 'animate-pulse-soft' : ''}`} />
          <span className="text-xl font-bold font-mono text-white tracking-wide">
            {formatTime(timeRemaining)}
          </span>
        </div>
      </div>
      
      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
        <div 
          className={`h-full transition-all duration-1000 ease-linear ${
            isCritical ? 'bg-red-300' : isUrgent ? 'bg-orange-300' : 'bg-white/60'
          }`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
};

export default Timer;

