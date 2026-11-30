import { useId } from 'react'
import { APP_TAGLINE } from '@/lib/constants'
import { useRevealOnScroll } from '@/lib/useRevealOnScroll'
import './HomePromoCards.css'

const PROMO_CARDS = [
  {
    image: '/homepageCardsImages/boxes.jpg',
    imageAlt: 'صناديق بضائع جاهزة للنقل',
    audience: 'للشاحنين',
    title: 'حمولتك، على الطريق الصحيح',
    description: 'انشر تفاصيل بضاعتك ومدينتي التحميل والتسليم لتبحث عن شاحنة تناسب مسارك.',
    style: 'paper',
  },
  {
    image: '/homepageCardsImages/trucksOnMap.jpg',
    imageAlt: 'شاحنات على خريطة لمسارات نقل مترابطة',
    audience: 'مطابقة على الممر',
    title: 'المسار يجمع الطرفين',
    description: 'اعثر على فرص نقل بين مدن الساحل ودمشق ضمن ممر واحد.',
    style: 'photo',
  },
  {
    image: '/homepageCardsImages/trucksAdmin.jpg',
    imageAlt: 'شاحنات وواجهة رقمية لإدارة النقل',
    audience: 'إدارة النقل',
    title: 'تفاصيل رحلتك أوضح',
    description: 'نظّم بيانات الشاحنة والرحلات والطلبات من حسابك في كاسكال.',
    style: 'mint',
  },
  {
    image: '/homepageCardsImages/chapay-truck-2677373_1920.jpg',
    imageAlt: 'شاحنة تسير على طريق جبلي',
    audience: 'للسائقين',
    title: 'رحلتك فرصة لحمولة جديدة',
    description: 'اعرض مسارك على خط الساحل، وابحث عن طلب شحن يلائم رحلتك.',
    style: 'photo',
  },
  {
    image: '/homepageCardsImages/moreTrucks.jpg',
    imageAlt: 'صفوف من الشاحنات في ساحة نقل',
    audience: 'مساحة شاحنتك',
    title: 'لا تترك المساحة فارغة',
    description: 'أضف رحلتك لتصل إلى شاحنين يبحثون عن ناقل على الطريق نفسه.',
    style: 'paper',
  },
  {
    image: '/homepageCardsImages/trucks.jpg',
    imageAlt: 'مجموعة من الشاحنات الجاهزة للانطلاق',
    audience: 'شبكة من الناقلين',
    title: 'شاحنات أقرب إلى وجهتك',
    description: 'تعرّف على السائقين المسافرين أصلًا بين مدن الممر.',
    style: 'photo',
  },
  {
    image: '/homepageCardsImages/distelapparath-container-3118783_1920.jpg',
    imageAlt: 'حاويات شحن متراصة في ساحة نقل',
    audience: 'مختلف أنواع البضائع',
    title: 'من الحمولة إلى وجهتها',
    description: 'أضف بيانات البضاعة والوجهة، وابدأ البحث عن وسيلة نقل مناسبة.',
    style: 'mint',
  },
] as const

const CARD_STYLES = {
  paper: 'bg-[#e8efeb] text-[#173d39] border-[#c7d7d1]',
  mint: 'bg-primary text-primary-foreground border-primary/70',
  photo: 'bg-surface-dark text-foreground border-primary/25',
} as const

const GRID_STYLE = {
  backgroundImage:
    'linear-gradient(to right, rgb(0 44 42 / 0.13) 1px, transparent 1px), linear-gradient(to bottom, rgb(0 44 42 / 0.13) 1px, transparent 1px)',
  backgroundSize: '18px 18px',
}

export function HomePromoCards() {
  const headingId = useId()
  const reveal = useRevealOnScroll<HTMLElement>()

  return (
    <section
      ref={reveal}
      data-reveal
      aria-labelledby={headingId}
      className="w-full max-w-7xl"
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-semibold text-primary">كاسكال على الممر</p>
          <h2 id={headingId} className="text-2xl font-bold tracking-tight sm:text-3xl">
            حمولة وشاحنة، على الطريق نفسه
          </h2>
        </div>
        <p className="text-sm text-muted">تتحرك تلقائيًا — ركّز أو مرّر لإيقافها</p>
      </div>

      <div
        dir="rtl"
        role="region"
        aria-label="بطاقات خدمات كاسكال"
        tabIndex={0}
        className="home-promo-viewport overflow-x-auto overscroll-x-contain pb-5 pt-3 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div dir="rtl" className="home-promo-track flex w-max">
          {[false, true].map((isDuplicate) => (
            <ul
              key={String(isDuplicate)}
              aria-hidden={isDuplicate}
              className="home-promo-group flex w-max snap-x snap-mandatory gap-4 pe-4 sm:gap-5 sm:pe-5"
            >
              {PROMO_CARDS.map((card) => (
                <li key={card.image} className="w-[17rem] shrink-0 snap-center sm:w-[18rem]">
                  <article
                    className={`group relative isolate flex h-[27rem] flex-col overflow-hidden rounded-2xl border shadow-card transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:scale-[1.04] hover:z-10 hover:shadow-card-hover motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100 ${CARD_STYLES[card.style]}`}
                  >
                    {card.style === 'photo' ? (
                      <>
                        <img
                          src={card.image}
                          alt={card.imageAlt}
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 -z-10 bg-gradient-to-t from-surface-dark via-surface-dark/65 to-surface-dark/5"
                        />
                      </>
                    ) : (
                      <>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -z-10 opacity-70"
                          style={GRID_STYLE}
                        />
                        <div className="relative z-0 mx-3 mt-3 h-40 overflow-hidden rounded-lg">
                          <img
                            src={card.image}
                            alt={card.imageAlt}
                            loading="lazy"
                            decoding="async"
                            className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                          />
                        </div>
                      </>
                    )}

                    <div className="relative z-10 flex flex-1 flex-col p-5">
                      <p className="mb-3 w-fit rounded-full border border-current/20 bg-black/5 px-3 py-1 text-xs font-semibold">
                        {card.audience}
                      </p>
                      <h3 className="text-xl font-bold leading-snug tracking-tight">
                        {card.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed opacity-80">
                        {card.description}
                      </p>
                      <div className="mt-auto border-t border-current/20 pt-3 text-xs font-semibold opacity-80">
                        {APP_TAGLINE}
                      </div>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
