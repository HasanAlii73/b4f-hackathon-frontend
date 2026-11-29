
import { ButtonLink } from '@/components/ButtonLink'
import './Truck404.css'

function TruckWheel() {
  return (
    <div className="truck404-wheel" aria-hidden="true">
      <div className="truck404-wheel-rim">
        <div className="truck404-wheel-hub">
          {Array.from({ length: 6 }).map((_, index) => (
            <span key={index} />
          ))}
        </div>
      </div>
    </div>
  )
}

export function NotFoundPage() {
  return (
    <main className="truck404-page" dir="rtl" lang="ar">
      <div className="truck404-content">
        <div className="truck404-number" dir="ltr">
          <span className="truck404-four">4</span>
          <TruckWheel />
          <span className="truck404-four">4</span>
        </div>

        <div className="truck404-text">
          <h1>عذراً! الصفحة غير موجودة</h1>
          <p>يبدو أنك سلكت طريقاً خاطئاً!</p>

          <div className="truck404-action">
            <ButtonLink to="/">العودة إلى الرئيسية</ButtonLink>
          </div>
        </div>
      </div>
    </main>
  )
}
