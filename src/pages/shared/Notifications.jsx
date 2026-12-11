import { useCallback, useEffect, useMemo, useState } from 'react';
import PageHeader from '../../components/PageHeader.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { api } from '../../services/api.js';

export default function Notifications() {
  const { lang } = useLanguage();
  const ar = lang === 'ar';
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const result = await api.get('/notifications'); setItems(result.data?.notifications || []); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const unread = useMemo(() => items.filter((item) => !item.readAt).length, [items]);
  const visible = items.filter((item) => filter === 'all' || (filter === 'unread' ? !item.readAt : !!item.readAt));
  const markOne = async (id) => { try { await api.patch(`/notifications/${id}/read`, {}); setItems((rows) => rows.map((n) => n._id === id ? { ...n, readAt: new Date().toISOString() } : n)); } catch (err) { setError(err.message); } };
  const markAll = async () => { try { await api.patch('/notifications/read-all', {}); setItems((rows) => rows.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() }))); } catch (err) { setError(err.message); } };
  const remove = async (id) => { try { await api.delete(`/notifications/${id}`); setItems((rows) => rows.filter((n) => n._id !== id)); } catch (err) { setError(err.message); } };
  const date = (value) => new Date(value).toLocaleString(ar ? 'ar-EG' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' });
  return <div className="notifications-page">
    <PageHeader title={ar ? 'الإشعارات' : 'Notifications'} subtitle={ar ? 'آخر التنبيهات والتحديثات الخاصة بحسابك' : 'Updates and alerts for your account'} />
    {error && <div className="alert alert-danger">{error}</div>}
    <div className="card-box p-3 p-md-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3"><div><h5 className="mb-1">{ar ? 'كل الإشعارات' : 'All notifications'}</h5><small className="text-secondary">{ar ? `${unread} غير مقروء` : `${unread} unread`}</small></div><button className="btn btn-outline-primary btn-sm" onClick={markAll} disabled={!unread}>{ar ? 'تحديد الكل كمقروء' : 'Mark all as read'}</button></div>
      <div className="btn-group mb-3" role="group"><button className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setFilter('all')}>{ar ? 'الكل' : 'All'}</button><button className={`btn btn-sm ${filter === 'unread' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setFilter('unread')}>{ar ? 'غير مقروء' : 'Unread'}</button><button className={`btn btn-sm ${filter === 'read' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setFilter('read')}>{ar ? 'مقروء' : 'Read'}</button></div>
      {loading ? <p className="text-secondary">{ar ? 'جار التحميل...' : 'Loading...'}</p> : visible.length === 0 ? <div className="text-center text-secondary py-5"><i className="bi bi-bell-slash fs-2 d-block mb-2" />{ar ? 'لا توجد إشعارات' : 'No notifications'}</div> : visible.map((item) => <article key={item._id} className="d-flex gap-3 align-items-start border-top py-3"><i className={`bi ${item.type === 'message' ? 'bi-chat-dots' : item.type === 'appointment' ? 'bi-calendar-check' : 'bi-bell'} fs-4 text-primary`} /><div className="flex-grow-1"><div className="d-flex flex-wrap gap-2 align-items-center"><strong>{item.title}</strong>{!item.readAt && <span className="badge bg-primary">{ar ? 'جديد' : 'New'}</span>}</div><p className="mb-1">{item.body}</p><small className="text-secondary">{date(item.createdAt)}</small><div className="mt-2 d-flex gap-2">{!item.readAt && <button className="btn btn-sm btn-link p-0" onClick={() => markOne(item._id)}>{ar ? 'تحديد كمقروء' : 'Mark read'}</button>}<button className="btn btn-sm btn-link text-danger p-0" onClick={() => remove(item._id)}>{ar ? 'حذف' : 'Delete'}</button></div></div></article>)}
    </div>
  </div>;
}
