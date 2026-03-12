import { cn } from "@/lib/utils";

interface ProgressRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  showLabel?: boolean;
  labelClassName?: string;
  color?: "primary" | "secondary" | "success";
  glow?: boolean;
}

export function ProgressRing({
  progress,
  size = 120,
  strokeWidth = 8,
  className,
  showLabel = true,
  labelClassName,
  color = "primary",
  glow = false,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const colors = {
    primary: "var(--primary)",
    secondary: "var(--secondary)",
    success: "var(--success)",
  };

  const glowColors = {
    primary: "rgba(22, 101, 52, 0.4)",
    secondary: "rgba(234, 179, 8, 0.4)",
    success: "rgba(34, 197, 94, 0.4)",
  };

  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center",
        glow && "progress-ring-glow",
        className,
      )}
    >
      <svg className="progress-ring" width={size} height={size}>
        {/* Glow filter */}
        {glow && (
          <defs>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
        )}
        {/* Background circle */}
        <circle
          stroke="var(--border)"
          strokeWidth={strokeWidth}
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
          opacity={0.3}
        />
        {/* Track circle */}
        <circle
          stroke="var(--surface)"
          strokeWidth={strokeWidth}
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        {/* Progress circle */}
        <circle
          className="progress-ring__circle"
          stroke={colors[color]}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
          filter={glow ? "url(#glow)" : undefined}
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: strokeDashoffset,
          }}
        />
      </svg>
      {showLabel && (
        <div
          className={cn(
            "absolute flex flex-col items-center justify-center",
            labelClassName,
          )}
        >
          <span className="text-3xl font-bold text-[var(--foreground)]">
            {progress}%
          </span>
          <span className="text-xs text-[var(--muted)] font-medium">
            Complete
          </span>
        </div>
      )}
    </div>
  );
}

interface ProgressBarProps {
  value?: number;
  progress?: number;
  max?: number;
  className?: string;
  variant?: "primary" | "secondary" | "success" | "warning";
  color?: "primary" | "secondary" | "success" | "warning";
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export function ProgressBar({
  value,
  progress,
  max = 100,
  className,
  variant,
  color = "primary",
  size = "md",
  showLabel = false,
}: ProgressBarProps) {
  // Support both 'value' and 'progress' props
  const progressValue =
    value !== undefined ? (value / max) * 100 : (progress ?? 0);

  const colors = {
    primary: "bg-[var(--primary)]",
    secondary: "bg-[var(--secondary)]",
    success: "bg-[var(--success)]",
    warning: "bg-amber-500",
  };

  const sizes = {
    sm: "h-1",
    md: "h-2",
    lg: "h-3",
  };

  // variant takes precedence over color
  const colorKey = variant || color;

  return (
    <div className={cn("w-full", className)}>
      {showLabel && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-[var(--muted)]">Progress</span>
          <span className="text-xs font-medium text-[var(--foreground)]">
            {Math.round(progressValue)}%
          </span>
        </div>
      )}
      <div
        className={cn(
          "w-full bg-[var(--surface)] rounded-full overflow-hidden",
          sizes[size],
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            colors[colorKey],
          )}
          style={{ width: `${progressValue}%` }}
        />
      </div>
    </div>
  );
}
