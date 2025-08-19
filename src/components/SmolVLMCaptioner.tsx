import { useEffect, useRef, useState } from 'react';
import { pipeline } from '@xenova/transformers';
import { imgUrl } from '../api';

interface Props {
  imagenes: string[];
  carpeta: string;
  visible: boolean;
}

const SmolVLMCaptioner = ({ imagenes, carpeta, visible }: Props) => {
  const [captions, setCaptions] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const captionerRef = useRef<any | null>(null);

  useEffect(() => {
    if (!visible || imagenes.length === 0) return;

    let cancelled = false;

    const cargarYGenerar = async () => {
      setIsLoading(true);

      if (!captionerRef.current) {
        captionerRef.current = await pipeline('image-to-text', 'webml-community/SmolVLM');
      }

      const nuevasCaptions: Record<string, string> = {};

      for (const img of imagenes) {
        try {
          const url = imgUrl(carpeta, img);
          const output: any = await captionerRef.current(url);

          if (Array.isArray(output) && output.length > 0 && 'generated_text' in output[0]) {
            nuevasCaptions[img] = output[0].generated_text as string;
          } else {
            nuevasCaptions[img] = '⚠️ Formato desconocido';
          }
        } catch {
          nuevasCaptions[img] = '⚠️ Error generando descripción';
        }
      }

      if (!cancelled) {
        setCaptions(nuevasCaptions);
        setIsLoading(false);
      }
    };

    cargarYGenerar();

    return () => {
      cancelled = true;
    };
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
              src={imgUrl(carpeta, img)}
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




