
import "./TruckLoadingAnimation.css";

interface TruckLoadingAnimationProps {
  width?: number | string;
  className?: string;
  label?: string;
  playing?: boolean;
}

export default function TruckLoadingAnimation({
  width = 300,
  className = "",
  label = "Truck loading animation",
  playing = true,
}: TruckLoadingAnimationProps) {
  return (
    <div
      className={`flex min-h-[120px] w-full items-center justify-center ${className}`}
      role="status"
      aria-label={label}
    >
      <div
        className={`truck-scene ${playing ? "is-playing" : "is-paused"}`}
        style={{ width, maxWidth: "100%" }}
        aria-hidden="true"
      >
        <div className="truck-road">
          {/* Cargo */}
          <div className="truck-load" />

          {/* Truck */}
          <div className="truck-vehicle">
            {/* Cargo area */}
            <div className="truck-load-area">
              <div className="truck-door truck-door-left" />
              <div className="truck-door truck-door-right" />
            </div>

            {/* Cockpit */}
            <div className="truck-cockpit">
              <div className="truck-cockpit-roof" />
              <div className="truck-front-window" />

              {/* Headlights */}
              <div className="truck-light truck-light-left">
                <div className="truck-light-beam" />
              </div>

              <div className="truck-light truck-light-right">
                <div className="truck-light-beam" />
              </div>
            </div>
          </div>

          {/* Road lane */}
          <div className="truck-lane" />
        </div>
      </div>
    </div>
  );
}
