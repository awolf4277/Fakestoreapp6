import Spinner from 'react-bootstrap/Spinner'
import 'bootstrap/dist/css/bootstrap.min.css';

export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="d-flex align-items-center justify-content-center py-5" aria-live="polite">
      <Spinner animation="border" role="status" className="me-2" />
      <span>{label}</span>
    </div>
  )
}