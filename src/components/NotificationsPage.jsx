import { useCallback, useEffect, useState } from "react";
import PageHeader from "./PageHeader.jsx";
import { api } from "../services/api.js";

export default function NotificationsPage({ lang }) {
  const isArabic = lang === "ar";
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const { data } = await api.get("/notifications"); setItems(data.notifications || []); setUnreadCount(data.unreadCount || 0); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const markRead = async (item) => { try { await api.patch(`/notifications/${item.id || item._id}/read`, {}); await load(); } catch (err) { setError(err.message); } };
  const markAll = async () => { try { await api.patch("/notifications/read-all", {}); await load(); } catch (err) { setError(err.message); } };
  const remove = async (item) => { try { await api.delete(`/notifications/${item.id || item._id}`); await load(); } catch (err) { setError(err.message); } };
  return <div className="container-fluid py-2">
    <PageHeader title={isArabic ? "الإشعارات" : "Notifications"} subtitle={isArabic ? "الإشعارات المرسلة إلى حسابك من النظام" : "Notifications sent to your account by SHIFA"} />
    <section className="card-box p-3">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="text-secondary">{isArabic ? `${unreadCount} غير مقروء` : `${unreadCount} unread`}</span>
        <button className="btn btn-outline-primary btn-sm" onClick={markAll} disabled={!unreadCount}>{isArabic ? "تحديد الكل كمقروء" : "Mark all as read"}</button>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? <p>{isArabic ? "جارٍ تحميل الإشعارات..." : "Loading notifications..."}</p> : items.length ? items.map((item) => <article key={item.id || item._id} className="border-bottom py-3 d-flex justify-content-between gap-3">
        <div><div className="d-flex align-items-center gap-2"><strong>{item.title}</strong>{!item.readAt && <span className="badge bg-primary">{isArabic ? "جديد" : "New"}</span>}</div>
          <p className="mb-1 mt-1">{item.body}</p><small className="text-secondary">{item.type} · {new Date(item.createdAt).toLocaleString(isArabic ? "ar-EG" : "en-US")}</small>
        </div>
        <div className="d-flex gap-1 align-items-start flex-shrink-0">
          {!item.readAt && <button className="btn btn-sm btn-outline-success" onClick={() => markRead(item)}>{isArabic ? "قراءة" : "Read"}</button>}
          <button className="btn btn-sm btn-outline-danger" onClick={() => remove(item)}>{isArabic ? "حذف" : "Delete"}</button>
        </div>
      </article>) : <p className="text-center text-secondary py-4">{isArabic ? "لا توجد إشعارات." : "No notifications."}</p>}
    </section>
  </div>;
}
