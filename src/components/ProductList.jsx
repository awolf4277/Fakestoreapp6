import { useEffect, useState } from 'react'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import ProductCard from '../components/ProductCard.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'

import { ProductList } from '../api/index.js'

export default function ProductsList() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    setLoading(true)
    ProductList()
      .then(data => { if (mounted) setProducts(data) })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
    return () => { mounted = false }
  }, [])

  if (loading) return <LoadingSpinner label="Loading products..." />
  if (error) return <ErrorAlert message={error} onClose={() => setError('')} />

  return (
    <>
      <h2 className="mb-4">Products</h2>
      <Row xs={1} sm={2} md={3} lg={4} className="g-4">
        {products.map(p => (
          <Col key={p.id}>
            <ProductCard product={p} />
          </Col>
        ))}
      </Row>
    </>
  )
}