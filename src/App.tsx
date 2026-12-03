import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { FormEvent, MouseEvent, ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Icon, type IconName } from './Icon'

const ImplantModel = lazy(() => import('./ImplantModel'))

const nav = [
  ['خانه', 'home'], ['خدمات', 'services'], ['کلینیک', 'clinic'], ['گالری', 'gallery'], ['سوالات متداول', 'faq'],
]

const assets = {
  hero: { file: 'hero', width: 1440, height: 960, alt: 'رندر دندان سرامیکی معلق با نور آبی' },
  implant: { file: 'implant', width: 1100, height: 1100, alt: 'رندر تاج سرامیکی، رابط و پایهٔ فلزی ایمپلنت' },
  veneer: { file: 'veneer', width: 1100, height: 1100, alt: 'رندر لمینت‌های ظریف سرامیکی' },
  equipment: { file: 'equipment', width: 1100, height: 733, alt: 'تصویر مفهومی یونیت و میکروسکوپ دندان‌پزشکی' },
  clinic: { file: 'clinic', width: 1440, height: 960, alt: 'تصویر مفهومی فضای پذیرش دنتورا با میز منحنی' },
}
type Asset = keyof typeof assets

const services: { title: string; caption: string; detail: string; icon: IconName; image: Asset }[] = [
  { title: 'ایمپلنت دندان', caption: 'مشاوره برای جایگزینی دندان از دست‌رفته', detail: 'در جلسهٔ مشاوره می‌توانید دربارهٔ گزینه‌های جایگزینی دندان، مدارک مورد نیاز و مراحل برنامه‌ریزی درمان سؤال کنید.', icon: 'implant', image: 'implant' },
  { title: 'طراحی لبخند', caption: 'بررسی فرم، تناسب و رنگ دندان‌ها', detail: 'اگر دربارهٔ شکل یا رنگ دندان‌هایتان پرسشی دارید، تجربه و اولویت خود را در جلسهٔ مشاوره مطرح کنید تا گزینه‌ها بررسی شوند.', icon: 'spark', image: 'veneer' },
  { title: 'ترمیم و مراقبت', caption: 'معاینه، ترمیم و پیگیری سلامت دهان', detail: 'برای معاینه یا پیگیری یک ترمیم می‌توانید این خدمت را انتخاب کنید. برنامهٔ درمان پس از ارزیابی حضوری مشخص می‌شود.', icon: 'tooth', image: 'equipment' },
]

const gallery: { image: Asset; title: string; caption: string }[] = [
  { image: 'clinic', title: 'فضای پذیرش', caption: 'تصویر مفهومی فضای داخلی' },
  { image: 'equipment', title: 'اتاق درمان', caption: 'تصویر مفهومی تجهیزات' },
  { image: 'veneer', title: 'لمینت سرامیکی', caption: 'رندر اختصاصی سرامیک' },
]

const faq = [
  ['آیا فرم رزرو واقعاً نوبت ثبت می‌کند؟', 'در این نسخه می‌توانید روند پرکردن و اعتبارسنجی فرم را امتحان کنید. اطلاعات به سرور ارسال نمی‌شود و نوبتی تعیین نمی‌شود.'],
  ['برای جلسهٔ مشاوره چه مدارکی آماده کنم؟', 'در صورت داشتن پرونده یا تصاویر قبلی، می‌توانید دربارهٔ مدارک لازم هنگام هماهنگی با مرکز درمانی سؤال کنید.'],
  ['هزینهٔ خدمات چطور مشخص می‌شود؟', 'این سایت تعرفه‌ای نمایش نمی‌دهد. هزینه به نتیجهٔ ارزیابی و طرح درمان بستگی دارد و باید از مرکز درمانی استعلام شود.'],
  ['آیا تصاویر، فضای واقعی یک کلینیک را نشان می‌دهند؟', 'تصاویر گالری و رندرهای سه‌بعدی برای معرفی بصری طرح دنتورا ساخته شده‌اند و نمای مفهومی هستند.'],
]

function Image({ name, eager = false, className }: { name: Asset; eager?: boolean; className?: string }) {
  const { file, width, height, alt } = assets[name]
  return <img className={className} src={'./media/' + file + '.webp'} width={width} height={height} alt={alt}
    loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined}
    srcSet={name === 'hero' ? './media/hero-small.webp 720w, ./media/hero.webp 1440w' : undefined}
    sizes={name === 'hero' ? '(max-width: 760px) 100vw, 65vw' : undefined} />
}

