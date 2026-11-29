import "./TruckLoader.css";

interface TruckLoaderProps {
  size?: number | string;
  className?: string;
  label?: string;
}

export default function TruckLoader({
  size = 192,
  className = "",
  label = "Loading...",
}: TruckLoaderProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center ${className}`}
      role="status"
      aria-label={label}
    >
      <svg
        className="truck-loader"
        viewBox="0 0 48 24"
        width={size}
        height="auto"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1"
        aria-hidden="true"
      >
        <g transform="translate(0,2)">
          <g className="truck-body">
            <g strokeDasharray="105 105">
              <polyline className="truck-outside1" points="2 17,1 17,1 11,5 9,7 1,39 1,39 6" />
              <polyline className="truck-outside2" points="39 12,39 17,31.5 17" />
              <polyline className="truck-outside3" points="22.5 17,11 17" />
              <polyline className="truck-window1" points="6.5 4,8 4,8 9,5 9" />
              <polygon className="truck-window2" points="10 4,10 9,14 9,14 4" />
            </g>
            <polyline
              className="truck-line"
              points="43 8,31 8"
              strokeDasharray="10 2 10 2 10 2 10 2 10 2 10 26"
            />
            <polyline
              className="truck-line"
              points="47 10,31 10"
              strokeDasharray="14 2 14 2 14 2 14 2 14 18"
            />
          </g>
          <g strokeDasharray="15.71 15.71">
            <g className="truck-wheel">
              <circle className="truck-wheel-spin" r="2.5" cx="6.5" cy="17" />
            </g>
            <g className="truck-wheel">
              <circle className="truck-wheel-spin" r="2.5" cx="27" cy="17" />
            </g>
          </g>
        </g>
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  );
}
