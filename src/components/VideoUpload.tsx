import { useState } from 'react';
import { Button, Form, Alert, Spinner, Collapse } from 'react-bootstrap';
import DetalleModal from './DetalleModal';
import ResumenVideo from './ResumenVideo';
import QwenSearchResults from './QwenSearchResults';


const VideoUpload = () => {
  const [video, setVideo] = useState<File | null>(null);
  const [message, setMessage] = useState('');
  const [resultado, setResultado] = useState('');
  const [imagenes, setImagenes] = useState<string[]>([]);
  const [imagenesRostros, setImagenesRostros] = useState<string[]>([]);
  const [carpeta, setCarpeta] = useState('');
  const [imagenSeleccionada, setImagenSeleccionada] = useState<{
    nombre: string;
    tipo: 'persona' | 'sospechosa';
    rango: string;
  } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [sospecha, setSospecha] = useState(false);
  const [abortController, setAbortController] = useState<AbortController | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);

  // Opciones visuales
  const [mostrarRobos, setMostrarRobos] = useState(false);
  const [mostrarPersonas, setMostrarPersonas] = useState(false);
  const [mostrarBusqueda, setMostrarBusqueda] = useState(false);
  const [mostrarRostros, setMostrarRostros] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setVideo(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!video) {
      setMessage('⚠️ Por favor, selecciona un video.');
      return;
    }

    const formData = new FormData();
  formData.append('video', video);

  if (mostrarRostros) {
    formData.append('incluir_rostros', 'true');
  }

  if (mostrarBusqueda) {
  formData.append('incluir_busqueda', 'true');
}

    const controller = new AbortController();
    setAbortController(controller);

    try {
      setIsProcessing(true);
      setMessage('');

      const response = await fetch('http://localhost:5000/upload', {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      const result = await response.json();
      setIsProcessing(false);
      setAbortController(null);
      setJobId(result.job_id || null);

      if (result.error) {
        setMessage(`❌ ${result.error}`);
      } else {
        setMessage('✅ Video procesado correctamente.');
        setResultado(result.resultado);
        const todasLasImagenes = [...(result.imagenes_robo || []), ...(result.imagenes || [])];
        setImagenes(todasLasImagenes);
        setImagenesRostros(result.imagenes_rostros || []);
        setCarpeta(result.carpeta);
        setSospecha(result.sospecha_detectada || false);
        setJobId(null);
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        setMessage('❌ Procesamiento cancelado por el usuario.');
      } else {
        console.error(error);
        setMessage('❌ Error al subir el video.');
      }
      setIsProcessing(false);
      setAbortController(null);
      setJobId(null);
    }
  };

  const handleCancel = async () => {
    if (abortController) {
      abortController.abort();
    }
    if (jobId) {
      try {
        await fetch(`http://localhost:5000/cancelar/${jobId}`, {
          method: 'POST',
        });
      } catch (error) {
        console.error('Error cancelando el proceso en el backend:', error);
      }
    }
    setMessage('❌ Procesamiento cancelado por el usuario.');
    setIsProcessing(false);
    setAbortController(null);
    setJobId(null);
  };

  const agruparImagenes = () => {
    const roboflowGrupos: Record<string, string[]> = {};
    const normalesGrupos: Record<string, string[]> = {};

    imagenes.forEach((nombre) => {
      const match = nombre.match(/^(\d{4}-\d{4})_/);
      if (!match) return;
      const rango = match[1];

      if (nombre.includes('_robo_sospecha_')) {
        roboflowGrupos[rango] = roboflowGrupos[rango] || [];
        roboflowGrupos[rango].push(nombre);
      } else {
        normalesGrupos[rango] = normalesGrupos[rango] || [];
        normalesGrupos[rango].push(nombre);
      }
    });

    return { roboflowGrupos, normalesGrupos };
  };

  const { roboflowGrupos, normalesGrupos } = agruparImagenes();


  const reiniciarFormulario = () => {
    window.location.reload();
  };

  return (
    <>
      <Form onSubmit={handleSubmit} className="p-4 border rounded bg-light">
        <Form.Group className="mb-3">
          <Form.Label>Sube tu video</Form.Label>
          <Form.Control type="file" accept="video/*" onChange={handleFileChange} />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>¿Qué deseas visualizar después del análisis?</Form.Label>
          <Form.Check
            type="checkbox"
            label="Detección de robos"
            checked={mostrarRobos}
            onChange={() => setMostrarRobos(!mostrarRobos)}
          />
          <Form.Check
            type="checkbox"
            label="Detección de personas"
            checked={mostrarPersonas}
            onChange={() => setMostrarPersonas(!mostrarPersonas)}
          />
          <Form.Check
            type="checkbox"
            label="Búsqueda semántica"
            checked={mostrarBusqueda}
            onChange={() => setMostrarBusqueda(!mostrarBusqueda)}
          />
          <Form.Check
            type="checkbox"
            label="Detección de rostros"
            checked={mostrarRostros}
            onChange={() => setMostrarRostros(!mostrarRostros)}
          />
        </Form.Group>

        {isProcessing ? (
          <div className="d-flex flex-column align-items-start gap-2 mt-2">
            <Spinner animation="border" variant="warning" role="status" />
            <span className="text-warning">Procesando video... Esto puede tardar unos minutos.</span>
            <Button variant="danger" onClick={handleCancel}>Cancelar</Button>
          </div>
        ) : (
          <Button type="submit" className="btn-orange">Procesar video</Button>
        )}

        {message && (
          <Alert className={`mt-3 ${message.includes('✅') ? 'alert-success-custom' : ''}`}>
            {message}
          </Alert>
        )}
      </Form>

      {resultado && (
        <div className="panel-deteccion mt-4">
          <h5>📄 Informe de Detección</h5>
          <pre className="p-3 border rounded" style={{ maxHeight: '300px', overflowY: 'auto', backgroundColor: '#3a3a3a', color: '#f0f0f0' }}>
            {resultado}
          </pre>

          <ResumenVideo carpeta={carpeta} visible={true} />



          {sospecha && (
            <Alert className="mt-3 alert-danger-custom">
              ⚠️ Se detectaron movimientos sospechosos durante el video.
            </Alert>
          )}

          <a className="btn btn-orange mt-2" href={`http://localhost:5000/descargar/${carpeta}`} download>
            Descargar informe .txt
          </a>

          <Collapse in={mostrarRobos && Object.entries(roboflowGrupos).length > 0}>
            <div>
              <h5 className="mt-4">Imágenes sospechosas por rango</h5>
              {Object.entries(roboflowGrupos).map(([rango, imagenes]) => (
                <div key={rango} className="mb-4">
                  <h6>{`🕑 Rango ${rango.replace('-', ' - ')} segundos:`}</h6>
                  <div className="d-flex flex-wrap gap-3">
                    {imagenes.map((img, idx) => (
                      <div key={idx} className="text-center">
                        <img
                          src={`http://localhost:5000/imagen/${carpeta}/${img}`}
                          alt={`Sospechosa ${img}`}
                          style={{
                            width: '140px',
                            height: '140px',
                            objectFit: 'cover',
                            cursor: 'pointer',
                            border: '2px solid red',
                            borderRadius: '6px',
                            boxShadow: '0 2px 6px rgba(255, 0, 0, 0.3)',
                          }}
                          onClick={() => setImagenSeleccionada({ nombre: img, tipo: 'sospechosa', rango })}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Collapse>

          <Collapse in={mostrarPersonas && Object.entries(normalesGrupos).length > 0}>
            <div>
              <h5 className="mt-4">Personas detectadas por rango</h5>
              {Object.entries(normalesGrupos).map(([rango, imagenes]) => (
                <div key={rango} className="mb-4">
                  <h6>{`🕑 Rango ${rango.replace('-', ' - ')} segundos:`}</h6>
                  <div className="d-flex flex-wrap gap-3">
                    {imagenes.map((img, idx) => (
                      <div key={idx} className="text-center">
                        <img
                          src={`http://localhost:5000/imagen/${carpeta}/${img}`}
                          alt={`Persona ${img}`}
                          style={{
                            width: '140px',
                            height: '140px',
                            objectFit: 'cover',
                            cursor: 'pointer',
                            border: '1px solid #999',
                            borderRadius: '6px',
                            boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)',
                          }}
                          onClick={() => setImagenSeleccionada({ nombre: img, tipo: 'persona', rango })}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Collapse>

          {mostrarBusqueda && <QwenSearchResults carpeta={carpeta} visible={true} />}

          <Collapse in={mostrarRostros && imagenesRostros.length > 0}>
            <div>
              <h5 className="mt-4">Rostros detectados</h5>
              <div className="d-flex flex-wrap gap-3">
                {imagenesRostros.map((img, idx) => (
                  <div key={idx} className="text-center">
                    <img
                      src={`http://localhost:5000/imagen/${carpeta}/${img}`}
                      alt={`Rostro ${img}`}
                      style={{
                        width: '130px',
                        height: '130px',
                        objectFit: 'cover',
                        border: '2px solid #0066cc',
                        borderRadius: '50%',
                        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.3)',
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </Collapse>
        </div>
      )}

      <DetalleModal
        show={!!imagenSeleccionada}
        handleClose={() => setImagenSeleccionada(null)}
        imageUrl={
          imagenSeleccionada
            ? `http://localhost:5000/imagen/${carpeta}/${imagenSeleccionada.nombre}`
            : ''
        }
        tipo={imagenSeleccionada?.tipo}
        rango={imagenSeleccionada?.rango}
      />

      {resultado && (
        <div className="d-flex justify-content-center mt-4">
          <Button className="btn-orange" onClick={reiniciarFormulario}>
            Procesar nuevo video
          </Button>
        </div>
      )}
    </>
  );
};

export default VideoUpload;