function Logo() {
  return <a className="brand" href="#home" aria-label="DENTORA، صفحهٔ اصلی" dir="ltr"><Icon name="tooth" /><span lang="en">DENTORA</span></a>
}

function Arrow({ direction = 'left' }: { direction?: 'left' | 'down' | 'upright' }) {
  return <Icon name={direction} />
}

type Overlay = { kind: 'service' | 'gallery'; index: number; source: HTMLButtonElement }
type FormFields = 'name' | 'phone' | 'service'
type FormErrors = Partial<Record<FormFields, string>>
const fieldOrder: FormFields[] = ['name', 'phone', 'service']

function Booking({ selected, onSelect }: { selected: string; onSelect: (value: string) => void }) {
  const [interactive, setInteractive] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [complete, setComplete] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const feedback = useRef<HTMLParagraphElement>(null)

  useEffect(() => { setInteractive(true) }, [])

  useEffect(() => {
    if (complete) feedback.current?.focus()
  }, [complete])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const name = String(fields.get('name') ?? '').trim()
    const phone = String(fields.get('phone') ?? '').replace(/[۰-۹٠-٩]/g, digit => String('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(digit) % 10)).replace(/[\s()-]/g, '')
    const next: FormErrors = {}
    if (name.length < 3 || !/\p{L}/u.test(name)) next.name = 'نام و نام خانوادگی را وارد کنید.'
    if (!/^(?:0|\+98|0098)9\d{9}$/.test(phone)) next.phone = 'شمارهٔ همراه ایران را وارد کنید. نمونه ۰۹۱۲۳۴۵۶۷۸۹'
    if (!fields.get('service')) next.service = 'یک خدمت انتخاب کنید.'
    setErrors(next)

    const invalid = fieldOrder.find(field => next[field])
    if (invalid) {
      setComplete(false)
      const input = formRef.current?.elements.namedItem(invalid) as HTMLElement | null
      input?.focus()
      return
    }
    event.currentTarget.reset()
    onSelect('')
    setComplete(true)
  }

  return <section className="booking section" id="booking" aria-labelledby="booking-title">
    <div className="frame booking-grid">
      <div data-reveal>
        <p className="eyebrow"><span /> رزرو نوبت</p>
        <h2 id="booking-title">اولین قدم برای<br/>لبخندتان.</h2>
        <p id="demo-notice">این فرم نمایشی است. برای امتحان آن از اطلاعات نمونه استفاده کنید. داده‌ها ارسال یا ذخیره نمی‌شوند.</p>
      </div>
      <form ref={formRef} noValidate onSubmit={submit} aria-describedby="demo-notice" onChange={() => complete && setComplete(false)}>
        <div className="field-pair">
          <div className="field">
            <label htmlFor="patient-name">نام و نام خانوادگی</label>
            <input id="patient-name" name="name" disabled={!interactive} required maxLength={90} autoComplete="off" placeholder="نام کامل" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'err-name' : undefined} />
            {errors.name && <span className="field-error" id="err-name" role="alert">{errors.name}</span>}
          </div>
          <div className="field">
            <label htmlFor="patient-phone">شماره همراه</label>
            <input id="patient-phone" name="phone" type="tel" inputMode="tel" disabled={!interactive} required maxLength={24} autoComplete="off" dir="ltr" placeholder="۰۹۱۲۳۴۵۶۷۸۹" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'err-phone' : undefined} />
            {errors.phone && <span className="field-error" id="err-phone" role="alert">{errors.phone}</span>}
          </div>
        </div>
        <div className="field">
          <label htmlFor="patient-service">خدمت مورد نظر</label>
          <select id="patient-service" name="service" value={selected} disabled={!interactive} required onChange={event => onSelect(event.target.value)} aria-invalid={Boolean(errors.service)} aria-describedby={errors.service ? 'err-service' : undefined}>
            <option value="">انتخاب خدمت</option>
            {services.map(service => <option key={service.title}>{service.title}</option>)}
            <option>مشاورهٔ اولیه</option>
          </select>
          {errors.service && <span className="field-error" id="err-service" role="alert">{errors.service}</span>}
        </div>
        <button className="button button-dark" type="submit" disabled={!interactive}>آزمایش درخواست نوبت <Arrow /></button>
        {complete && <p className="form-feedback" ref={feedback} tabIndex={-1} role="status">اعتبارسنجی موفق بود. این درخواست نمایشی است و نوبتی ثبت نشد.</p>}
      </form>
    </div>
  </section>
}

