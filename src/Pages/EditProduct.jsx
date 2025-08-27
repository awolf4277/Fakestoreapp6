import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Form from 'react-bootstrap/Form'
import Button from 'react-bootstrap/Button'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import Alert from 'react-bootstrap'
import { fetchProduct, updateProduct } from '../api/index.js'

export default function EditProduct() {
  const { id } = useParams()
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    let mounted = true
    fetchProduct(id)
      .then(data => { if (mounted) setForm({ ...data, price: String(data.price) }) })
      .catch(err => setError(err.message))
    return () => { mounted = false }
  }, [id])

  if (error) return <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>
  if (!form) return <LoadingSpinner label="Loading product…" />

  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async e => {
    e.preventDefault()
    try {
      setSaving(true)
      const body = { ...form, price: Number(form.price) }
      await updateProduct(id, body)
      setSuccess('Product updated!')
      setTimeout(() => navigate(`/products/${id}`), 800)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <h2 className="mb-3">Edit Product</h2>
      {success && <Alert variant="success" onClose={() => setSuccess('')} dismissible>{success}</Alert>}
      <Form onSubmit={onSubmit} className="bg-white p-4 rounded shadow-sm">
        <Row className="g-3">
          <Col md={6}>
            <Form.Group controlId="title">
              <Form.Label>Title</Form.Label>
              <Form.Control name="title" value={form.title} onChange={onChange} required />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group controlId="price">
              <Form.Label>Price</Form.Label>
              <Form.Control type="number" step="0.01" name="price" value={form.price} onChange={onChange} required />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group controlId="category">
              <Form.Label>Category</Form.Label>
              <Form.Control name="category" value={form.category} onChange={onChange} required />
            </Form.Group>
          </Col>
          <Col md={12}>
            <Form.Group controlId="image">
              <Form.Label>Image URL</Form.Label>
              <Form.Control name="image" value={form.image} onChange={onChange} />
            </Form.Group>
          </Col>
          <Col md={12}>
            <Form.Group controlId="description">
              <Form.Label>Description</Form.Label>
              <Form.Control as="textarea" rows={4} name="description" value={form.description} onChange={onChange} />
            </Form.Group>
          </Col>
          <Col xs={12} className="d-flex gap-2">
            <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
            <Button type="button" variant="outline-secondary" onClick={() => navigate(-1)}>Cancel</Button>
          </Col>
        </Row>
      </Form>
    </>
  )
}