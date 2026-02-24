import { Link, useLocation } from "react-router-dom";

export default function Layout({ children }) {
  const location = useLocation();

  const navItem = (path, label) => {
    const isActive = location.pathname === path;
    return (
      <Link
        to={path}
        className={`px-4 py-2 rounded-lg transition ${
          isActive
            ? "bg-white text-gray-900 font-semibold"
            : "text-gray-300 hover:bg-gray-700 hover:text-white"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-gray-900 text-white p-6">
        <h1 className="text-2xl font-bold mb-8">Inventory</h1>
        <div className="flex flex-col gap-2">
          {navItem("/", "Dashboard")}
          {navItem("/products", "Products")}
          {navItem("/categories", "Categories")}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-10">{children}</div>
    </div>
  );
}
