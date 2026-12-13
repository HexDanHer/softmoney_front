"use client";

import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ApiError,
  API_PAGE_SIZE,
  apiRequest,
  apiRequestAllPages,
  type Category,
  type Page,
  type Product,
  type StockMovement,
  type Supplier,
} from "@/modules/accounting/lib/api";
import type { AuthUser } from "@/shared/auth/auth-context";
import "@/modules/accounting/accounting.css";

export type AccountingSection = "overview" | "products" | "categories" | "suppliers" | "movements";
type Section = AccountingSection;
type Notice = { kind: "success" | "error"; message: string };
type ProductDraft = {
  name: string;
  sku: string;
  description: string;
  category: string;
  supplier: string;
  price: string;
  stock: string;
  min_stock: string;
  is_active: boolean;
};

const emptyProduct: ProductDraft = {
  name: "",
  sku: "",
  description: "",
  category: "",
  supplier: "",
  price: "",
  stock: "0",
  min_stock: "0",
  is_active: true,
};

export const accountingNavItems: { id: Section; label: string; icon: string }[] = [
  { id: "overview", label: "Resumen", icon: "◫" },
  { id: "products", label: "Productos", icon: "▦" },
  { id: "categories", label: "Categorías", icon: "◈" },
  { id: "suppliers", label: "Proveedores", icon: "♧" },
  { id: "movements", label: "Movimientos", icon: "↕" },
];
const navItems = accountingNavItems;

function getResults<T>(page: Page<T> | T[]) {
  return Array.isArray(page) ? page : page.results;
}

function getCount<T>(page: Page<T> | T[]) {
  return Array.isArray(page) ? page.length : page.count;
}

// Los formateadores Intl son costosos de crear: se reutiliza una instancia.
const currencyFormatter = new Intl.NumberFormat("es", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});
const dateFormatter = new Intl.DateTimeFormat("es", {
  dateStyle: "medium",
  timeStyle: "short",
});

const SEARCH_DELAY_MS = 300;

function currency(value: string | number) {
  return currencyFormatter.format(Number(value));
}

function dateLabel(value: string) {
  return dateFormatter.format(new Date(value));
}

function errorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof TypeError) {
    return "No se pudieron leer los datos locales del inventario.";
  }
  return "Ocurrió un error inesperado.";
}

type InventoryAppProps = {
  user: AuthUser;
  section?: AccountingSection;
  onSelectSection?: (section: AccountingSection) => void;
  onLowStockCountChange?: (count: number) => void;
  embedded?: boolean;
};

