import { useEffect, useState } from 'react';
import { pipeline } from '@xenova/transformers';

interface Props {
  imagenes: string[];
  carpeta: string;
  visible: boolean;
}

const SmolVLMCaptioner = ({ imagenes, carpeta, visible }: Props) => {
  const [captions, setCaptions] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!visible || imagenes.length === 0) return;

    const cargarYGenerar = async () => {
      setIsLoading(true);
      const generate_caption = await pipeline('image-to-text', 'webml-community/SmolVLM');

      const nuevasCaptions: Record<string, string> = {};

      for (const img of imagenes) {
        try {
          const url = `http://localhost:5000/imagen/${carpeta}/${img}`;
          const output = await generate_caption(url);

          if (Array.isArray(output) && 'generated_text' in output[0]) {
            nuevasCaptions[img] = output[0].generated_text;
          } else {
            nuevasCaptions[img] = '⚠️ Formato desconocido';
          }
        } catch (e) {
          nuevasCaptions[img] = '⚠️ Error generando descripción';
        }
      }

      setCaptions(nuevasCaptions);
      setIsLoading(false);
    };

    cargarYGenerar();
  }, [imagenes, carpeta, visible]);

  if (!visible) return null;

  return (
    <div className="mt-4">
      <h5>🧠 Descripciones generadas con SmolVLM</h5>
      {isLoading && <p>Generando descripciones...</p>}
      <div className="d-flex flex-wrap gap-3">
        {imagenes.map((img, idx) => (
          <div key={idx} className="text-center">
            <img
              src={`http://localhost:5000/imagen/${carpeta}/${img}`}
              alt={img}
              style={{ width: '140px', height: '140px', objectFit: 'cover', borderRadius: '6px' }}
            />
            <div style={{ marginTop: '8px', fontSize: '0.85rem' }}>
              {captions[img] || 'Cargando...'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SmolVLMCaptioner;


