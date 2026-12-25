import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:8000";
const EMPTY_FORM = { name: "", amount: "", weight: "" };

export default function App() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");

  async function loadProducts() {
    try {
      const res = await fetch(`${API_URL}/products`);
      if (!res.ok) throw new Error(`Server answered ${res.status}`);
      setProducts(await res.json());
      setLoadError("");
    } catch {
      setLoadError(
        `Can't reach the API at ${API_URL}. Start it with "fastapi dev app/main.py" in the server folder.`
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function addProduct(event) {
    event.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          amount: Number(form.amount),
          weight: Number(form.weight),
        }),
      });
      if (!res.ok) throw new Error(`Server answered ${res.status}`);
      const created = await res.json();
      setProducts([...products, created]);
      setForm(EMPTY_FORM);
    } catch {
      setFormError("Product was not saved. Check the values and that the API is running.");
    } finally {
      setSaving(false);
    }
  }

  const totalUnits = products.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="page">
      <header className="topbar">
        <h1 className="title" >Warehouse Inventory</h1>
        <dl className="totals">
          <div>
            <dt>Products</dt>
            <dd>{products.length}</dd>
          </div>
          <div>
            <dt>Units in stock</dt>
            <dd>{totalUnits}</dd>
          </div>
        </dl>
      </header>

      <main className="layout">
        <section className="panel" aria-labelledby="add-title">
          <h2 id="add-title" className="h2-title" >Add product</h2>
          <form onSubmit={addProduct}>
            <label>
              Name
              <input
                name="name"
                value={form.name}
                onChange={updateField}
                required
                maxLength={80}
              />
            </label>
            <label>
              Amount (units)
              <input
                name="amount"
                type="number"
                min="0"
                step="1"
                value={form.amount}
                onChange={updateField}
                required
              />
            </label>
            <label>
              Weight (kg)
              <input
                name="weight"
                type="number"
                min="0"
                step="0.01"
                value={form.weight}
                onChange={updateField}
                required
              />
            </label>
            {formError && <p className="message error" role="alert">{formError}</p>}
            <button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Add product"}
            </button>
          </form>
        </section>

        <section className="panel" aria-labelledby="list-title">
          <h2 id="list-title" className="list-title" >Stock</h2>

          {loading && <p className="message">Loading products…</p>}
          {loadError && <p className="message error" role="alert">{loadError}</p>}
          {!loading && !loadError && products.length === 0 && (
            <p className="message">No products yet. Add the first one using the form.</p>
          )}

          {products.length > 0 && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th className="num">Amount</th>
                    <th className="num">Weight, kg</th>
                    <th>Added</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{p.name}</td>
                      <td className="num">{p.amount}</td>
                      <td className="num">{p.weight}</td>
                      <td>{new Date(p.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}