import { useEffect, useState } from 'react';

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

    const fetchResumen = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`http://localhost:5000/resumen_video/${carpeta}`);
        const data = await res.json();
        setResumen(data.resumen || 'No se encontró resumen.');
      } catch (err) {
        console.error('Error al obtener resumen:', err);
        setResumen('⚠️ No se pudo cargar el resumen.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchResumen();
  }, [carpeta, visible, mostrarResumen]);

  if (!visible) return null;

  return (
    <div className="mt-4">
      <h5>🧎 Resumen general del video</h5>
      <button className="btn btn-secondary mb-2" onClick={() => setMostrarResumen(true)}>
        Mostrar resumen
      </button>
      {mostrarResumen && (
        isLoading ? (
          <p>Cargando resumen...</p>
        ) : (
          <p style={{ whiteSpace: 'pre-wrap' }}>{resumen}</p>
        )
      )}
    </div>
  );
};

export default ResumenVideo;
