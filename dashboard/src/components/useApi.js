import { useContext, useEffect, useState } from "react";
import { api, getErrorMessage } from "../utils/api";
import GeneralContext from "./GeneralContext";

/**
 * Loads data from the API.
 *  - reloads after every order (dataVersion changes)
 *  - optionally keeps refreshing every `pollMs` milliseconds (live prices)
 */
export function useApi(path, { pollMs = 0 } = {}) {
  const { dataVersion } = useContext(GeneralContext);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .get(path)
        .then((res) => {
          if (!alive) return;
          setData(res.data);
          setError("");
        })
        .catch((err) => alive && setError(getErrorMessage(err)))
        .finally(() => alive && setLoading(false));

    load();
    const timer = pollMs ? setInterval(load, pollMs) : null;
    return () => {
      alive = false;
      if (timer) clearInterval(timer);
    };
  }, [path, pollMs, dataVersion]);

  return { data, loading, error };
}
