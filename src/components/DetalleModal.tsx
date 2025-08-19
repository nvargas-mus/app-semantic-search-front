import { Modal, Button, Image } from 'react-bootstrap';

interface DetalleModalProps {
  show: boolean;
  handleClose: () => void;
  imageUrl: string;
  tipo?: string;
  rango?: string;
}

const DetalleModal = ({ show, handleClose, imageUrl, tipo, rango }: DetalleModalProps) => {
  return (
    <Modal
      show={show}
      onHide={handleClose}
      centered
      size="lg"
      backdrop="static"
      keyboard={false}
    >
      <Modal.Header
        closeButton
        style={{
          backgroundColor: '#1f1f1f',
          color: '#f5f5f5',
          borderBottom: '1px solid #444',
        }}
      >
        <style>
          {`.btn-close { filter: brightness(0) invert(1); }`}
        </style>
        <Modal.Title>Imagen Detallada</Modal.Title>
      </Modal.Header>

      <Modal.Body
        style={{
          backgroundColor: '#1f1f1f',
          color: '#f5f5f5',
        }}
        className="text-center"
      >
        <p className="mb-2">
          <strong>Tipo:</strong>{' '}
          {tipo === 'sospechosa' ? 'Movimiento sospechoso' : 'Persona detectada'}
        </p>
        <p className="mb-4">
          <strong>Rango:</strong> {rango}
        </p>
        <Image
          src={imageUrl}
          alt="Imagen detectada"
          fluid
          rounded
          style={{
            maxHeight: '500px',
            objectFit: 'contain',
            border: '2px solid #444',
          }}
        />
      </Modal.Body>

      <Modal.Footer
        style={{
          backgroundColor: '#1f1f1f',
          borderTop: '1px solid #444',
        }}
      >
        <Button
          variant="light"
          onClick={handleClose}
          style={{
            border: '1px solid #666',
            color: '#333',
          }}
        >
          Cerrar
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default DetalleModal;




