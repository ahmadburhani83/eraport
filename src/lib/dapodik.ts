export interface DapodikResponse<T = Record<string, unknown>> {
  ok: boolean;
  rows?: T[];
  error?: string;
}

export async function callDapodikWs<T = Record<string, unknown>>(
  baseUrl: string,
  endpoint: string,
  token: string,
  npsn: string,
  semesterId?: string
): Promise<DapodikResponse<T>> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const cleanEp = endpoint.replace(/^\/+/, '');
  const qs = new URLSearchParams({ npsn });
  if (semesterId) qs.set('semester_id', semesterId);

  const url = `${cleanBase}/WebService/${cleanEp}?${qs.toString()}`;
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status} dari Web Service Dapodik` };
    }
    const json = (await res.json()) as { rows?: T[]; data?: T[] } | T[];
    const rows = Array.isArray(json) ? json : (json.rows ?? json.data ?? []);
    return { ok: true, rows: Array.isArray(rows) ? rows : [rows as T] };
  } catch (err) {
    return {
      ok: false,
      error: `Gagal terhubung ke ${url}: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

export async function postDapodikWs(
  baseUrl: string,
  endpoint: string,
  token: string,
  payload: unknown
): Promise<{ ok: boolean; status: number; body?: unknown; error?: string }> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const cleanEp = endpoint.replace(/^\/+/, '');
  const url = `${cleanBase}/WebService/${cleanEp}`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(25000),
    });
    const text = await res.text();
    let parsed: unknown = text;
    try {
      parsed = JSON.parse(text);
    } catch {
      // keep raw text
    }
    if (!res.ok) {
      return { ok: false, status: res.status, body: parsed, error: `HTTP ${res.status}` };
    }
    return { ok: true, status: res.status, body: parsed };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: `Gagal kirim ke ${url}: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}
