export const API_BASE = '';

export const apiUrl = (p: string) => `${API_BASE}${p}`;

export async function apiFetch(p: string, init?: RequestInit) {
  return fetch(apiUrl(p), init);
}

export const imgUrl = (carpeta: string, nombre: string) =>
  apiUrl(`/imagen/${encodeURIComponent(carpeta)}/${encodeURIComponent(nombre)}`);