function DetailDialog({ overlay, index, setIndex, close, book }: {
  overlay: Overlay | null; index: number; setIndex: (next: number) => void; close: () => void; book: (title: string) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const pane = useRef<HTMLDivElement>(null)
  const tween = useRef<gsap.core.Tween | null>(null)
  const rect = useRef('')
  const afterClose = useRef<(() => void) | null>(null)

  function dismiss(action?: () => void) {
    if (afterClose.current || !dialog.current?.open) return
    afterClose.current = action ?? close
    tween.current?.kill()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) dialog.current.close()
    else tween.current = gsap.to(pane.current, {
      clipPath: rect.current, opacity: 0.6, duration: 0.32, ease: 'power2.inOut',
      onComplete: () => dialog.current?.close(),
    })
  }

  useEffect(() => {
    const element = dialog.current
    if (!overlay || !element || element.open) return
    const box = overlay.source.getBoundingClientRect()
    rect.current = 'inset(' + Math.max(0, box.top) + 'px ' + Math.max(0, innerWidth - box.right) + 'px ' + Math.max(0, innerHeight - box.bottom) + 'px ' + Math.max(0, box.left) + 'px round 4px)'
    element.showModal()
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tween.current = gsap.fromTo(pane.current, { clipPath: rect.current, opacity: 0.6 },
        { clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1, duration: 0.54, ease: 'power3.inOut', clearProps: 'clipPath,opacity' })
    }
    return () => { tween.current?.kill() }
  }, [overlay])

  const service = overlay?.kind === 'service' ? services[overlay.index] : null
  const slide = overlay?.kind === 'gallery' ? gallery[index] : null

  return <dialog ref={dialog} className="detail-dialog" aria-labelledby="detail-title"
    onCancel={event => { event.preventDefault(); dismiss() }}
    onClose={() => {
      gsap.set(pane.current, { clearProps: 'clipPath,opacity' })
      overlay?.source.focus({ preventScroll: true })
      const action = afterClose.current ?? close
      afterClose.current = null
      action()
    }}>
    <div className="detail-pane" ref={pane}>
      <button className="icon-btn dialog-close" aria-label="بستن پنجره" onClick={() => dismiss()}><Icon name="close"/></button>
      {service && <div className="detail-layout frame">
        <div><p className="eyebrow"><span /> خدمات دنتورا</p><h2 id="detail-title">{service.title}</h2><p>{service.detail}</p>
          <button className="button button-blue" onClick={() => dismiss(() => book(service.title))}>درخواست مشاوره <Arrow /></button>
        </div>
        <Image name={service.image} />
      </div>}
      {slide && <div className="gallery-dialog frame">
        <Image key={slide.image} name={slide.image} />
        <div className="gallery-dialog-bar">
          <div aria-live="polite"><h2 id="detail-title">{slide.title}</h2><p>{slide.caption}</p></div>
          <div className="gallery-controls">
            <button type="button" className="icon-btn previous" aria-label="تصویر قبلی" onClick={() => setIndex((index + gallery.length - 1) % gallery.length)}><Arrow /></button>
            <button type="button" className="icon-btn" aria-label="تصویر بعدی" onClick={() => setIndex((index + 1) % gallery.length)}><Arrow /></button>
          </div>
        </div>
      </div>}
    </div>
  </dialog>
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="eyebrow"><span /> {children}</p>
}

