import { useState } from 'react'

// Backend ka base URL. Visit form jis tarah API call karta hai, wahi tareeka yaha use karna.
const API = import.meta.env.VITE_API_URL 

// Pricing (client ke Netlify page ke hisaab se). Badalna ho to sirf yahan badlo.
const PRICE = 85 // founding price, ₹ per kg
const MRP = 130 // purana price, ₹ per kg
const FREE_DELIVERY_KG = 10 // is kg ya usse zyada par free delivery
const money = (n) => `₹${n.toLocaleString('en-IN')}`

const wrap = 'mx-auto w-full max-w-[1140px] px-6 md:px-10'
const eyebrow = 'text-[11px] font-bold uppercase tracking-[3px] text-[#8A6420]'
const h2 = "font-['Fraunces',Georgia,serif] text-[34px] font-normal leading-[1.15] md:text-[40px] lg:text-[46px]"
const p = 'text-base leading-[1.7] text-[#4A5248]'
const sec = 'py-16 md:py-[88px] lg:py-[110px]'
const input = 'h-12 w-full rounded-[14px] border border-[#CFC4AD] bg-[#F5F1E8] px-4 text-[15px] text-[#17261C] outline-none focus:border-[#17261C]'
const label = 'mb-2 block text-[13px] font-semibold text-[#17261C]'
const errText = 'mt-1.5 text-[12px] font-semibold text-[#A33A2A]'
const chip = (on) =>
  `h-11 rounded-[22px] border px-5 text-sm font-semibold ${
    on ? 'border-[#17261C] bg-[#17261C] text-[#F5F1E8]' : 'border-[#CFC4AD] text-[#17261C] hover:border-[#17261C]'
  }`

const QTY = ['2', '5', '10', '20']
const BUSINESS = ['Shop', 'Restaurant / hotel', 'Wholesale']
const AREAS = ['Mohali', 'Kharar', 'Gharuan', 'Morinda', 'Chandigarh'] // Netlify page ke delivery areas

const howItWorks = [
  ['1', 'Tell us what you need', 'Quantity, how often and where to deliver.'],
  ['2', 'We confirm on WhatsApp', 'Availability and delivery day. No advance payment.'],
  ['3', 'Harvested and delivered fresh', 'Picked for your order and sent straight from our Mohali farm.'],
]

const empty = {
  qty: '5',
  customQty: '',
  frequency: 'once',
  where: '', // area chip ka naam, ya 'other', ya 'pickup'
  village: '',
  address: '',
  name: '',
  phone: '',
  isBusiness: false,
  businessType: '',
  note: '',
  website: '', // honeypot, khali rehna chahiye
}

