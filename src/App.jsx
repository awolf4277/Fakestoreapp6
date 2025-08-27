// src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom'
import Container from 'react-bootstrap/Container'

// ✅ Use your actual navbar component file:
import AppNavbar from './components/AppNavbar.jsx'

// ✅ Pages live in ./pages (lowercase) and names match files:
import Home from './pages/Home.jsx'
import ProductsList from './pages/ProductsList.jsx'
import ProductDetails from './pages/ProductDetails.jsx'
import AddProduct from './pages/AddProduct.jsx'
import EditProduct from './pages/EditProduct.jsx'
import NotFound from './pages/NotFound.jsx'

// If you DO have a CartProvider, uncomment the next line and wrap the JSX.
// import { CartProvider } from './context/CartContext.jsx'

export default function App() {
  // If you have no CartProvider yet, return the fragment <>
  return (
    <>
      <AppNavbar />
      <Container className="py-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<ProductsList />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/add-product" element={<AddProduct />} />
          <Route path="/edit-product/:id" element={<EditProduct />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Container>
    </>
  )
}