export default function InventoryApp({
  user,
  section: controlledSection,
  onSelectSection,
  onLowStockCountChange,
  embedded = false,
}: InventoryAppProps) {
  const [internalSection, setInternalSection] = useState<Section>("overview");
  const section = controlledSection ?? internalSection;
  const setSection = useCallback(
    (next: Section) => {
      if (onSelectSection) {
        onSelectSection(next);
      } else {
        setInternalSection(next);
      }
    },
    [onSelectSection],
  );
  const [products, setProducts] = useState<Product[]>([]);
  const [productCount, setProductCount] = useState(0);
  const [productPage, setProductPage] = useState(1);
  const [productPages, setProductPages] = useState(1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryPage, setCategoryPage] = useState(1);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [movementCount, setMovementCount] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [modal, setModal] = useState<"product" | "category" | "supplier" | "movement" | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [productDraft, setProductDraft] = useState<ProductDraft>(emptyProduct);
  const [categoryDraft, setCategoryDraft] = useState({ name: "", description: "" });
  const [supplierDraft, setSupplierDraft] = useState({ name: "", email: "", phone: "" });
  const [movementDraft, setMovementDraft] = useState({
    product: "",
    movement_type: "IN" as "IN" | "OUT",
    quantity: "1",
    reason: "",
  });
  const notify = useCallback((kind: Notice["kind"], message: string) => {
    setNotice({ kind, message });
    window.setTimeout(() => setNotice(null), 4200);
  }, []);

  // Espera a que el usuario deje de escribir antes de consultar la API.
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), SEARCH_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [search]);

  // Solo se aplica la respuesta de la última consulta de productos.
  const productRequestId = useRef(0);

  const loadProducts = useCallback(async () => {
    const requestId = ++productRequestId.current;
    setLoadingData(true);
    try {
      const productQuery = new URLSearchParams({ page: String(productPage) });
      if (debouncedSearch) productQuery.set("search", debouncedSearch);
      if (selectedCategory) productQuery.set("category", selectedCategory);
      const productPath = onlyLowStock
        ? `/products/low-stock/?${productQuery}`
        : `/products/?${productQuery}`;
      const productPageData = await apiRequest<Page<Product> | Product[]>(productPath);
      if (requestId !== productRequestId.current) return;
      setProducts(getResults(productPageData));
      setProductCount(getCount(productPageData));
      setProductPages(
        Math.max(1, Math.ceil(getCount(productPageData) / API_PAGE_SIZE)),
      );
    } catch (error) {
      if (requestId === productRequestId.current) notify("error", errorMessage(error));
    } finally {
      if (requestId === productRequestId.current) setLoadingData(false);
    }
  }, [debouncedSearch, notify, onlyLowStock, productPage, selectedCategory]);

  // Datos que no dependen de los filtros: no se repiten al buscar o paginar.
  const loadCatalog = useCallback(async () => {
    try {
      const [categoryList, supplierList, movementPage, lowPage] = await Promise.all([
        apiRequestAllPages<Category>("/categories/"),
        apiRequestAllPages<Supplier>("/suppliers/"),
        apiRequest<Page<StockMovement> | StockMovement[]>("/stock-movements/"),
        // Solo se necesita el total, así que basta con pedir un registro.
        apiRequest<Page<Product> | Product[]>("/products/low-stock/?page_size=1"),
      ]);
      setCategories(categoryList);
      setSuppliers(supplierList);
      setMovements(getResults(movementPage));
      setMovementCount(getCount(movementPage));
      const nextLowStockCount = getCount(lowPage);
      setLowStockCount(nextLowStockCount);
      onLowStockCountChange?.(nextLowStockCount);
    } catch (error) {
      notify("error", errorMessage(error));
    }
  }, [notify, onLowStockCountChange]);

  const loadData = useCallback(
    () => Promise.all([loadProducts(), loadCatalog()]),
    [loadProducts, loadCatalog],
  );

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const visibleValue = useMemo(
    () =>
      products.reduce(
        (total, product) => total + Number(product.price) * product.stock,
        0,
      ),
    [products],
  );
  const categoryPages = Math.max(
    1,
    Math.ceil(categories.length / API_PAGE_SIZE),
  );
  const visibleCategories = categories.slice(
    (categoryPage - 1) * API_PAGE_SIZE,
    categoryPage * API_PAGE_SIZE,
  );

  useEffect(() => {
    if (categoryPage > categoryPages) setCategoryPage(categoryPages);
  }, [categoryPage, categoryPages]);

  function openProduct(product?: Product) {
    setEditingProduct(product ?? null);
    setProductDraft(
      product
        ? {
            name: product.name,
            sku: product.sku,
            description: product.description,
            category: String(product.category),
            supplier: product.supplier ? String(product.supplier) : "",
            price: product.price,
            stock: String(product.stock),
            min_stock: String(product.min_stock),
            is_active: product.is_active,
          }
        : { ...emptyProduct },
    );
    setModal("product");
  }

  async function submitProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const payload = {
      name: productDraft.name,
      sku: productDraft.sku,
      description: productDraft.description,
      category: Number(productDraft.category),
      supplier: productDraft.supplier ? Number(productDraft.supplier) : null,
      price: productDraft.price,
      min_stock: Number(productDraft.min_stock),
      is_active: productDraft.is_active,
      ...(!editingProduct ? { stock: Number(productDraft.stock) } : {}),
    };
    try {
      await apiRequest(
        editingProduct ? `/products/${editingProduct.id}/` : "/products/",
        { method: editingProduct ? "PATCH" : "POST", body: payload },
      );
      setModal(null);
      notify("success", editingProduct ? "Producto actualizado." : "Producto creado.");
      await loadData();
    } catch (error) {
      notify("error", errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`¿Eliminar el producto ${product.name}?`)) return;
    try {
      await apiRequest(`/products/${product.id}/`, { method: "DELETE" });
      notify("success", "Producto eliminado.");
      await loadData();
    } catch (error) {
      notify("error", errorMessage(error));
    }
  }

  async function submitCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await apiRequest(
        editingCategory ? `/categories/${editingCategory.id}/` : "/categories/",
        {
          method: editingCategory ? "PATCH" : "POST",
          body: categoryDraft,
        },
      );
      setCategoryDraft({ name: "", description: "" });
      setEditingCategory(null);
      setModal(null);
      notify("success", editingCategory ? "Categoría actualizada." : "Categoría creada.");
      await loadData();
    } catch (error) {
      notify("error", errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function deleteCategory(category: Category) {
    if (!window.confirm(`¿Eliminar la categoría ${category.name}?`)) return;
    try {
      await apiRequest(`/categories/${category.id}/`, { method: "DELETE" });
      notify("success", "Categoría eliminada.");
      await loadData();
    } catch (error) {
      notify("error", errorMessage(error));
    }
  }

  function openCategory(category?: Category) {
    setEditingCategory(category ?? null);
    setCategoryDraft(
      category
        ? { name: category.name, description: category.description }
        : { name: "", description: "" },
    );
    setModal("category");
  }

  async function submitSupplier(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await apiRequest(
        editingSupplier ? `/suppliers/${editingSupplier.id}/` : "/suppliers/",
        {
          method: editingSupplier ? "PATCH" : "POST",
          body: supplierDraft,
        },
      );
      setSupplierDraft({ name: "", email: "", phone: "" });
      setEditingSupplier(null);
      setModal(null);
      notify("success", editingSupplier ? "Proveedor actualizado." : "Proveedor creado.");
      await loadData();
    } catch (error) {
      notify("error", errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function deleteSupplier(supplier: Supplier) {
    if (!window.confirm(`¿Eliminar el proveedor ${supplier.name}?`)) return;
    try {
      await apiRequest(`/suppliers/${supplier.id}/`, { method: "DELETE" });
      notify("success", "Proveedor eliminado.");
      await loadData();
    } catch (error) {
      notify("error", errorMessage(error));
    }
  }

  function openSupplier(supplier?: Supplier) {
    setEditingSupplier(supplier ?? null);
    setSupplierDraft(
      supplier
        ? {
            name: supplier.name,
            email: supplier.email,
            phone: supplier.phone,
          }
        : { name: "", email: "", phone: "" },
    );
    setModal("supplier");
  }

  async function submitMovement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await apiRequest("/stock-movements/", {
        method: "POST",
        body: {
          product: Number(movementDraft.product),
          movement_type: movementDraft.movement_type,
          quantity: Number(movementDraft.quantity),
          reason: movementDraft.reason,
        },
      });
      setModal(null);
      setMovementDraft({ product: "", movement_type: "IN", quantity: "1", reason: "" });
      notify("success", "Movimiento registrado y stock actualizado.");
      await loadData();
    } catch (error) {
      notify("error", errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  const currentTitle = navItems.find((item) => item.id === section)?.label ?? "Resumen";
  const lowProducts = products.filter((product) => product.stock <= product.min_stock);

  return (
    <div className={`app-shell accounting-shell ${embedded ? "embedded" : ""}`}>
      {!embedded && (
        <aside className="sidebar">
          <a className="sidebar-brand" href="#" onClick={(event) => { event.preventDefault(); setSection("overview"); }}>
            <span className="brand-mark">S</span><span>SoftMoney</span>
          </a>
          <div className="workspace-label">ESPACIO DE TRABAJO</div>
          <div className="workspace-card"><span className="workspace-icon">▦</span><span><strong>Contabilidad</strong><small>Inventario</small></span><span className="chevron">⌄</span></div>
          <div className="nav-label">MENÚ</div>
          <nav className="main-nav" aria-label="Navegación principal">
            {navItems.map((item) => (
              <button key={item.id} className={`nav-item ${section === item.id ? "active" : ""}`} onClick={() => setSection(item.id)}>
                <span className="nav-icon">{item.icon}</span><span>{item.label}</span>
                {item.id === "products" && lowStockCount > 0 && <span className="nav-count">{lowStockCount}</span>}
              </button>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <div className="help-card"><span className="help-icon">?</span><div><strong>¿Necesitas ayuda?</strong><small>Tu inventario, siempre claro.</small></div></div>
            <div className="user-card"><div className="avatar">{user.username.slice(0, 1).toUpperCase()}</div><div className="user-copy"><strong>{user.displayName}</strong><small>{user.email}</small></div></div>
          </div>
        </aside>
      )}

      <section className="main-area">
        {!embedded && (
          <header className="topbar">
            <div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{currentTitle}</strong></div>
            <div className="topbar-actions"><span className="connection"><i /> Datos de demostración</span><button className="top-avatar" title={`Sesión de ${user.username}`}>{user.username.slice(0, 1).toUpperCase()}</button></div>
          </header>
        )}
        <div className="page-content">
          {section === "overview" && (
            <>
              <div className="page-heading heading-row">
                <div><span className="eyebrow">VISTA GENERAL</span><h1>Buenos días, {user.displayName}<span className="wave">✦</span></h1><p>Aquí tienes el estado actual de tu inventario.</p></div>
                <button className="button primary" onClick={() => openProduct()}>＋ <span>Nuevo producto</span></button>
              </div>
              <div className="metrics-grid">
                <MetricCard label="Productos registrados" value={productCount} note="Productos en el inventario" icon="▦" tone="blue" />
                <MetricCard label="Stock bajo" value={lowStockCount} note="Requieren atención" icon="↘" tone="orange" />
                <MetricCard label="Movimientos" value={movementCount} note="Registros disponibles" icon="↕" tone="green" />
                <MetricCard label="Valor visible" value={currency(visibleValue)} note="Según los productos cargados" icon="$" tone="purple" />
              </div>
              <div className="content-grid">
                <section className="panel product-panel">
                  <div className="panel-heading"><div><h2>Productos recientes</h2><p>Estado del stock de tus productos.</p></div><button className="link-button" onClick={() => setSection("products")}>Ver productos <span>→</span></button></div>
                  <ProductTable products={products.slice(0, 6)} categories={categories} suppliers={suppliers} onEdit={openProduct} onDelete={deleteProduct} compact />
                </section>
                <section className="panel movement-panel">
                  <div className="panel-heading"><div><h2>Actividad reciente</h2><p>Últimos movimientos de stock.</p></div><button className="icon-button subtle" onClick={() => { setSection("movements"); setModal("movement"); }} title="Registrar movimiento">＋</button></div>
                  <MovementList movements={movements.slice(0, 5)} products={products} />
                  <button className="link-button movement-link" onClick={() => setSection("movements")}>Ver actividad <span>→</span></button>
                </section>
              </div>
              <section className="panel low-stock-panel">
                <div className="panel-heading"><div><h2>Necesitan atención</h2><p>Productos que alcanzaron su nivel mínimo.</p></div><button className="link-button" onClick={() => { setOnlyLowStock(true); setProductPage(1); setSection("products"); }}>Ver alertas <span>→</span></button></div>
                {lowProducts.length ? <ProductTable products={lowProducts.slice(0, 4)} categories={categories} suppliers={suppliers} onEdit={openProduct} onDelete={deleteProduct} compact /> : <EmptyState title="Todo en orden" detail="No hay productos con stock bajo en esta página." />}
              </section>
            </>
          )}

          {section === "products" && (
            <>
              <div className="page-heading heading-row"><div><span className="eyebrow">CATÁLOGO</span><h1>Productos</h1><p>Administra los productos y controla sus existencias.</p></div><button className="button primary" onClick={() => openProduct()}>＋ <span>Nuevo producto</span></button></div>
              <section className="panel table-panel">
                <div className="toolbar"><div className="search-box"><span>⌕</span><input aria-label="Buscar productos" placeholder="Buscar por nombre o SKU..." value={search} onChange={(e) => { setSearch(e.target.value); setProductPage(1); }} /></div><select className="filter-select" aria-label="Filtrar por categoría" value={selectedCategory} onChange={(e) => { setSelectedCategory(e.target.value); setProductPage(1); }}><option value="">Todas las categorías</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select><button className={`filter-button ${onlyLowStock ? "selected" : ""}`} onClick={() => { setOnlyLowStock(!onlyLowStock); setProductPage(1); }}>↘ <span>Stock bajo</span>{onlyLowStock && <b>×</b>}</button><span className="result-count">{productCount} resultados</span></div>
                <ProductTable products={products} categories={categories} suppliers={suppliers} onEdit={openProduct} onDelete={deleteProduct} loading={loadingData} />
                <Pagination page={productPage} pages={productPages} setPage={setProductPage} />
              </section>
            </>
          )}

          {section === "categories" && (
            <>
              <div className="page-heading heading-row"><div><span className="eyebrow">ORGANIZACIÓN</span><h1>Categorías</h1><p>Clasifica el catálogo para encontrar productos fácilmente.</p></div><button className="button primary" onClick={() => openCategory()}>＋ <span>Nueva categoría</span></button></div>
              <section className="panel table-panel"><div className="panel-heading"><div><h2>Todas las categorías</h2><p>{categories.length} categorías · 20 por página</p></div></div><CategoryTable categories={visibleCategories} onEdit={openCategory} onDelete={deleteCategory} /><Pagination page={categoryPage} pages={categoryPages} setPage={setCategoryPage} /></section>
            </>
          )}

          {section === "suppliers" && (
            <>
              <div className="page-heading heading-row"><div><span className="eyebrow">CONTACTOS</span><h1>Proveedores</h1><p>Ten a la mano los datos de tus proveedores.</p></div><button className="button primary" onClick={() => openSupplier()}>＋ <span>Nuevo proveedor</span></button></div>
              <section className="panel table-panel"><div className="panel-heading"><div><h2>Directorio de proveedores</h2><p>{suppliers.length} proveedores cargados</p></div></div><SupplierTable suppliers={suppliers} onEdit={openSupplier} onDelete={deleteSupplier} /></section>
            </>
          )}

          {section === "movements" && (
            <>
              <div className="page-heading heading-row"><div><span className="eyebrow">TRAZABILIDAD</span><h1>Movimientos</h1><p>Consulta las entradas y salidas registradas.</p></div><button className="button primary" onClick={() => setModal("movement")}>＋ <span>Registrar movimiento</span></button></div>
              <section className="panel table-panel"><div className="panel-heading"><div><h2>Historial de stock</h2><p>{movementCount} movimientos disponibles</p></div></div><MovementTable movements={movements} products={products} /></section>
            </>
          )}
        </div>
      </section>

      {modal && (
        <Modal title={modalTitle(modal, editingProduct, editingCategory, editingSupplier)} onClose={() => setModal(null)}>
          {modal === "product" && <form className="modal-form" onSubmit={submitProduct}>
            <div className="form-grid"><label>Nombre<input required value={productDraft.name} onChange={(e) => setProductDraft({ ...productDraft, name: e.target.value })} placeholder="Nombre del producto" /></label><label>SKU<input required value={productDraft.sku} onChange={(e) => setProductDraft({ ...productDraft, sku: e.target.value })} placeholder="Ej. PROD-001" /></label></div>
            <label>Descripción<textarea rows={2} value={productDraft.description} onChange={(e) => setProductDraft({ ...productDraft, description: e.target.value })} placeholder="Descripción opcional" /></label>
            <div className="form-grid"><label>Categoría<select required value={productDraft.category} onChange={(e) => setProductDraft({ ...productDraft, category: e.target.value })}><option value="">Selecciona una categoría</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label>Proveedor<select value={productDraft.supplier} onChange={(e) => setProductDraft({ ...productDraft, supplier: e.target.value })}><option value="">Sin proveedor</option>{suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}</select></label></div>
            <div className="form-grid"><label>Precio<input type="number" min="0" step="0.01" required value={productDraft.price} onChange={(e) => setProductDraft({ ...productDraft, price: e.target.value })} placeholder="0.00" /></label>{!editingProduct && <label>Stock inicial<input type="number" min="0" required value={productDraft.stock} onChange={(e) => setProductDraft({ ...productDraft, stock: e.target.value })} /></label>}<label>Stock mínimo<input type="number" min="0" required value={productDraft.min_stock} onChange={(e) => setProductDraft({ ...productDraft, min_stock: e.target.value })} /></label></div>
            <label className="check-label"><input type="checkbox" checked={productDraft.is_active} onChange={(e) => setProductDraft({ ...productDraft, is_active: e.target.checked })} /> Producto activo</label>
            {editingProduct && <p className="form-hint">Para cambiar existencias, registra una entrada o salida desde Movimientos.</p>}
            <ModalActions busy={busy} onCancel={() => setModal(null)} submitLabel={editingProduct ? "Guardar cambios" : "Crear producto"} />
          </form>}
          {modal === "category" && <form className="modal-form" onSubmit={submitCategory}><label>Nombre<input required value={categoryDraft.name} onChange={(e) => setCategoryDraft({ ...categoryDraft, name: e.target.value })} placeholder="Ej. Electrónica" /></label><label>Descripción<textarea rows={3} value={categoryDraft.description} onChange={(e) => setCategoryDraft({ ...categoryDraft, description: e.target.value })} placeholder="Descripción opcional" /></label><ModalActions busy={busy} onCancel={() => setModal(null)} submitLabel={editingCategory ? "Guardar cambios" : "Crear categoría"} /></form>}
          {modal === "supplier" && <form className="modal-form" onSubmit={submitSupplier}><label>Nombre<input required value={supplierDraft.name} onChange={(e) => setSupplierDraft({ ...supplierDraft, name: e.target.value })} placeholder="Nombre del proveedor" /></label><div className="form-grid"><label>Correo electrónico<input type="email" value={supplierDraft.email} onChange={(e) => setSupplierDraft({ ...supplierDraft, email: e.target.value })} placeholder="contacto@empresa.com" /></label><label>Teléfono<input value={supplierDraft.phone} onChange={(e) => setSupplierDraft({ ...supplierDraft, phone: e.target.value })} placeholder="+1 555 0100" /></label></div><ModalActions busy={busy} onCancel={() => setModal(null)} submitLabel={editingSupplier ? "Guardar cambios" : "Guardar proveedor"} /></form>}
          {modal === "movement" && <form className="modal-form" onSubmit={submitMovement}><label>Producto<select required value={movementDraft.product} onChange={(e) => setMovementDraft({ ...movementDraft, product: e.target.value })}><option value="">Selecciona un producto</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name} · Stock: {product.stock}</option>)}</select></label><div className="form-grid"><label>Tipo de movimiento<select value={movementDraft.movement_type} onChange={(e) => setMovementDraft({ ...movementDraft, movement_type: e.target.value as "IN" | "OUT" })}><option value="IN">Entrada</option><option value="OUT">Salida</option></select></label><label>Cantidad<input type="number" min="1" required value={movementDraft.quantity} onChange={(e) => setMovementDraft({ ...movementDraft, quantity: e.target.value })} /></label></div><label>Motivo<input value={movementDraft.reason} onChange={(e) => setMovementDraft({ ...movementDraft, reason: e.target.value })} placeholder="Compra, venta, ajuste..." /></label><p className="form-hint">El stock se actualizará automáticamente. Las salidas sin stock suficiente serán rechazadas.</p><ModalActions busy={busy} onCancel={() => setModal(null)} submitLabel="Registrar movimiento" /></form>}
        </Modal>
      )}
      {notice && <Toast notice={notice} />}
      {loadingData && <div className="sync-indicator"><i /> Sincronizando</div>}
    </div>
  );
}

function modalTitle(
  modal: NonNullable<InventoryAppModal>,
  product: Product | null,
  category: Category | null,
  supplier: Supplier | null,
) {
  if (modal === "product") return product ? "Editar producto" : "Nuevo producto";
  if (modal === "category") return category ? "Editar categoría" : "Nueva categoría";
  if (modal === "supplier") return supplier ? "Editar proveedor" : "Nuevo proveedor";
  return "Registrar movimiento";
}

type InventoryAppModal = "product" | "category" | "supplier" | "movement";

function MetricCard({ label, value, note, icon, tone }: { label: string; value: string | number; note: string; icon: string; tone: string }) {
  return <article className="metric-card"><div className={`metric-icon ${tone}`}>{icon}</div><span className="metric-label">{label}</span><strong className="metric-value">{value}</strong><span className="metric-note">{note}</span></article>;
}

function ProductTable({ products, categories, suppliers, onEdit, onDelete, compact = false, loading = false }: { products: Product[]; categories: Category[]; suppliers: Supplier[]; onEdit: (product: Product) => void; onDelete: (product: Product) => void; compact?: boolean; loading?: boolean }) {
  const categoryName = (id: number) => categories.find((category) => category.id === id)?.name ?? "—";
  const supplierName = (id: number | null) => suppliers.find((supplier) => supplier.id === id)?.name ?? "—";
  if (loading) return <div className="table-empty">Cargando productos...</div>;
  if (!products.length) return <EmptyState title="No hay productos" detail="Crea un producto para comenzar a gestionar tu inventario." />;
  return <div className="table-scroll"><table><thead><tr><th>PRODUCTO</th><th>CATEGORÍA</th>{!compact && <th>PROVEEDOR</th>}<th>PRECIO</th><th>STOCK</th>{!compact && <th>ESTADO</th>}<th aria-label="Acciones" /></tr></thead><tbody>{products.map((product) => <tr key={product.id}><td><div className="product-cell"><span className="product-thumb">{product.name.slice(0, 1).toUpperCase()}</span><span><strong>{product.name}</strong><small>{product.sku}</small></span></div></td><td>{categoryName(product.category)}</td>{!compact && <td>{supplierName(product.supplier)}</td>}<td>{currency(product.price)}</td><td><span className={`stock-badge ${product.stock <= product.min_stock ? "low" : "healthy"}`}><i />{product.stock} unidades</span></td>{!compact && <td><span className={`status-pill ${product.is_active ? "enabled" : "disabled"}`}>{product.is_active ? "Activo" : "Inactivo"}</span></td>}<td><div className="row-actions"><button title="Editar" onClick={() => onEdit(product)}>✎</button><button title="Eliminar" onClick={() => onDelete(product)}>×</button></div></td></tr>)}</tbody></table></div>;
}

function CategoryTable({ categories, onEdit, onDelete }: { categories: Category[]; onEdit: (category: Category) => void; onDelete: (category: Category) => void }) {
  if (!categories.length) return <EmptyState title="Aún no hay categorías" detail="Crea una categoría para organizar tus productos." />;
  return <div className="table-scroll"><table><thead><tr><th>CATEGORÍA</th><th>DESCRIPCIÓN</th><th>PRODUCTOS</th><th /></tr></thead><tbody>{categories.map((category) => <tr key={category.id}><td><div className="product-cell"><span className="category-thumb">◈</span><strong>{category.name}</strong></div></td><td>{category.description || "—"}</td><td><span className="soft-tag">{category.products_count} {category.products_count === 1 ? "producto" : "productos"}</span></td><td><div className="row-actions"><button title="Editar" onClick={() => onEdit(category)}>✎</button><button title="Eliminar" onClick={() => onDelete(category)}>×</button></div></td></tr>)}</tbody></table></div>;
}

function SupplierTable({ suppliers, onEdit, onDelete }: { suppliers: Supplier[]; onEdit: (supplier: Supplier) => void; onDelete: (supplier: Supplier) => void }) {
  if (!suppliers.length) return <EmptyState title="Aún no hay proveedores" detail="Agrega tus proveedores para asociarlos a productos." />;
  return <div className="table-scroll"><table><thead><tr><th>PROVEEDOR</th><th>CORREO</th><th>TELÉFONO</th><th /></tr></thead><tbody>{suppliers.map((supplier) => <tr key={supplier.id}><td><div className="product-cell"><span className="supplier-thumb">{supplier.name.slice(0, 1).toUpperCase()}</span><strong>{supplier.name}</strong></div></td><td>{supplier.email || "—"}</td><td>{supplier.phone || "—"}</td><td><div className="row-actions"><button title="Editar" onClick={() => onEdit(supplier)}>✎</button><button title="Eliminar" onClick={() => onDelete(supplier)}>×</button></div></td></tr>)}</tbody></table></div>;
}

function MovementList({ movements, products }: { movements: StockMovement[]; products: Product[] }) {
  if (!movements.length) return <EmptyState title="Sin actividad reciente" detail="Los movimientos de stock aparecerán aquí." />;
  return <div className="activity-list">{movements.map((movement) => {
    const product = products.find((item) => item.id === movement.product);
    return <div className="activity-item" key={movement.id}><span className={`movement-symbol ${movement.movement_type === "IN" ? "incoming" : "outgoing"}`}>{movement.movement_type === "IN" ? "↓" : "↑"}</span><div className="activity-copy"><strong>{product?.name ?? `Producto #${movement.product}`}</strong><span>{movement.reason || (movement.movement_type === "IN" ? "Entrada de stock" : "Salida de stock")}</span></div><div className="activity-amount"><strong className={movement.movement_type === "IN" ? "text-green" : "text-orange"}>{movement.movement_type === "IN" ? "+" : "−"}{movement.quantity}</strong><small>{dateLabel(movement.created_at)}</small></div></div>;
  })}</div>;
}

function MovementTable({ movements, products }: { movements: StockMovement[]; products: Product[] }) {
  if (!movements.length) return <EmptyState title="Sin movimientos" detail="Registra la primera entrada o salida de stock." />;
  return <div className="table-scroll"><table><thead><tr><th>PRODUCTO</th><th>TIPO</th><th>CANTIDAD</th><th>MOTIVO</th><th>FECHA</th></tr></thead><tbody>{movements.map((movement) => { const product = products.find((item) => item.id === movement.product); return <tr key={movement.id}><td><div className="product-cell"><span className="product-thumb">{product?.name.slice(0, 1).toUpperCase() ?? "P"}</span><span><strong>{product?.name ?? `Producto #${movement.product}`}</strong><small>{product?.sku ?? "—"}</small></span></div></td><td><span className={`movement-type ${movement.movement_type === "IN" ? "incoming" : "outgoing"}`}>{movement.movement_type === "IN" ? "Entrada" : "Salida"}</span></td><td>{movement.quantity} unidades</td><td>{movement.reason || "—"}</td><td>{dateLabel(movement.created_at)}</td></tr>; })}</tbody></table></div>;
}

function Pagination({ page, pages, setPage }: { page: number; pages: number; setPage: (page: number) => void }) {
  if (pages <= 1) return null;
  return <div className="pagination"><span>Página {page} de {pages}</span><div><button disabled={page <= 1} onClick={() => setPage(page - 1)}>← Anterior</button><button disabled={page >= pages} onClick={() => setPage(page + 1)}>Siguiente →</button></div></div>;
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <div className="empty-state"><span>◫</span><strong>{title}</strong><p>{detail}</p></div>;
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="modal-card" role="dialog" aria-modal="true" aria-label={title}><div className="modal-heading"><div><span className="eyebrow">GESTIÓN DE INVENTARIO</span><h2>{title}</h2></div><button className="icon-button" onClick={onClose} aria-label="Cerrar">×</button></div>{children}</section></div>;
}

function ModalActions({ busy, onCancel, submitLabel }: { busy: boolean; onCancel: () => void; submitLabel: string }) {
  return <div className="modal-actions"><button type="button" className="button secondary" onClick={onCancel}>Cancelar</button><button type="submit" className="button primary" disabled={busy}>{busy ? "Guardando..." : submitLabel}</button></div>;
}

function Toast({ notice }: { notice: Notice }) {
  return <div className={`toast ${notice.kind}`} role="status"><span>{notice.kind === "success" ? "✓" : "!"}</span>{notice.message}</div>;
}
