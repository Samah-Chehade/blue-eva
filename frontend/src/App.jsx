import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import Home from "./pages/Home";
import About from "./pages/About";
import Collection from "./pages/Collection";
import ProductDetail from "./pages/ProductDetail";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import { AuthProvider } from "./context/AuthContext";
import { getProducts } from "./api";
import "./App.css";

const categories = ["All", "For Her", "For Him", "Unisex"];

function App() {
  // The perfumes now come from the database through the backend API.
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the list when the page first opens
  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    try {
      setError("");
      const response = await getProducts();
      setProducts(response.data);
    } catch (err) {
      setError("Cannot connect to the server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Navigation />
        <main>
          {error && <div className="error-banner">{error}</div>}
          <Routes>
            <Route path="/" element={<Home products={products} loading={loading} />} />
            <Route path="/about" element={<About />} />
            <Route path="/collection" element={<Collection products={products} categories={categories} loading={loading} reloadProducts={loadProducts} />} />
            {/* Dynamic page: /product/1, /product/2 ... */}
            <Route path="/product/:id" element={<ProductDetail products={products} loading={loading} reloadProducts={loadProducts} />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Routes>
        </main>
        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
