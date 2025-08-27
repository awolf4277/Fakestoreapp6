import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { useCart } from '../hooks/useCart'; // Assuming you have a useCart hook

export default function NavBar() {
  const { itemsCount } = useCart();

  return (
    <Navbar bg="light" expand="lg">
      <Container>
        <Navbar.Brand href="#">Fake Store</Navbar.Brand>
        <Nav className="me-auto">
          <Nav.Link href="#home">Home</Nav.Link>
          <Nav.Link href="#cart">Cart ({itemsCount})</Nav.Link>
        </Nav>
      </Container>
    </Navbar>
  );
}
