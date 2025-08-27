import Card from 'react-bootstrap/Card'
import Button from 'react-bootstrap/Button'
import { Link } from 'react-router-dom'

export default function ProductCard({ product }) {
  return (
    <Card className="h-100 card-hover">
      <Card.Img variant="top" src={product.image} alt={product.title} className="p-3 product-img" />
      <Card.Body className="d-flex flex-column">
        <Card.Title className="fs-6 mb-2" title={product.title}>{product.title}</Card.Title>
        <Card.Text className="mt-auto fw-bold">${product.price}</Card.Text>
        <Button as={Link} to={`/products/${product.id}`} variant="primary" className="w-100">View Details</Button>
      </Card.Body>
    </Card>
  )
}