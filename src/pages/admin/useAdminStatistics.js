import { useEffect, useState } from "react";
import { api } from "../../services/api.js";

export function useAdminStatistics() {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    api.get("/admin/statistics").then(({ data }) => {
      if (active) setStatistics(data.statistics);
    }).catch((e) => {
      if (active) setError(e.message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);
  return { statistics, loading, error };
}
