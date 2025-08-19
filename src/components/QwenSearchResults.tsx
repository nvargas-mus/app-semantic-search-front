import { useState } from 'react';

interface Props {
  carpeta: string;
  visible: boolean;
}

const QwenSearchResults = ({ carpeta, visible }: Props) => {
  const [query, setQuery] = useState('');
  const [resultados, setResultados] = useState<
    { imagen: string; descripcion: string; similitud: number }[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleBuscar = async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    setResultados([]);

    try {
      const res = await fetch(`http://localhost:5000/qwen_buscar/${carpeta}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });

      const data = await res.json();

      if (Array.isArray(data.resultados)) {
        setResultados(data.resultados);
      } else {
        console.error('Formato inesperado:', data);
      }
    } catch (err) {
      console.error('Error en búsqueda Qwen:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="mt-4">
      <h5>🔍 Búsqueda semántica con Qwen</h5>
      <div className="input-group mb-3">
        <input
          type="text"
          className="form-control"
          placeholder="Ej: una persona corriendo, alguien robando..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="btn btn-primary" onClick={handleBuscar} disabled={isLoading}>
          Buscar
        </button>
      </div>

      {isLoading && <p>Buscando coincidencias...</p>}

      {resultados.length > 0 && (
        <div className="d-flex flex-wrap gap-3 mt-3">
          {resultados.map((res, idx) => (
            <div key={idx} className="text-center">
              <img
                src={`http://localhost:5000/imagen/${carpeta}/${res.imagen}`}
                alt={res.descripcion}
                style={{ width: '140px', height: '140px', objectFit: 'cover', borderRadius: '6px' }}
              />
              {/* <div style={{ fontSize: '0.85rem', marginTop: '6px' }}>
                {res.descripcion}
              </div> */}

              <div style={{ fontSize: '0.75rem', color: '#555' }}>
                Similitud: {(res.similitud * 100).toFixed(1)}%
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default QwenSearchResults;





