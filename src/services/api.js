const API_BASE = import.meta.env.VITE_API_BASE || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export function fetchHealth() {
  return request('/health');
}

export function fetchColleges() {
  return request('/colleges');
}

export function fetchProgramCurriculum(programId) {
  return request(`/programs/${programId}/curriculum`);
}

export function fetchRecords(studentName = '') {
  const query = studentName ? `?studentName=${encodeURIComponent(studentName)}` : '';
  return request(`/records${query}`);
}

export function saveGwaRecord(payload) {
  return request('/records', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function deleteGwaRecord(recordId) {
  return request(`/records/${recordId}`, { method: 'DELETE' });
}
