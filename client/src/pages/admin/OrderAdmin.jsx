import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../../api/axios.js'
import AdminNavbar from '../../components/AdminNavbar.jsx'

const tabs = [
  ['pending', 'Pending'],
  ['confirmed', 'Confirmed'],
  ['delivered', 'Delivered'],
  ['cancelled', 'Cancelled'],
]
const tabLabel = Object.fromEntries(tabs)

const badgeStyle = {
  pending: 'bg-[#F3E3C8] text-[#5C4213]',
  confirmed: 'bg-[#DCE3EC] text-[#26405E]',
  delivered: 'bg-[#D9E6BF] text-[#2F4A17]',
  cancelled: 'bg-[#EFD6D0] text-[#7A2616]',
}

const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`

function OrderAdmin() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('pending')
  const [selectedId, setSelectedId] = useState(null)
  const navigate = useNavigate()

  const token = () => localStorage.getItem('token')

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const t = token()
        if (!t) {
          navigate('/admin/login')
          return
        }
        const res = await axios.get('/orders', { headers: { Authorization: `Bearer ${t}` } })
        setOrders(res.data)
      } catch (err) {
        navigate('/admin/login')
      } finally {
        setLoading(false)
      }
    }
    fetchOrders()
  }, [navigate])

  const setStatus = async (id, status) => {
    try {
      const res = await axios.put(`/orders/${id}`, { status }, { headers: { Authorization: `Bearer ${token()}` } })
      setOrders(orders.map((o) => (o._id === id ? res.data : o)))
      setTab(status)
    } catch (err) {
      console.log(err)
    }
  }

  const list = orders.filter((o) => o.status === tab)
  const countFor = (s) => orders.filter((o) => o.status === s).length
  const selected = list.find((o) => o._id === selectedId) || list[0]

  const whereLabel = (o) => (o.deliveryType === 'pickup' ? 'Pickup · Mohali' : o.area)
  const freqLabel = (o) => (o.frequency === 'weekly' ? 'Every week' : 'Just once')

  const waLink = (o) => {
    const first = o.name.split(' ')[0]
    const text =
      o.status === 'pending'
        ? `Hi ${first}, thank you for your Farmacy pre-order (${o.reference}) for ${o.quantityKg} kg English cucumber. Total ${money(o.total)}. Can we confirm your delivery details?`
        : `Hi ${first}, an update on your Farmacy order (${o.reference}).`
    return `https://wa.me/91${o.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(text)}`
  }

  return (
    <div className="min-h-screen bg-[#F2EDE3]">
      <AdminNavbar />

      {loading ? (
        <p className="p-8 text-sm text-[#7A7560]">Loading...</p>
      ) : (
        <div className="flex flex-col lg:h-[calc(100vh-73px)] lg:flex-row lg:overflow-hidden">
          {/* SIDEBAR */}
          <aside className="flex shrink-0 flex-col gap-7 bg-[#0F1A13] p-5 lg:w-[240px] lg:p-8">
            <div className="flex flex-col">
              <span className="font-['Fraunces',Georgia,serif] text-xl tracking-[4px] text-[#F5F1E8]">FARMACY</span>
              <span className="text-[10px] font-semibold tracking-[3px] text-[#C9A45C]">ORDER DESK</span>
            </div>
            <div className="flex flex-row gap-1.5 overflow-x-auto lg:flex-col lg:overflow-visible">
              {tabs.map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => { setTab(key); setSelectedId(null) }}
                  className={`flex shrink-0 items-center justify-between gap-4 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold ${
                    tab === key ? 'bg-[#F5F1E8] text-[#17261C]' : 'bg-transparent text-[#D9D2C2] hover:bg-[#1A2A1F]'
                  }`}
                >
                  <span>{label}</span>
                  <span className="text-xs font-bold">{countFor(key)}</span>
                </button>
              ))}
            </div>
            <div className="hidden flex-col gap-2 text-xs leading-[1.6] text-[#8C8574] lg:mt-auto lg:flex">
              <span>Confirm availability on WhatsApp first, then mark the order Confirmed.</span>
              <span>Payment is collected online after confirmation.</span>
            </div>
          </aside>

          {/* LIST */}
          <section className="flex shrink-0 flex-col gap-4 border-b border-[#DCD2BE] p-5 lg:w-[380px] lg:overflow-y-auto lg:border-b-0 lg:border-r lg:p-6">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-[3px] text-[#8A6420]">Pre-orders</span>
              <h1 className="font-['Fraunces',Georgia,serif] text-2xl font-normal text-[#17261C]">{tabLabel[tab]}</h1>
            </div>

            {list.length === 0 ? (
              <p className="text-sm text-[#6B6455]">Nothing here right now.</p>
            ) : (
              <div className="flex flex-col gap-2.5">
                {list.map((o) => (
                  <button
                    key={o._id}
                    onClick={() => setSelectedId(o._id)}
                    className={`flex flex-col gap-1.5 rounded-2xl p-4 text-left ${
                      selected?._id === o._id ? 'border-2 border-[#17261C] bg-white' : 'border border-[#DCD2BE] bg-[#EDE6D8]'
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[15px] font-bold text-[#17261C]">{o.name}</span>
                      <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badgeStyle[o.status]}`}>
                        {tabLabel[o.status]}
                      </span>
                    </span>
                    <span className="text-[13px] text-[#4A5248]">{o.quantityKg} kg · {money(o.total)} · {freqLabel(o)}</span>
                    <span className="text-xs text-[#6B6455]">{whereLabel(o)} · received {new Date(o.createdAt).toLocaleDateString('en-IN')}</span>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* DETAIL */}
          <section className="flex-1 p-5 lg:overflow-y-auto lg:p-10">
            {!selected ? (
              <p className="text-sm text-[#6B6455]">Select an order to see details.</p>
            ) : (
              <div className="flex max-w-[640px] flex-col gap-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold text-[#8A6420]">{selected.reference}</span>
                    <h2 className="font-['Fraunces',Georgia,serif] text-[32px] font-normal leading-tight text-[#17261C]">{selected.name}</h2>
                    <span className="text-sm text-[#4A5248]">
                      +91 {selected.phone}
                      {selected.isBusiness ? ` · ${selected.businessType || 'Business'}` : ''}
                    </span>
                  </div>
                  <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${badgeStyle[selected.status]}`}>
                    {tabLabel[selected.status]}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {[
                    ['Product', selected.product],
                    ['Quantity', `${selected.quantityKg} kg`],
                    ['Total', `${money(selected.total)} (${money(selected.pricePerKg)}/kg)`],
                    ['Frequency', freqLabel(selected)],
                    ['Delivery', selected.deliveryType === 'pickup' ? 'Pickup' : 'Home delivery'],
                    ['Area', whereLabel(selected)],
                  ].map(([k, v]) => (
                    <div key={k} className="flex flex-col gap-1 rounded-2xl bg-[#EDE6D8] p-3.5">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#6B6455]">{k}</span>
                      <span className="text-sm font-bold text-[#17261C]">{v || '—'}</span>
                    </div>
                  ))}
                </div>

                {selected.deliveryType === 'delivery' && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-[3px] text-[#8A6420]">Delivery address</span>
                    <p className="text-base leading-[1.6] text-[#17261C]">{selected.address}</p>
                  </div>
                )}

                {selected.note && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-[3px] text-[#8A6420]">Note</span>
                    <p className="font-['Fraunces',Georgia,serif] text-lg leading-[1.5] text-[#17261C]">"{selected.note}"</p>
                  </div>
                )}

                <div className="flex flex-wrap gap-3">
                  {selected.status === 'pending' && (
                    <>
                      <button onClick={() => setStatus(selected._id, 'confirmed')} className="rounded-full bg-[#17261C] px-7 py-3 text-sm font-bold text-[#F5F1E8] hover:opacity-90">
                        Confirm order
                      </button>
                      <button onClick={() => setStatus(selected._id, 'cancelled')} className="rounded-full border border-[#A3321F] px-6 py-3 text-sm font-semibold text-[#A3321F]">
                        Cancel order
                      </button>
                    </>
                  )}
                  {selected.status === 'confirmed' && (
                    <>
                      <button onClick={() => setStatus(selected._id, 'delivered')} className="rounded-full bg-[#17261C] px-7 py-3 text-sm font-bold text-[#F5F1E8] hover:opacity-90">
                        Mark as delivered
                      </button>
                      <button onClick={() => setStatus(selected._id, 'cancelled')} className="rounded-full border border-[#A3321F] px-6 py-3 text-sm font-semibold text-[#A3321F]">
                        Cancel order
                      </button>
                    </>
                  )}
                  {selected.status === 'cancelled' && (
                    <button onClick={() => setStatus(selected._id, 'pending')} className="rounded-full border border-[#17261C] px-6 py-3 text-sm font-semibold text-[#17261C]">
                      Move back to pending
                    </button>
                  )}
                  <a
                    href={waLink(selected)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-[#17261C] px-6 py-3 text-sm font-semibold text-[#17261C] no-underline"
                  >
                    Message on WhatsApp
                  </a>
                </div>

                <p className="text-xs text-[#6B6455]">Received {new Date(selected.createdAt).toLocaleString('en-IN')}</p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

export default OrderAdmin