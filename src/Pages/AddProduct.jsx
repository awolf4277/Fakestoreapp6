// src/pages/AddProduct.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Alert from "react-bootstrap/Alert";
import InputGroup from "react-bootstrap/InputGroup";
import { createProduct } from "../api"; // ✅ use createProduct

const initial = { title: "", price: "", description: "", image: "", category: "" };

export default function AddProduct() {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const priceNum = parseFloat(form.price);
    if (!form.title.trim() || Number.isNaN(priceNum) || priceNum < 0 || !form.category.trim()) {
      setError("Title, a non-negative price, and category are required.");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        title: form.title.trim(),
        price: priceNum,
        description: form.description.trim(),
        image: form.image.trim(),
        category: form.category.trim(),
      };

      // ✅ read data from the Axios response
      const { data } = await createProduct(payload);

      setSuccess("Product created. (Note: FakeStore may not persist changes.)");

      const id = data?.id ?? null; // ✅ use data.id
      setTimeout(() => navigate(id ? `/products/${id}` : "/products"), 600);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Failed to create product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <h2 className="mb-3">Add Product</h2>

      {error && (
        <Alert variant="danger" onClose={() => setError("")} dismissible>
          {error}
        </Alert>
      )}
      {success && (
        <Alert variant="success" onClose={() => setSuccess("")} dismissible>
          {success}
        </Alert>
      )}

      <Form onSubmit={onSubmit} className="bg-white p-4 rounded shadow-sm">
        <Row className="g-3">
          <Col md={6}>
            <Form.Group controlId="title">
              <Form.Label>Title</Form.Label>
              <Form.Control
                name="title"
                value={form.title}
                onChange={onChange}
                placeholder="Product title"
                required
              />
            </Form.Group>
          </Col>

          <Col md={3}>
            <Form.Group controlId="price">
              <Form.Label>Price</Form.Label>
              <InputGroup>
                <InputGroup.Text>$</InputGroup.Text>
                <Form.Control
                  type="number"
                  step="0.01"
                  min="0"
                  name="price"
                  value={form.price}
                  onChange={onChange}
                  placeholder="0.00"
                  required
                />
              </InputGroup>
            </Form.Group>
          </Col>

          <Col md={3}>
            <Form.Group controlId="category">
              <Form.Label>Category</Form.Label>
              <Form.Control
                name="category"
                value={form.category}
                onChange={onChange}
                placeholder="e.g., electronics"
                required
              />
              <div className="form-text">FakeStore accepts any string.</div>
            </Form.Group>
          </Col>

          <Col md={12}>
            <Form.Group controlId="image">
              <Form.Label>Image URL</Form.Label>
              <Form.Control
                type="url"
                name="image"
                value={form.image}
                onChange={onChange}
                placeholder="https://…"
              />
            </Form.Group>
          </Col>

          <Col md={12}>
            <Form.Group controlId="description">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                name="description"
                value={form.description}
                onChange={onChange}
                placeholder="Describe the product"
              />
            </Form.Group>
          </Col>

          <Col xs={12} className="d-flex gap-2">
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
            <Button
              type="button"
              variant="outline-secondary"
              onClick={() => setForm(initial)}
              disabled={saving}
            >
              Reset
            </Button>
          </Col>
        </Row>
      </Form>
    </>
  );
}
