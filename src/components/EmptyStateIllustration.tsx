import React from 'react';

interface EmptyStateIllustrationProps {
  variant?: 'tasks' | 'search' | 'calendar' | 'completed' | 'important';
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyStateIllustration: React.FC<EmptyStateIllustrationProps> = ({
  variant = 'tasks',
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 rounded-2xl border border-[#E9E1EC] dark:border-[#322B3E] bg-[#FFFDFB] dark:bg-[#1E1A26]">
      <div className="mb-5 w-28 h-28 flex items-center justify-center">
        {variant === 'calendar' ? (
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full"
            aria-hidden="true"
          >
            <rect
              x="18"
              y="24"
              width="84"
              height="76"
              rx="14"
              className="fill-[#F4EFF8] dark:fill-[#282235] stroke-[#D7CBE6] dark:stroke-[#453A5C]"
              strokeWidth="2"
            />
            <path
              d="M18 44 H102"
              className="stroke-[#D7CBE6] dark:stroke-[#453A5C]"
              strokeWidth="2"
            />
            <rect
              x="36"
              y="16"
              width="6"
              height="14"
              rx="3"
              className="fill-[#9C84D6] dark:fill-[#B7A2F2]"
            />
            <rect
              x="78"
              y="16"
              width="6"
              height="14"
              rx="3"
              className="fill-[#DF8AA2] dark:fill-[#E592A8]"
            />
            <circle
              cx="44"
              cy="64"
              r="6"
              className="fill-[#DF8AA2]/45 dark:fill-[#E592A8]/40"
            />
            <circle
              cx="60"
              cy="64"
              r="6"
              className="fill-[#9C84D6]/45 dark:fill-[#B7A2F2]/40"
            />
            <circle
              cx="76"
              cy="64"
              r="6"
              className="fill-[#E7DDD5] dark:fill-[#3C344A]"
            />
            <rect
              x="38"
              y="78"
              width="44"
              height="8"
              rx="4"
              className="fill-[#E9E1EC] dark:fill-[#373044]"
            />
          </svg>
        ) : variant === 'completed' ? (
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full"
            aria-hidden="true"
          >
            <circle
              cx="60"
              cy="60"
              r="42"
              className="fill-[#F4EFF8] dark:fill-[#282235] stroke-[#D7CBE6] dark:stroke-[#453A5C]"
              strokeWidth="2"
            />
            <circle
              cx="60"
              cy="60"
              r="28"
              className="fill-[#F9ECEF] dark:fill-[#34232C]"
            />
            <path
              d="M47 61 L56 70 L75 50"
              fill="none"
              className="stroke-[#6D54B5] dark:stroke-[#B7A2F2]"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : variant === 'search' ? (
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full"
            aria-hidden="true"
          >
            <circle
              cx="54"
              cy="54"
              r="30"
              className="fill-[#F4EFF8] dark:fill-[#282235] stroke-[#9C84D6] dark:stroke-[#B7A2F2]"
              strokeWidth="2.5"
            />
            <path
              d="M76 76 L96 96"
              className="stroke-[#DF8AA2] dark:stroke-[#E592A8]"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M42 50 H66 M42 60 H58"
              className="stroke-[#C3B3DC] dark:stroke-[#5B4F75]"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full"
            aria-hidden="true"
          >
            <rect
              x="22"
              y="20"
              width="76"
              height="82"
              rx="14"
              className="fill-[#F4EFF8] dark:fill-[#282235] stroke-[#D7CBE6] dark:stroke-[#453A5C]"
              strokeWidth="2"
            />
            <rect
              x="36"
              y="38"
              width="12"
              height="12"
              rx="4"
              className="fill-[#DF8AA2]/60 dark:fill-[#E592A8]/50"
            />
            <rect
              x="54"
              y="41"
              width="30"
              height="6"
              rx="3"
              className="fill-[#D7CBE6] dark:fill-[#493F5E]"
            />
            <rect
              x="36"
              y="58"
              width="12"
              height="12"
              rx="4"
              className="fill-[#9C84D6]/60 dark:fill-[#B7A2F2]/50"
            />
            <rect
              x="54"
              y="61"
              width="24"
              height="6"
              rx="3"
              className="fill-[#E4DAE9] dark:fill-[#3C344A]"
            />
            <rect
              x="36"
              y="78"
              width="12"
              height="12"
              rx="4"
              className="fill-[#E7DDD5] dark:fill-[#3C344A]"
            />
            <rect
              x="54"
              y="81"
              width="20"
              height="6"
              rx="3"
              className="fill-[#E4DAE9] dark:fill-[#3C344A]"
            />
          </svg>
        )}
      </div>

      <h3 className="text-lg font-semibold text-[#26212E] dark:text-[#F4EFF8] mb-1.5">
        {title}
      </h3>
      <p className="text-sm text-[#685E75] dark:text-[#B8AEC4] max-w-sm leading-relaxed mb-5">
        {description}
      </p>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-4 py-2 text-sm font-medium rounded-xl bg-[#6D54B5] hover:bg-[#5B449D] text-white dark:bg-[#B7A2F2] dark:hover:bg-[#C6B4F6] dark:text-[#15121B] transition-colors cursor-pointer whitespace-nowrap"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
