import { useCallback, useEffect, useMemo, useState } from "react";
import PageHeader from "./PageHeader.jsx";
import { api } from "../services/api.js";

function readPath(object, path) {
  return path.split(".").reduce((value, key) => value?.[key], object);
}

function displayValue(value, lang) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? (lang === "ar" ? "نشط" : "Active") : (lang === "ar" ? "غير نشط" : "Inactive");
  if (Array.isArray(value)) return value.map((item) => typeof item === "object" ? item?.name || item?.id || "" : item).filter(Boolean).join(", ") || "—";
  if (typeof value === "object") return value.name || value.email || value.id || "—";
  if (typeof value === "string" && /^\d{4}-\d\d-\d\d/.test(value)) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date.toLocaleString(lang === "ar" ? "ar-EG" : "en-US");
  }
  return String(value);
}

export default function ApiResourcePage({
  title, subtitle, endpoint, dataKey, columns, searchFields = [], lang = "en",
  emptyText, description, transform, query = "", limit = 100,
}) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const isArabic = lang === "ar";

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const suffix = query || (endpoint.includes("limit=") ? "" : `${endpoint.includes("?") ? "&" : "?"}limit=${limit}`);
      const response = await api.get(`${endpoint}${suffix}`);
      const list = readPath(response?.data, dataKey) || [];
      setRecords(Array.isArray(list) ? (transform ? list.map(transform) : list) : []);
    } catch (err) {
      setError(err.message || (isArabic ? "تعذر تحميل البيانات" : "Unable to load data"));
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [endpoint, query, dataKey, limit, transform, isArabic, reloadKey]);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase();
    if (!needle) return records;
    return records.filter((record) =>
      (searchFields.length ? searchFields : columns.map((column) => column.key))
        .some((key) => displayValue(readPath(record, key), lang).toLocaleLowerCase().includes(needle))
    );
  }, [records, search, searchFields, columns, lang]);

  return (
    <div className="container-fluid py-2">
      <PageHeader title={title} subtitle={subtitle || description || ""} />
      <section className="card-box p-3 p-md-4">
        <div className="d-flex flex-column flex-md-row gap-2 justify-content-between align-items-md-center mb-3">
          <div className="text-secondary small">
            {isArabic ? `السجلات المحمّلة من الخادم: ${records.length}` : `Records loaded from API: ${records.length}`}
          </div>
          <div className="d-flex gap-2">
            <input className="form-control" style={{ minWidth: 220 }} value={search} onChange={(event) => setSearch(event.target.value)} placeholder={isArabic ? "بحث..." : "Search..."} />
            <button className="btn btn-outline-primary" onClick={() => setReloadKey((key) => key + 1)} type="button" disabled={loading}>
              <i className="bi bi-arrow-clockwise me-1" />{isArabic ? "تحديث" : "Refresh"}
            </button>
          </div>
        </div>

        {loading && <div className="text-center text-secondary py-5"><span className="spinner-border spinner-border-sm me-2" />{isArabic ? "جارٍ تحميل البيانات من الخادم..." : "Loading data from server..."}</div>}
        {!loading && error && (
          <div className="alert alert-danger d-flex justify-content-between align-items-center gap-2">
            <span>{error}</span>
            <button className="btn btn-sm btn-outline-danger" onClick={() => setReloadKey((key) => key + 1)}>{isArabic ? "إعادة المحاولة" : "Retry"}</button>
          </div>
        )}
        {!loading && !error && (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead><tr>{columns.map((column) => <th key={column.key}>{isArabic ? (column.ar || column.en) : (column.en || column.ar)}</th>)}</tr></thead>
              <tbody>
                {filtered.map((record, index) => (
                  <tr key={record.id || record._id || index}>
                    {columns.map((column) => (
                      <td key={column.key}>{column.render ? column.render(record, lang) : displayValue(readPath(record, column.key), lang)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="text-center text-secondary py-5">{emptyText || (isArabic ? "لا توجد بيانات مسجلة في قاعدة البيانات حتى الآن." : "No records found in the database yet.")}</div>}
          </div>
        )}
      </section>
    </div>
  );
}
