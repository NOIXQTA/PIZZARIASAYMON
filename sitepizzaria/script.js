const cart = [];

const formatCurrency = (value) =>
  new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR"
  }).format(value);

const cartItemsElement = document.querySelector("#cart-items");
const cartTotalElement = document.querySelector("#cart-total");
const whatsappLink = document.querySelector("#whatsapp-link");
const orderForm = document.querySelector("#order-form");
const clearCartButton = document.querySelector("#clear-cart");
const deliveryMethodInput = document.querySelector("#delivery-method");
const addressInput = document.querySelector("#customer-address");

const syncAddressRequirement = () => {
  addressInput.toggleAttribute("required", deliveryMethodInput.value === "Entrega");
};

const buildWhatsAppUrl = () => {
  if (!cart.length) {
    return null;
  }

  const formData = new FormData(orderForm);
  const method = formData.get("delivery-method");
  const items = cart
    .map((item) => `- ${item.quantity}x ${item.name} (${formatCurrency(item.price * item.quantity)})`)
    .join("\n");
  const total = formatCurrency(cart.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const customerName = formData.get("customer-name")?.toString().trim() || "Cliente";
  const customerPhone = formData.get("customer-phone")?.toString().trim() || "A confirmar";
  const address =
    method === "Entrega"
      ? formData.get("customer-address")?.toString().trim() || "A confirmar"
      : "Retirada no balcao";
  const notes = formData.get("order-notes")?.toString().trim() || "Sem observacoes";

  const message = [
    "Ola Bella Napoli! Gostaria de fazer este pedido:",
    "",
    items,
    "",
    `Nome: ${customerName}`,
    `Telefone: ${customerPhone}`,
    `Metodo: ${method}`,
    `Morada: ${address}`,
    `Observacoes: ${notes}`,
    `Total: ${total}`
  ].join("\n");

  return `https://wa.me/910221393?text=${encodeURIComponent(message)}`;
};

const syncWhatsAppLink = () => {
  const url = buildWhatsAppUrl();

  if (!url) {
    whatsappLink.href = "#";
    whatsappLink.classList.add("disabled-link");
    return;
  }

  whatsappLink.href = url;
  whatsappLink.classList.remove("disabled-link");
};

const renderCart = () => {
  cartItemsElement.innerHTML = "";

  if (!cart.length) {
    cartItemsElement.innerHTML = '<li class="empty-state">Adicione as pizzas favoritas para ver o carrinho ganhar vida.</li>';
    cartTotalElement.textContent = formatCurrency(0);
    syncWhatsAppLink();
    return;
  }

  cart.forEach((item) => {
    const itemElement = document.createElement("li");
    itemElement.className = "cart-item";
    itemElement.innerHTML = `
      <div>
        <strong>${item.name}</strong>
        <div class="quantity-controls">
          <button type="button" data-action="decrease" data-name="${item.name}">-</button>
          <span>${item.quantity}x</span>
          <button type="button" data-action="increase" data-name="${item.name}">+</button>
        </div>
      </div>
      <strong>${formatCurrency(item.price * item.quantity)}</strong>
    `;
    cartItemsElement.appendChild(itemElement);
  });

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartTotalElement.textContent = formatCurrency(total);
  syncWhatsAppLink();
};

const addToCart = (name, price) => {
  const existingItem = cart.find((item) => item.name === name);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ name, price, quantity: 1 });
  }

  renderCart();
};

const updateQuantity = (name, action) => {
  const item = cart.find((entry) => entry.name === name);

  if (!item) {
    return;
  }

  if (action === "increase") {
    item.quantity += 1;
  }

  if (action === "decrease") {
    item.quantity -= 1;
  }

  const nextCart = cart.filter((entry) => entry.quantity > 0);
  cart.length = 0;
  cart.push(...nextCart);
  renderCart();
};

document.querySelectorAll(".pizza-card").forEach((card) => {
  const button = card.querySelector(".add-to-cart");
  button.addEventListener("click", () => {
    addToCart(card.dataset.name, Number(card.dataset.price));
    card.animate(
      [
        { transform: "translateY(0)" },
        { transform: "translateY(-8px)" },
        { transform: "translateY(0)" }
      ],
      { duration: 350, easing: "ease-out" }
    );
  });
});

cartItemsElement.addEventListener("click", (event) => {
  const target = event.target;

  if (!(target instanceof HTMLButtonElement)) {
    return;
  }

  updateQuantity(target.dataset.name, target.dataset.action);
});

clearCartButton.addEventListener("click", () => {
  cart.length = 0;
  renderCart();
});

deliveryMethodInput.addEventListener("change", syncAddressRequirement);
orderForm.addEventListener("input", syncWhatsAppLink);

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!cart.length) {
    window.alert("Adicione pelo menos uma pizza ao pedido.");
    return;
  }

  const url = buildWhatsAppUrl();

  if (!url) {
    return;
  }

  whatsappLink.href = url;
  whatsappLink.classList.remove("disabled-link");
  window.open(url, "_blank", "noopener,noreferrer");
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  {
    threshold: 0.18
  }
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

syncAddressRequirement();
renderCart();
