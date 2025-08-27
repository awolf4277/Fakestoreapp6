
// src/pages/UpdateProductList.jsx
import { useEffect, useMemo, useState } from "react";
import Container from "react-bootstrap/Container";
import Table from "react-bootstrap/Table";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";
import Modal from "react-bootstrap/Modal";
import Alert from "react-bootstrap/Alert";
import Badge from "react-bootstrap/Badge";
import Stack from "react-bootstrap/Stack";

import LoadingSpinner from "../components/LoadingSpinner.jsx"; // or replace with a simple spinner
import { fetchProducts, updateProduct } from "../api/index.js";

/**
 * UpdateProductList
 * - Fetches products
 * - Filters by search query
 * - Inline "Edit" opens modal with form fields
 * - Saves via updateProduct(), then updates local state
 *
 * Note on FakeStoreAPI:
 * PUT/POST/DELETE appear successful but do not persist on the server.
 * We optimistically update local state so the user sees the change.
 */
export default function UpdateProductList() {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");
  const [showEdit, setShowEdit] = useState(false);
  const [draft, setDraft] = useState({
    id: "",
    title: "",
    price: "",
    category: "",
    description: "",
    image: "",
  });

  // Load products
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setFetchError("");
        const data = await fetchProducts(); // expects an array
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        setFetchError(err?.message || "Failed to fetch products.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Basic search filter (title/category)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.title?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
    );
  }, [products, query]);

  // Open edit modal with selected product
  const openEdit = (p) => {
    setSaveError("");
    setSaveSuccess("");
    setDraft({
      id: p.id,
      title: p.title || "",
      price: p.price ?? "",
      category: p.category || "",
      description: p.description || "",
      image: p.image || "",
    });
    setShowEdit(true);
  };

  const closeEdit = () => {
    setShowEdit(false);
    setDraft({
      id: "",
      title: "",
      price: "",
      category: "",
      description: "",
      image: "",
    });
  };

  // Save changes
  const onSave = async (e) => {
    e.preventDefault();
    setSaveError("");
    setSaveSuccess("");

    // Simple validation
    if (!draft.title.trim()) return setSaveError("Title is required.");
    const priceNum = Number(draft.price);
    if (Number.isNaN(priceNum) || priceNum < 0)
      return setSaveError("Price must be a valid non-negative number.");

    const payload = {
      title: draft.title.trim(),
      price: priceNum,
      category: draft.category.trim() || "uncategorized",
      description: draft.description.trim(),
      image: draft.image.trim(),
    };

    try {
      setSaving(true);
      await updateProduct(draft.id, payload);

      // Optimistically update local list
      setProducts((prev) =>
        prev.map((p) => (p.id === draft.id ? { ...p, ...payload } : p))
      );

      setSaveSuccess("Product updated (local state). Note: FakeStoreAPI may not persist changes.");
      // Close after a short moment so the success message is visible
      setTimeout(() => {
        closeEdit();
      }, 600);
    } catch (err) {
      setSaveError(err?.message || "Failed to update product.");
    } finally {
      setSaving(false);
    }
  };

  const refresh = async () => {
    try {
      setLoading(true);
      setFetchError("");
      const data = await fetchProducts();
      setProducts(Array.isArray(data) ? data : []);
      setSaveSuccess("");
      setSaveError("");
    } catch (err) {
      setFetchError(err?.message || "Failed to refresh products.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-4">
      <Stack direction="horizontal" gap={2} className="mb-3">
        <h2 className="m-0">Update Products</h2>
        <Badge bg="secondary" className="ms-auto">{filtered.length} items</Badge>
        <Button variant="outline-secondary" onClick={refresh}>Refresh</Button>
      </Stack>

      <InputGroup className="mb-3">
        <InputGroup.Text>Search</InputGroup.Text>
        <Form.Control
          placeholder="Filter by title or category…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <Button variant="outline-secondary" onClick={() => setQuery("")}>
            Clear
          </Button>
        )}
      </InputGroup>

      {fetchError && <Alert variant="danger" className="mb-3">{fetchError}</Alert>}
      {saveSuccess && <Alert variant="success" className="mb-3">{saveSuccess}</Alert>}
      {saveError && <Alert variant="danger" className="mb-3">{saveError}</Alert>}

      {loading ? (
        <div className="d-flex justify-content-center py-5">
          <LoadingSpinner label="Loading products..." />
        </div>
      ) : (
        <div className="table-responsive">
          <Table hover className="align-middle">
            <thead>
              <tr>
                <th style={{ width: 64 }}>Image</th>
                <th>Title</th>
                <th style={{ width: 140 }}>Category</th>
                <th style={{ width: 120 }}>Price</th>
                <th style={{ width: 120 }} className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <img
                      src={p.image}
                      alt={p.title}
                      style={{ width: 48, height: 48, objectFit: "contain" }}
                    />
                  </td>
                  <td>{p.title}</td>
                  <td><Badge bg="light" text="dark">{p.category || "—"}</Badge></td>
                  <td>${Number(p.price).toFixed(2)}</td>
                  <td className="text-end">
                    <Button size="sm" variant="primary" onClick={() => openEdit(p)}>
                      Edit
                    </Button>
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr>
                  <td colSpan={5} className="text-center text-muted py-4">
                    No products match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      )}

      {/* Edit Modal */}
      <Modal show={showEdit} onHide={closeEdit} centered>
        <Form onSubmit={onSave}>
          <Modal.Header closeButton>
            <Modal.Title>Edit Product</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Title *</Form.Label>
              <Form.Control
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="Product title"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Price *</Form.Label>
              <InputGroup>
                <InputGroup.Text>$</InputGroup.Text>
                <Form.Control
                  type="number"
                  min="0"
                  step="0.01"
                  value={draft.price}
                  onChange={(e) => setDraft({ ...draft, price: e.target.value })}
                  placeholder="0.00"
                  required
                />
              </InputGroup>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Category</Form.Label>
              <Form.Control
                value={draft.category}
                onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                placeholder="e.g., electronics"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                placeholder="Describe the product"
              />
            </Form.Group>

            <Form.Group className="mb-0">
              <Form.Label>Image URL</Form.Label>
              <Form.Control
                value={draft.image}
                onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                placeholder="https://…"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={closeEdit} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? "Saving…" : "Save Changes"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}
