import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../../api/axios.js'
import AdminNavbar from '../../components/AdminNavbar.jsx'

const tabs = [
  ['unread', 'Unread'],
  ['read', 'Read'],
  ['all', 'All'],
]
const tabLabel = Object.fromEntries(tabs)

const last10 = (phone) => String(phone || '').replace(/\D/g, '').slice(-10)

function Dashboard() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('unread')
  const [topicFilter, setTopicFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const navigate = useNavigate()

  const token = () => localStorage.getItem('token')

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const t = token()
        if (!t) {
          navigate('/admin/login')
          return
        }
        const res = await axios.get('/contact', { headers: { Authorization: `Bearer ${t}` } })
        setMessages(res.data)
      } catch (err) {
        navigate('/admin/login')
      } finally {
        setLoading(false)
      }
    }
    fetchMessages()
  }, [navigate])

  const markAsRead = async (id) => {
    try {
      await axios.put(`/contact/${id}`, {}, { headers: { Authorization: `Bearer ${token()}` } })
      setMessages((prev) => prev.map((m) => (m._id === id ? { ...m, isRead: true } : m)))
    } catch (err) {
      console.log(err)
    }
  }

  // Reply button dabane par message khud read mark ho jata hai
  const replied = (m) => {
    if (!m.isRead) markAsRead(m._id)
  }

  const topics = [...new Set(messages.map((m) => m.topic).filter(Boolean))]

  const q = query.trim().toLowerCase()
  const list = messages
    .filter((m) => (tab === 'all' ? true : tab === 'unread' ? !m.isRead : m.isRead))
    .filter((m) => (topicFilter === 'all' ? true : m.topic === topicFilter))
    .filter((m) => !q || [m.name, m.phone, m.email, m.message, m.topic].some((v) => String(v || '').toLowerCase().includes(q)))

  const countFor = (key) =>
    messages.filter((m) => (key === 'all' ? true : key === 'unread' ? !m.isRead : m.isRead)).length

  const selected = list.find((m) => m._id === selectedId) || list[0]

  const firstName = (m) => String(m.name || '').trim().split(' ')[0] || 'there'
  const about = (m) => (m.topic ? `your message about "${m.topic}"` : 'your message')

  const waLink = (m) =>
    `https://wa.me/91${last10(m.phone)}?text=${encodeURIComponent(
      `Hi ${firstName(m)}, this is Farmacy by Navi. Thank you for ${about(m)}. `
    )}`

  const mailLink = (m) =>
    `mailto:${m.email}?subject=${encodeURIComponent(m.topic ? `Re: ${m.topic}` : 'Re: your message to Farmacy')}&body=${encodeURIComponent(
      `Hi ${firstName(m)},\n\nThank you for ${about(m)}.\n\n`
    )}`

  const actionBtn = 'rounded-full border border-[#17261C] px-6 py-3 text-sm font-semibold text-[#17261C] no-underline hover:bg-[#EDE6D8]'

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
              <span className="text-[10px] font-semibold tracking-[3px] text-[#C9A45C]">INBOX</span>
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
              <span>Reply on WhatsApp, call or email from the message itself.</span>
              <span>Using a reply button marks the message as read.</span>
            </div>
          </aside>

          {/* LIST */}
          <section className="flex shrink-0 flex-col gap-4 border-b border-[#DCD2BE] p-5 lg:w-[380px] lg:overflow-y-auto lg:border-b-0 lg:border-r lg:p-6">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-[3px] text-[#8A6420]">Contact messages</span>
              <h1 className="font-['Fraunces',Georgia,serif] text-2xl font-normal text-[#17261C]">{tabLabel[tab]}</h1>
            </div>

            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, phone, message"
              className="h-11 w-full rounded-[14px] border border-[#CFC4AD] bg-white px-4 text-sm text-[#17261C] outline-none focus:border-[#17261C]"
            />

            {topics.length > 0 && (
              <select
                value={topicFilter}
                onChange={(e) => { setTopicFilter(e.target.value); setSelectedId(null) }}
                className="h-11 w-full rounded-[14px] border border-[#CFC4AD] bg-white px-3 text-sm text-[#17261C] outline-none focus:border-[#17261C]"
              >
                <option value="all">All topics</option>
                {topics.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            )}

            {list.length === 0 ? (
              <p className="text-sm text-[#6B6455]">Nothing here right now.</p>
            ) : (
              <div className="flex flex-col gap-2.5">
                {list.map((m) => (
                  <button
                    key={m._id}
                    onClick={() => setSelectedId(m._id)}
                    className={`flex flex-col gap-1.5 rounded-2xl p-4 text-left ${
                      selected?._id === m._id ? 'border-2 border-[#17261C] bg-white' : 'border border-[#DCD2BE] bg-[#EDE6D8]'
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[15px] font-bold text-[#17261C]">{m.name}</span>
                      {!m.isRead && (
                        <span className="whitespace-nowrap rounded-full bg-[#D9E6BF] px-2.5 py-0.5 text-[11px] font-bold text-[#2F4A17]">New</span>
                      )}
                    </span>
                    {m.topic && <span className="text-[13px] font-semibold text-[#8A6420]">{m.topic}</span>}
                    <span className="line-clamp-2 text-[13px] text-[#4A5248]">{m.message}</span>
                    <span className="text-xs text-[#6B6455]">{new Date(m.createdAt).toLocaleDateString('en-IN')}</span>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* DETAIL */}
          <section className="flex-1 p-5 lg:overflow-y-auto lg:p-10">
            {!selected ? (
              <p className="text-sm text-[#6B6455]">Select a message to see details.</p>
            ) : (
              <div className="flex max-w-[640px] flex-col gap-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold text-[#8A6420]">
                      {new Date(selected.createdAt).toLocaleString('en-IN')}
                    </span>
                    <h2 className="font-['Fraunces',Georgia,serif] text-[32px] font-normal leading-tight text-[#17261C]">{selected.name}</h2>
                    <span className="text-sm text-[#4A5248]">+91 {last10(selected.phone)} · {selected.email}</span>
                  </div>
                  <span
                    className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${
                      selected.isRead ? 'bg-[#EDE6D8] text-[#6B6455]' : 'bg-[#D9E6BF] text-[#2F4A17]'
                    }`}
                  >
                    {selected.isRead ? 'Read' : 'New'}
                  </span>
                </div>

                {selected.topic && (
                  <div className="flex w-fit flex-col gap-1 rounded-2xl bg-[#EDE6D8] p-3.5">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#6B6455]">Topic</span>
                    <span className="text-sm font-bold text-[#17261C]">{selected.topic}</span>
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[3px] text-[#8A6420]">Message</span>
                  <p className="whitespace-pre-wrap text-base leading-[1.7] text-[#17261C]">{selected.message}</p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <a
                    href={waLink(selected)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => replied(selected)}
                    className="rounded-full bg-[#17261C] px-7 py-3 text-sm font-bold text-[#F5F1E8] no-underline hover:opacity-90"
                  >
                    Reply on WhatsApp
                  </a>
                  <a href={mailLink(selected)} onClick={() => replied(selected)} className={actionBtn}>
                    Reply by email
                  </a>
                  {!selected.isRead && (
                    <button onClick={() => markAsRead(selected._id)} className={actionBtn}>
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

export default Dashboard