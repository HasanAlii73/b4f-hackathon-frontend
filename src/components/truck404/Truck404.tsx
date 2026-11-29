import './Truck404.css'

type Truck404Props = {
  className?: string
  message?: string
}

function TruckWheel() {
  return (
    <div className="truck-wheel" aria-hidden="true">
      <div className="truck-wheel-rim">
        <div className="truck-wheel-hub">
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  )
}

export default function Truck404({
  className = '',
  message = 'Uh Oh! Page not found!',
}: Truck404Props) {
  return (
    <main
      className={`flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#f4f6ff] ${className}`}
    >
      <div className="truck404-content">
        <h1 className="truck404-four truck404-first">4</h1>

        <div className="truck404-wheel">
          <TruckWheel />
        </div>

        <h1 className="truck404-four truck404-second">4</h1>

        <p className="truck404-message">{message}</p>
      </div>
    </main>
  )
}
