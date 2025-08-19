import { useEffect, useState } from 'react';
import { apiFetch } from '../api';

interface Props {
  carpeta: string;
  visible: boolean;
}

const ResumenVideo = ({ carpeta, visible }: Props) => {
  const [resumen, setResumen] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mostrarResumen, setMostrarResumen] = useState(false);

  useEffect(() => {
    if (!visible || !carpeta || !mostrarResumen) return;

    let cancelled = false;

    const fetchResumen = async () => {
      setIsLoading(true);
      try {
        const res = await apiFetch(`/resumen_video/${encodeURIComponent(carpeta)}`);

        if (!res.ok) {
          try {
            const data = await res.json();
            if (!cancelled) {
              setResumen(data?.resumen || data?.error || `⚠️ Error HTTP ${res.status}`);
            }
          } catch {
            if (!cancelled) setResumen(`⚠️ Error HTTP ${res.status}`);
          }
          return;
        }

        const data = await res.json();
        if (!cancelled) {
          setResumen(data?.resumen || 'No se encontró resumen.');
        }
      } catch (err) {
        console.error('Error al obtener resumen:', err);
        if (!cancelled) setResumen('⚠️ No se pudo cargar el resumen.');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchResumen();
    return () => {
      cancelled = true;
    };
  }, [carpeta, visible, mostrarResumen]);

  if (!visible) return null;

  return (
    <div className="mt-4">
      <h5>🧎 Resumen general del video</h5>
      <button
        className="btn btn-secondary mb-2"
        onClick={() => setMostrarResumen(true)}
        disabled={isLoading}
      >
        Mostrar resumen
      </button>
      {mostrarResumen &&
        (isLoading ? (
          <p>Cargando resumen...</p>
        ) : (
          <p style={{ whiteSpace: 'pre-wrap' }}>{resumen}</p>
        ))}
    </div>
  );
};

export default ResumenVideo;


