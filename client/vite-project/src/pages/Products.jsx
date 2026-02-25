import { useState, useEffect } from "react";
import axios from "axios";

export default function Products() {
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [quantity, setQuantity] = useState(0);
  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/categories`);
    setCategories(res.data);
  };

  const addProduct = async () => {
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/api/products`, {
        id,
        name,
        category_id: categoryId,
        quantity: parseInt(quantity),
      });

      setMessage("Product added successfully!");
      setId("");
      setName("");
      setQuantity(0);
    } catch (err) {
      setMessage("Error adding product");
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Add Product</h2>

      <div className="bg-white p-6 rounded-lg shadow-md max-w-lg">
        <input
          type="text"
          placeholder="Product ID"
          className="border p-2 w-full mb-3 rounded"
          value={id}
          onChange={(e) => setId(e.target.value)}
        />

        <input
          type="text"
          placeholder="Product Name"
          className="border p-2 w-full mb-3 rounded"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <select
          className="border p-2 w-full mb-3 rounded"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">Select Category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Initial Quantity"
          className="border p-2 w-full mb-4 rounded"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />

        <button
          onClick={addProduct}
          className="bg-blue-600 text-white px-4 py-2 rounded w-full"
        >
          Add Product
        </button>

        {message && <p className="mt-3 text-green-600">{message}</p>}
      </div>
    </div>
  );
}
