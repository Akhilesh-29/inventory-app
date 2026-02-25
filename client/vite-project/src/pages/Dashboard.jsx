import { useState, useEffect } from "react";
import axios from "axios";

export default function Dashboard() {
  const [productId, setProductId] = useState("");
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");

  const fetchProductById = async (id) => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/products/${id}`);
      setProduct(res.data);
    } catch {
      setProduct(null);
    }
  };

  const fetchProduct = () => {
    fetchProductById(productId);
  };

  const stockIn = async () => {
    await axios.post(`${import.meta.env.VITE_API_URL}/api/stock/in`, {
      product_id: productId,
      quantity: 1,
    });
    fetchProduct();
  };

  const stockOut = async () => {
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/api/stock/out`, {
        product_id: productId,
        quantity: 1,
      });
      fetchProduct();
    } catch (err) {
      alert("Not enough stock");
    }
  };

  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchAllProducts();
  }, []);

  const fetchAllProducts = async () => {
    const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/products`);
    setProducts(res.data);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Dashboard</h2>

      {/* Search Section */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <input
          type="text"
          placeholder="Enter Product ID"
          className="border p-2 rounded mr-3"
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
        />
        <button
          onClick={fetchProduct}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Search
        </button>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md mt-6">
        <h3 className="text-xl font-semibold mb-4">All Products</h3>

        <table className="w-full border">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-2">ID</th>
              <th className="p-2">Name</th>
              <th className="p-2">Stock</th>
              <th className="p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="text-center border-t">
                <td className="p-2">{p.id}</td>
                <td className="p-2">{p.name}</td>
                <td className="p-2">{p.quantity}</td>
                <td className="p-2">
                  <button
                    onClick={() => {
                      setProductId(p.id);
                      fetchProductById(p.id);
                    }}
                    className="bg-blue-500 text-white px-3 py-1 rounded"
                  >
                    Select
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Product Display */}
      {error && <p className="text-red-500">{error}</p>}

      {product && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-3">{product.name}</h3>

          <p className="text-3xl font-bold mb-4">Stock: {product.quantity}</p>

          <div className="flex gap-4">
            <button
              onClick={stockIn}
              className="bg-green-600 text-white px-4 py-2 rounded"
            >
              + Stock In
            </button>

            <button
              onClick={stockOut}
              className="bg-red-600 text-white px-4 py-2 rounded"
            >
              - Stock Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
