import { useState, useEffect } from "react";
import axios from "axios";

export default function Categories() {
  const [name, setName] = useState("");
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/categories`);
    setCategories(res.data);
  };

  const addCategory = async () => {
    if (!name) return;

    await axios.post(`${import.meta.env.VITE_API_URL}/api/categories`, { name });
    setName("");
    fetchCategories();
  };

  const deleteCategory = async (id) => {
    await axios.delete(`${import.meta.env.VITE_API_URL}/${id}`);
    fetchCategories();
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Categories</h2>

      <div className="bg-white p-6 rounded-lg shadow-md max-w-md mb-6">
        <input
          type="text"
          placeholder="Category Name"
          className="border p-2 w-full mb-3 rounded"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <button
          onClick={addCategory}
          className="bg-blue-600 text-white px-4 py-2 rounded w-full"
        >
          Add Category
        </button>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md max-w-md">
        {categories.map((cat) => (
          <div key={cat.id} className="flex justify-between items-center mb-3">
            <span>{cat.name}</span>
            <button
              onClick={() => deleteCategory(cat.id)}
              className="bg-red-500 text-white px-3 py-1 rounded"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
