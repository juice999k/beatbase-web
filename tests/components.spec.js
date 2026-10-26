import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import Button from "../src/components/Button";
import PaymentAlert from "../src/components/PaymentAlert";
import ProductCard from "../src/components/ProductCard";
import Cart from "../src/pages/Cart";
import Checkout from "../src/pages/Checkout";
import { ProductList } from "../src/pages/Catalog";
import { AuthProvider } from "../src/context/AuthContext";
import { CartProvider, useCart } from "../src/context/CartContext";
import {
  SEED_PRODUCTS,
  getProducts,
  resetMockData,
} from "../src/data/mockData";
import { addItem, calcSubtotal, calcTotal } from "../src/utils/cartUtils";
import { formatCLP } from "../src/utils/format";

/** monta la UI con Router + Auth + Cart (sin persistencia, estado inicial inyectado). */
function renderApp(ui, { items = [], route = "/" } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider initialUser={null}>
        <CartProvider initialItems={items} persist={false}>
          {ui}
        </CartProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

const CART_ITEMS = [
  {
    id: "starter",
    name: "API Básica (Starter)",
    price: 4990,
    period: "mes",
    quantity: 2,
  },
  {
    id: "addon-10k",
    name: "Add-on Extra 10k Requests",
    price: 2990,
    period: "único",
    quantity: 1,
  },
];

describe("BeatBase – componentes", () => {
  beforeEach(() => {
    localStorage.clear();
    resetMockData();
  });
  afterEach(cleanup);

  // 1
  it("1. Renderizado de lista: el catálogo muestra exactamente los planes del mock", async () => {
    const products = await getProducts();
    const { container } = renderApp(
      <ProductList products={products} onAddToCart={() => {}} />,
    );
    expect(products.length).toBe(5);
    expect(container.querySelectorAll(".product-card").length).toBe(
      products.length,
    );
  });

  // 2
  it("2. Renderizado de tarjeta: ProductCard muestra título y precio formateado", () => {
    const product = SEED_PRODUCTS[1]; // API Premium (Pro) – $14.990
    renderApp(<ProductCard product={product} onAddToCart={() => {}} />);
    expect(screen.getByRole("heading", { name: product.name })).not.toBeNull();
    expect(screen.getByText(formatCLP(product.price))).not.toBeNull();
    expect(formatCLP(14990).replace(/\s/g, "")).toContain("14.990");
  });

  // 3
  it("3. Carrito vacío: muestra el mensaje y oculta el botón de pago", () => {
    renderApp(<Cart />, { items: [] });
    expect(screen.getByText("Tu carrito está vacío.")).not.toBeNull();
    expect(screen.queryByText("Proceder al Checkout")).toBeNull();
  });

  // 4
  it("4. Error de pago: la alerta solo es visible cuando status === 'error'", () => {
    const { rerender } = render(<PaymentAlert status="success" />);
    expect(screen.queryByRole("alert")).toBeNull();

    rerender(<PaymentAlert status="error" message="Tarjeta rechazada" />);
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("Tarjeta rechazada");
  });

  // 5
  it("5. Props en Button: aplica variante, tamaño y texto recibidos", () => {
    render(
      <Button variant="danger" size="lg">
        Eliminar plan
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Eliminar plan" });
    expect(btn.className).toContain("btn-danger");
    expect(btn.className).toContain("btn-lg");
    expect(btn.getAttribute("type")).toBe("button");
  });

  // 6
  it('6. Callback: click en "Añadir al Carrito" ejecuta la función con el producto', () => {
    const product = SEED_PRODUCTS[0];
    const onAddToCart = jasmine.createSpy("onAddToCart");
    renderApp(<ProductCard product={product} onAddToCart={onAddToCart} />);
    fireEvent.click(screen.getByRole("button", { name: "Añadir al Carrito" }));
    expect(onAddToCart).toHaveBeenCalledTimes(1);
    expect(onAddToCart).toHaveBeenCalledWith(product, 1);
  });

  // 7
  it('7. Input controlado: change en "correo" actualiza el estado del checkout', () => {
    renderApp(<Checkout />, { items: CART_ITEMS });
    const correo = screen.getByLabelText(/Correo electrónico/);
    expect(correo.value).toBe("");
    fireEvent.change(correo, {
      target: { name: "correo", value: "ana@gmail.com" },
    });
    expect(screen.getByLabelText(/Correo electrónico/).value).toBe(
      "ana@gmail.com",
    );
  });

  // 8
  it("8. Cálculo: subtotal = precio × cantidad y total acumulado", () => {
    expect(calcSubtotal(CART_ITEMS[0])).toBe(9980);
    expect(calcSubtotal(CART_ITEMS[1])).toBe(2990);
    expect(calcTotal(CART_ITEMS)).toBe(12970);
    expect(calcTotal([])).toBe(0);
    // al agregar el mismo plan, se acumula la cantidad
    expect(calcTotal(addItem(CART_ITEMS, SEED_PRODUCTS[0], 1))).toBe(
      12970 + 4990,
    );
  });

  // 9
  it("9. removeFromCart excluye el ítem del estado", () => {
    function Probe() {
      const { items, removeFromCart } = useCart();
      return (
        <div>
          <ul>
            {items.map((it) => (
              <li key={it.id}>{it.name}</li>
            ))}
          </ul>
          <button onClick={() => removeFromCart("starter")}>quitar</button>
        </div>
      );
    }
    renderApp(<Probe />, { items: CART_ITEMS });
    expect(screen.getAllByRole("listitem").length).toBe(2);
    fireEvent.click(screen.getByText("quitar"));
    expect(screen.getAllByRole("listitem").length).toBe(1);
    expect(screen.queryByText("API Básica (Starter)")).toBeNull();
    expect(screen.getByText("Add-on Extra 10k Requests")).not.toBeNull();
  });

  // 10
  it("10. Validación: submit con campos vacíos se bloquea y emite alertas", () => {
    renderApp(
      <Routes>
        <Route path="/checkout" element={<Checkout />} />
        <Route
          path="/pago-exitoso/:orderId"
          element={<div>PAGINA_EXITO</div>}
        />
        <Route path="/pago-error" element={<div>PAGINA_ERROR</div>} />
      </Routes>,
      { items: CART_ITEMS, route: "/checkout" },
    );
    fireEvent.submit(
      screen.getByRole("form", { name: "Formulario de facturación" }),
    );

    expect(screen.getByRole("alert").textContent).toContain(
      "campos obligatorios",
    );
    expect(screen.getByText("El nombre es obligatorio.")).not.toBeNull();
    expect(screen.getByText("El correo es obligatorio.")).not.toBeNull();
    expect(screen.getByText("La calle es obligatoria.")).not.toBeNull();
    // no hubo navegación a exito ni a error: el submit quedo bloqueado
    expect(screen.queryByText("PAGINA_EXITO")).toBeNull();
    expect(screen.queryByText("PAGINA_ERROR")).toBeNull();
    expect(
      JSON.parse(localStorage.getItem("beatbase_orders") || "[]").length,
    ).toBe(0);
  });
});
