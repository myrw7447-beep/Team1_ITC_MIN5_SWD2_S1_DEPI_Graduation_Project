import { useEffect, useState } from "react";
import { api } from "../services/api.js";

// The logged-in doctor's patients, as { id, name } for patient pickers.
export function useDoctorPatients() {
  const [patients, setPatients] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    api
      .get("/doctor/patients?limit=100")
      .then(({ data }) => {
        if (!ignore) {
          setPatients(data.patients.map((p) => ({ id: p.id, name: p.user?.name || "—" })));
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });

    return () => {
      ignore = true;
    };
  }, []);

  return { patients, error };
}