export function App() {
  const scope = useRef<HTMLDivElement>(null)
  const [menu, setMenu] = useState(false)
  const [model, setModel] = useState(false)
  const [overlay, setOverlay] = useState<Overlay | null>(null)
  const [galleryIndex, setGalleryIndex] = useState(0)
  const [selected, setSelected] = useState('')

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('[data-intro]', { y: 25, opacity: 0, duration: 0.88, stagger: 0.105, ease: 'power3.out', clearProps: 'transform,opacity' })
      gsap.to('.hero-art', { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.fromTo('.implant-static', { rotationY: -10, rotationX: 8, y: 18 }, {
        rotationY: 10, rotationX: -5, y: -18, ease: 'none',
        scrollTrigger: { trigger: '.implant', start: 'top bottom', end: 'bottom top', scrub: true },
      })
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(element => {
        const children = [...element.querySelectorAll<HTMLElement>('[data-stagger]')]
        gsap.from(children.length ? children : element, {
          y: 24, opacity: 0, stagger: 0.085, duration: 0.65, ease: 'power2.out',
          scrollTrigger: { trigger: element, start: 'top 91%', toggleActions: 'play none none reverse' },
        })
      })
    }, scope)
    return () => motion.revert()
  }, [])

  useEffect(() => {
    const menuMedia = matchMedia('(min-width: 901px)')
    const collapse = () => { if (menuMedia.matches) setMenu(false) }
    menuMedia.addEventListener('change', collapse)
    return () => menuMedia.removeEventListener('change', collapse)
  }, [])

  function show(event: MouseEvent<HTMLButtonElement>, kind: Overlay['kind'], index: number) {
    if (kind === 'gallery') setGalleryIndex(index)
    setOverlay({ kind, index, source: event.currentTarget })
  }

  function book(title: string) {
    setOverlay(null)
    setSelected(title)
    history.pushState(null, '', '#booking')
    document.getElementById('booking-title')?.scrollIntoView({ block: 'center' })
    document.getElementById('patient-name')?.focus({ preventScroll: true })
  }

  return <div ref={scope}>
    <a className="skip" href="#main">رفتن به محتوای اصلی</a>
    <header className="site-header" id="home">
      <div className="frame header-inner">
        <Logo />
        <button type="button" className="icon-btn menu-toggle" aria-label={menu ? 'بستن منو' : 'باز کردن منو'} aria-expanded={menu} aria-controls="primary-nav" onClick={() => setMenu(!menu)}><Icon name={menu ? 'close' : 'menu'} /></button>
        <nav id="primary-nav" className={menu ? 'primary-nav open' : 'primary-nav'} aria-label="منوی اصلی" onKeyDown={event => {
          if (event.key === 'Escape' && menu) {
            setMenu(false)
            scope.current?.querySelector<HTMLButtonElement>('.menu-toggle')?.focus()
          }
        }}>
          {nav.map(([title, id]) => <a key={id} href={'#' + id} className={id === 'home' ? 'home-link' : undefined} onClick={() => setMenu(false)}>{title}</a>)}
        </nav>
        <a className="button header-book" href="#booking">رزرو نوبت <Arrow direction="upright" /></a>
      </div>
    </header>
    <main id="main">
      <section className="hero dark" aria-labelledby="hero-title">
        <div className="hero-art"><Image name="hero" eager /></div>
        <div className="hero-grid frame">
          <div className="hero-copy">
            <p className="eyebrow" data-intro><span /> کلینیک دندان‌پزشکی دنتورا</p>
            <h1 id="hero-title" data-intro>لبخند شما،<br/><em>هنر ماست.</em></h1>
            <p className="hero-description" data-intro>از مراقبت روزمره تا طراحی لبخند، با خدمات دنتورا و مسیر درخواست مشاوره آشنا شوید.</p>
            <div className="hero-actions" data-intro>
              <a className="button button-blue" href="#booking">درخواست نوبت <Arrow /></a>
              <a className="hero-secondary" href="#services">مشاهدهٔ خدمات <Arrow direction="down" /></a>
            </div>
          </div>
          <a className="hero-scroll" href="#services" aria-label="پیمایش به بخش خدمات"><Arrow direction="down" /></a>
        </div>
      </section>

      <section className="section services" id="services" aria-labelledby="services-title">
        <div className="frame">
          <div className="section-head" data-reveal>
            <div><SectionLabel>خدمات دنتورا</SectionLabel><h2 id="services-title">برای هر لبخند.</h2></div>
            <p>خدمت مورد نظرتان را انتخاب کنید و با مسیر مشاوره آشنا شوید.</p>
          </div>
          <div className="service-grid" data-reveal>
            {services.map((service, index) => <article data-stagger key={service.title}>
              <button className="service-card" type="button" onClick={event => show(event, 'service', index)} aria-haspopup="dialog">
                <span className="service-icon"><Icon name={service.icon}/></span>
                <span className="service-card-copy"><strong>{service.title}</strong><span>{service.caption}</span></span>
                <span className="service-link" aria-hidden="true"><Arrow direction="upright" /></span>
              </button>
            </article>)}
          </div>
        </div>
      </section>

      <section className="implant dark section" id="implant" aria-labelledby="implant-title">
        <div className="frame split-layout">
          <div className="implant-copy" data-reveal>
            <SectionLabel>ایمپلنت دندان</SectionLabel>
            <h2 id="implant-title">از پایه<br /><em>تا تاج.</em></h2>
            <p>اجزای ایمپلنت را از زاویه‌های مختلف ببینید و اتصال پایه، رابط و تاج را در مدل سه‌بعدی بررسی کنید.</p>
            <button className="button button-outline" aria-expanded={model} aria-controls="implant-visual" onClick={() => setModel(!model)}>
              {model ? 'بازگشت به تصویر' : 'مشاهدهٔ مدل سه‌بعدی'} <Icon name="cube" />
            </button>
          </div>
          <div className="implant-visual" id="implant-visual">
            <div className="implant-static" hidden={model}><Image name="implant" /></div>
            {model && <Suspense fallback={<div className="model-loading" role="status">در حال بارگذاری مدل…</div>}><ImplantModel fallback={<Image name="implant" />} /></Suspense>}
          </div>
        </div>
      </section>

      <section className="section clinic" id="clinic" aria-labelledby="clinic-title">
        <div className="frame split-layout">
          <div data-reveal>
            <SectionLabel>فضا و تجهیزات</SectionLabel>
            <h2 id="clinic-title">درون دنتورا.</h2>
            <p>طرح مفهومی دنتورا از پذیرش تا اتاق درمان بر نور طبیعی، خوانایی فضا و چیدمان دقیق تجهیزات تمرکز دارد.</p>
            <a className="text-link" href="#gallery">دیدن گالری کلینیک <Arrow /></a>
          </div>
          <figure data-reveal><Image name="clinic" /><figcaption>طرح مفهومی فضای پذیرش دنتورا</figcaption></figure>
        </div>
      </section>

      <section className="section gallery" id="gallery" aria-labelledby="gallery-title">
        <div className="frame">
          <div className="section-head" data-reveal>
            <div><SectionLabel>تصاویر اختصاصی</SectionLabel><h2 id="gallery-title">گالری دنتورا.</h2></div>
            <p>تصاویر را برای مشاهده در اندازهٔ بزرگ‌تر باز کنید.</p>
          </div>
          <div className="gallery-grid" data-reveal>
            {gallery.map((item, index) => <button data-stagger key={item.image} aria-haspopup="dialog" className="gallery-card" onClick={event => show(event, 'gallery', index)}>
              <div><Image name={item.image} /></div>
              <span>{item.title}<Arrow direction="upright" /></span>
            </button>)}
          </div>
        </div>
      </section>

      <section className="section faq" id="faq" aria-labelledby="faq-title">
        <div className="frame split-layout">
          <div data-reveal><SectionLabel>پیش از رزرو</SectionLabel><h2 id="faq-title">سوالات<br /> متداول.</h2></div>
          <div className="faq-list" data-reveal>
            {faq.map(([question, answer]) => <details key={question} data-stagger>
              <summary>{question}<span className="faq-plus" aria-hidden="true"><Icon name="plus"/></span></summary><p>{answer}</p>
            </details>)}
          </div>
        </div>
      </section>
      <Booking selected={selected} onSelect={setSelected} />
    </main>
    <footer className="footer dark">
      <div className="frame">
        <div className="footer-main">
          <div><Logo/><p>وب‌سایت مفهومی دندان‌پزشکی دنتورا</p></div>
          <nav aria-label="پیوندهای فوتر"><a href="#services">خدمات</a><a href="#clinic">کلینیک</a><a href="#faq">سوالات متداول</a><a href="#booking">رزرو نوبت</a></nav>
          <a className="icon-btn to-top" href="#home" aria-label="بازگشت به بالای صفحه"><Arrow direction="down" /></a>
        </div>
        <p className="footer-note">دنتورا · طراحی و تصویرسازی اختصاصی</p>
      </div>
    </footer>
    <DetailDialog overlay={overlay} index={galleryIndex} setIndex={setGalleryIndex} close={() => setOverlay(null)} book={book} />
  </div>
}
