import { useEffect, useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { api } from "../../services/api.js";

export default function Messages() {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const isArabic = lang === "ar";
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const loadConversations = async () => {
    const { data } = await api.get("/messages/conversations");
    setConversations(data.conversations || []);
    if (!selected && data.conversations?.length) setSelected(data.conversations[0].counterpart.id);
  };

  useEffect(() => {
    let active = true;
    api.get("/messages/conversations").then(({ data }) => {
      if (!active) return;
      const items = data.conversations || [];
      setConversations(items);
      if (items.length) setSelected(items[0].counterpart.id);
    }).catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!selected) { setMessages([]); return; }
    let active = true;
    api.get(`/messages/conversations/${encodeURIComponent(selected)}`)
      .then(({ data }) => { if (active) setMessages(data.messages || []); })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [selected]);

  const send = async (event) => {
    event.preventDefault();
    if (!text.trim() || !selected) return;
    setSending(true); setError("");
    try {
      await api.post(`/messages/conversations/${encodeURIComponent(selected)}`, { body: text.trim() });
      setText("");
      const { data } = await api.get(`/messages/conversations/${encodeURIComponent(selected)}`);
      setMessages(data.messages || []);
      await loadConversations();
    } catch (err) { setError(err.message); }
    finally { setSending(false); }
  };

  const activeConversation = conversations.find((item) => item.counterpart.id === selected);
  return <div className="container-fluid py-2">
    <PageHeader title={isArabic ? "الرسائل" : "Messages"} subtitle={isArabic ? "محادثاتك الفعلية مع الأطباء والمرضى المرتبطين بك" : "Your real conversations with linked doctors and patients"} />
    {error && <div className="alert alert-danger">{error}</div>}
    <div className="card-box overflow-hidden">
      <div className="row g-0" style={{ minHeight: 520 }}>
        <aside className="col-md-4 border-end">
          <div className="p-3 border-bottom fw-semibold">{isArabic ? "المحادثات" : "Conversations"}</div>
          {loading ? <p className="p-3 text-secondary">{isArabic ? "جارٍ التحميل..." : "Loading..."}</p> : conversations.length === 0 ? <p className="p-3 text-secondary">{isArabic ? "لا توجد محادثات متاحة. يجب أن يكون الطبيب مرتبطًا بملف المريض." : "No conversations available. A doctor must be linked to the patient record."}</p> :
            conversations.map((item) => <button key={item.counterpart.id} onClick={() => setSelected(item.counterpart.id)} className="w-100 text-start border-0 border-bottom p-3" style={{ background: selected === item.counterpart.id ? "var(--primary-soft)" : "transparent" }}>
              <strong className="d-block">{item.counterpart.name}</strong>
              <small className="text-secondary">{item.lastMessage?.body || (isArabic ? "ابدأ المحادثة" : "Start conversation")}</small>
              {item.unreadCount > 0 && <span className="badge bg-primary ms-2">{item.unreadCount}</span>}
            </button>)}
        </aside>
        <section className="col-md-8 d-flex flex-column">
          {activeConversation ? <>
            <div className="p-3 border-bottom"><strong>{activeConversation.counterpart.name}</strong></div>
            <div className="p-3 flex-grow-1" style={{ minHeight: 380, maxHeight: 520, overflowY: "auto" }}>
              {messages.map((message) => {
                const own = String(message.sender?.id || message.sender?._id) === String(user?.id || user?._id);
                return <div key={message.id || message._id} className={`d-flex mb-3 ${own ? "justify-content-end" : "justify-content-start"}`}>
                  <div className="p-3 rounded-3" style={{ maxWidth: "80%", background: own ? "var(--primary-soft)" : "var(--page-bg)" }}>
                    <div>{message.body}</div><small className="text-secondary">{new Date(message.createdAt).toLocaleString(isArabic ? "ar-EG" : "en-US")}</small>
                  </div>
                </div>;
              })}
            </div>
            <form onSubmit={send} className="p-3 border-top d-flex gap-2">
              <input className="form-control" value={text} onChange={(e) => setText(e.target.value)} placeholder={isArabic ? "اكتب رسالتك..." : "Write a message..."} maxLength={5000} />
              <button className="btn btn-primary" disabled={sending || !text.trim()}>{sending ? "..." : (isArabic ? "إرسال" : "Send")}</button>
            </form>
          </> : <div className="m-auto text-secondary">{isArabic ? "اختر محادثة لعرض الرسائل" : "Select a conversation to view messages"}</div>}
        </section>
      </div>
    </div>
  </div>;
}