export default function PreOrderForm() {
  const [f, setF] = useState(empty)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | done | error
  const [reference, setReference] = useState('')

  const set = (key, value) => setF((prev) => ({ ...prev, [key]: value }))
  const quantityKg = f.qty === 'other' ? Number(f.customQty) : Number(f.qty)
  const validQty = quantityKg >= 1
  const total = validQty ? quantityKg * PRICE : 0
  const saving = validQty ? quantityKg * (MRP - PRICE) : 0
  const isPickup = f.where === 'pickup'
  const isOther = f.where === 'other'
  const areaName = isPickup ? 'Pickup · Mohali' : isOther ? f.village.trim() : f.where
  const freeDelivery = validQty && !isPickup && quantityKg >= FREE_DELIVERY_KG

  function validate() {
    const e = {}
    if (!validQty) e.qty = 'Enter at least 1 kg'
    if (!f.where) e.where = 'Choose where to deliver, or pickup'
    if (isOther && !f.village.trim()) e.village = 'Enter your village name'
    if (f.where && !isPickup && f.address.trim().length < 5) e.address = 'Enter your full delivery address'
    if (!f.name.trim()) e.name = 'Enter your name'
    if (!/^[6-9]\d{9}$/.test(f.phone.trim())) e.phone = 'Enter a valid 10-digit WhatsApp number'
    if (f.isBusiness && !f.businessType) e.businessType = 'Choose one'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function submit(ev) {
    ev.preventDefault()
    if (status === 'sending' || !validate()) return
    setStatus('sending')
    try {
      const res = await fetch(`${API}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product: 'English Cucumber',
          quantityKg,
          pricePerKg: PRICE,
          total,
          frequency: f.frequency,
          deliveryType: isPickup ? 'pickup' : 'delivery',
          area: areaName,
          address: isPickup ? '' : f.address.trim(),
          name: f.name.trim(),
          phone: f.phone.trim(),
          isBusiness: f.isBusiness,
          businessType: f.isBusiness ? f.businessType : '',
          note: f.note.trim(),
          website: f.website,
        }),
      })
      if (!res.ok) throw new Error('Request failed')
      const data = await res.json()
      setReference(data.reference || '')
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  function reset() {
    setF(empty)
    setErrors({})
    setReference('')
    setStatus('idle')
  }

  return (
    <section id="pre-order" className={`${sec} scroll-mt-4 bg-[#EDE6D8]`}>
      <div className={`${wrap} flex flex-col gap-10 lg:flex-row lg:gap-[72px]`}>
        {/* Left: intro */}
        <div className="flex flex-col gap-[22px] lg:w-[42%] lg:shrink-0">
          <span className={eyebrow}>Pre-order</span>
          <h2 className={h2}>Reserve our first cucumbers</h2>
          <p className={p}>
            English cucumber from our Mohali polyhouse, limited first harvest in December 2026. Tell us what you need and we will confirm on WhatsApp.
          </p>

          {/* Price */}
          <div className="rounded-2xl bg-[#F5F1E8] p-5">
            <span className="block text-[10px] font-bold uppercase tracking-[2px] text-[#6B6455]">Founding price</span>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3">
              <span className="font-['Fraunces',Georgia,serif] text-[38px] leading-none text-[#17261C]">{money(PRICE)}/kg</span>
              <s className="text-lg text-[#6B6455]">{money(MRP)}</s>
            </div>
            <p className="mt-3 text-[13px] leading-[1.6] text-[#4A5248]">
              No advance. Pay online after we confirm. Free delivery on {FREE_DELIVERY_KG} kg or more.
            </p>
          </div>

          <div className="border-b border-[#DCD2BE]">
            {howItWorks.map(([n, title, text]) => (
              <div key={n} className="flex gap-[18px] border-t border-[#DCD2BE] py-5">
                <span className="w-[34px] shrink-0 font-['Fraunces',serif] text-xl text-[#8A6420]">{n}</span>
                <div>
                  <b className="mb-1.5 block text-base">{title}</b>
                  <span className="text-sm leading-[1.6] text-[#4A5248]">{text}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: form / success */}
        <div className="rounded-3xl bg-[#F5F1E8] p-6 md:p-8 lg:flex-1">
          {status === 'done' ? (
            <div className="flex flex-col gap-4 py-6">
              <span className={eyebrow}>Order received</span>
              <h3 className="font-['Fraunces',Georgia,serif] text-[30px] font-normal leading-tight">Thank you, {f.name.trim().split(' ')[0]}.</h3>
              <p className={p}>We will message you on WhatsApp to confirm availability and delivery day. After that you can pay online by UPI, card or netbanking.</p>
              {reference && (
                <div className="rounded-2xl bg-[#EDE6D8] p-5">
                  <span className="block text-[10px] font-bold uppercase tracking-[2px] text-[#6B6455]">Your reference</span>
                  <span className="mt-1 block text-xl font-bold">{reference}</span>
                </div>
              )}
              <button
                type="button"
                onClick={reset}
                className="mt-2 flex h-[50px] w-fit items-center justify-center rounded-[25px] border border-[#17261C] px-7 text-[15px] font-semibold text-[#17261C]"
              >
                Place another order
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="flex flex-col gap-6">
              {/* honeypot */}
              <input
                type="text"
                name="website"
                value={f.website}
                onChange={(e) => set('website', e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[9999px] h-0 w-0 opacity-0"
              />

              <div>
                <span className={label}>How much? ({money(PRICE)}/kg)</span>
                <div className="flex flex-wrap gap-2">
                  {QTY.map((q) => (
                    <button key={q} type="button" onClick={() => set('qty', q)} className={chip(f.qty === q)}>
                      {q} kg
                    </button>
                  ))}
                  <button type="button" onClick={() => set('qty', 'other')} className={chip(f.qty === 'other')}>
                    Other
                  </button>
                </div>
                {f.qty === 'other' && (
                  <input
                    type="number"
                    min="1"
                    inputMode="numeric"
                    placeholder="Any quantity in kg, e.g. 7" step="0.5"
                    value={f.customQty}
                    onChange={(e) => set('customQty', e.target.value)}
                    className={`${input} mt-3 md:w-[220px]`}
                  />
                )}
                {errors.qty && <p className={errText}>{errors.qty}</p>}
              </div>

              <div>
                <span className={label}>How often?</span>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => set('frequency', 'once')} className={chip(f.frequency === 'once')}>
                    Just once
                  </button>
                  <button type="button" onClick={() => set('frequency', 'weekly')} className={chip(f.frequency === 'weekly')}>
                    Every week
                  </button>
                </div>
              </div>

              <div>
                <span className={label}>Where?</span>
                <div className="flex flex-wrap gap-2">
                  {AREAS.map((a) => (
                    <button key={a} type="button" onClick={() => set('where', a)} className={chip(f.where === a)}>
                      {a}
                    </button>
                  ))}
                  <button type="button" onClick={() => set('where', 'other')} className={chip(isOther)}>
                    Other village
                  </button>
                  <button type="button" onClick={() => set('where', 'pickup')} className={chip(isPickup)}>
                    Pickup · Mohali
                  </button>
                </div>
                {errors.where && <p className={errText}>{errors.where}</p>}
              </div>

              {isOther && (
                <div>
                  <label htmlFor="po-village" className={label}>Village name</label>
                  <input id="po-village" className={input} value={f.village} onChange={(e) => set('village', e.target.value)} />
                  {errors.village && <p className={errText}>{errors.village}</p>}
                </div>
              )}

              {f.where && !isPickup && (
                <div>
                  <label htmlFor="po-address" className={label}>Delivery address</label>
                  <textarea
                    id="po-address"
                    rows={3}
                    className={`${input} h-auto py-3`}
                    value={f.address}
                    onChange={(e) => set('address', e.target.value)}
                  />
                  {errors.address && <p className={errText}>{errors.address}</p>}
                </div>
              )}

              {isPickup && (
                <p className="rounded-2xl bg-[#EDE6D8] p-4 text-[14px] leading-[1.6] text-[#4A5248]">
                  Pickup from Mohali, Punjab. We confirm the pickup time on WhatsApp.
                </p>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="po-name" className={label}>Your name</label>
                  <input id="po-name" className={input} value={f.name} onChange={(e) => set('name', e.target.value)} />
                  {errors.name && <p className={errText}>{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="po-phone" className={label}>WhatsApp number</label>
                  <div className="flex gap-2">
                    <span className="flex h-12 items-center rounded-[14px] border border-[#CFC4AD] px-3 text-[15px] text-[#4A5248]">+91</span>
                    <input
                      id="po-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      className={input}
                      value={f.phone}
                      onChange={(e) => set('phone', e.target.value.replace(/\D/g, ''))}
                    />
                  </div>
                  {errors.phone && <p className={errText}>{errors.phone}</p>}
                </div>
              </div>

              <div>
                <label className="flex cursor-pointer items-center gap-3 text-[14px] font-semibold">
                  <input
                    type="checkbox"
                    checked={f.isBusiness}
                    onChange={(e) => set('isBusiness', e.target.checked)}
                    className="h-[18px] w-[18px] accent-[#17261C]"
                  />
                  I'm ordering for a shop, restaurant or business
                </label>
                {f.isBusiness && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {BUSINESS.map((b) => (
                      <button key={b} type="button" onClick={() => set('businessType', b)} className={chip(f.businessType === b)}>
                        {b}
                      </button>
                    ))}
                  </div>
                )}
                {errors.businessType && <p className={errText}>{errors.businessType}</p>}
              </div>

              <div>
                <label htmlFor="po-note" className={label}>Note (optional)</label>
                <textarea
                  id="po-note"
                  rows={2}
                  className={`${input} h-auto py-3`}
                  value={f.note}
                  onChange={(e) => set('note', e.target.value)}
                />
              </div>

              {/* Order total */}
              <div className="rounded-2xl bg-[#EDE6D8] p-5">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-[2px] text-[#6B6455]">Your order</span>
                    <span className="mt-1 block text-[13px] text-[#4A5248]">
                      {validQty ? `${quantityKg} kg × ${money(PRICE)}` : 'Choose a quantity'}
                    </span>
                  </div>
                  <span className="font-['Fraunces',Georgia,serif] text-[34px] leading-none text-[#17261C]">{money(total)}</span>
                </div>
                {validQty && (
                  <p className="mt-3 text-[13px] font-semibold text-[#17261C]">
                    You save {money(saving)} on the founding price.
                  </p>
                )}
                <p className="mt-1 text-[13px] text-[#4A5248]">
                  {isPickup
                    ? 'Pickup from Mohali.'
                    : freeDelivery
                    ? 'Free delivery included.'
                    : `Free delivery on ${FREE_DELIVERY_KG} kg or more.`}
                </p>
              </div>

              {status === 'error' && (
                <p className="rounded-2xl bg-[#F3DAD3] p-4 text-[14px] font-semibold text-[#7A2A1C]">
                  Something went wrong and your order was not sent. Please try again in a moment.
                </p>
              )}

              <div className="flex flex-col gap-3">
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="flex h-[54px] items-center justify-center rounded-[27px] bg-[#17261C] px-7 text-[15px] font-bold text-[#F5F1E8] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === 'sending' ? 'Sending…' : 'Place pre-order'}
                </button>
                <p className="text-[13px] leading-[1.6] text-[#6B6455]">
                  No payment now. We confirm on WhatsApp, then you pay by UPI, card or netbanking in one tap.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}