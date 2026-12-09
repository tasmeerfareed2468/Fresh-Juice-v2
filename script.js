(function () {
    const STORAGE_KEY = "freshJuiceCart";
    let cart = [];

    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        if (Array.isArray(saved)) {
            cart = saved.map(function (item) {
                return {
                    name: String(item.name || "Fresh Juice"),
                    price: Number(item.price) || 0,
                    qty: Math.max(1, Number(item.qty) || 1)
                };
            });
        }
    } catch (err) {
        cart = [];
    }

    function escapeHtml(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function saveCart() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
        } catch (err) {
            // Ignore storage errors
        }
    }

    function renderCart() {
        const countEl = document.getElementById("cartCount");
        const totalEl = document.getElementById("cartTotal");
        const itemsEl = document.getElementById("cartItemsContainer");

        const totalQty = cart.reduce(function (sum, item) {
            return sum + item.qty;
        }, 0);

        const totalPrice = cart.reduce(function (sum, item) {
            return sum + (item.price * item.qty);
        }, 0);

        if (countEl) countEl.textContent = String(totalQty);
        if (totalEl) totalEl.textContent = "Rs. " + totalPrice;

        if (!itemsEl) return;

        if (cart.length === 0) {
            itemsEl.innerHTML = '<p class="text-muted text-center mt-4">Your cart is currently empty.</p>';
            return;
        }

        itemsEl.innerHTML = cart.map(function (item, index) {
            const lineTotal = item.price * item.qty;
            return `
                <div class="d-flex justify-content-between align-items-center bg-light p-2 rounded-3 mb-2 gap-2">
                    <div class="flex-grow-1">
                        <div class="fw-semibold small">${escapeHtml(item.name)}</div>
                        <small class="text-muted">Rs. ${item.price} &times; ${item.qty} = <strong>Rs. ${lineTotal}</strong></small>
                    </div>
                    <div class="d-flex align-items-center gap-1">
                        <button type="button" class="btn btn-sm btn-outline-secondary py-0 px-2 cart-qty-dec" data-index="${index}" aria-label="Decrease quantity">-</button>
                        <button type="button" class="btn btn-sm btn-outline-secondary py-0 px-2 cart-qty-inc" data-index="${index}" aria-label="Increase quantity">+</button>
                        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 cart-remove" data-index="${index}" aria-label="Remove item">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join("");
    }

    function addToCart(name, price) {
        const cleanName = String(name || "Fresh Juice").trim();
        const cleanPrice = Number(price) || 0;

        const existing = cart.find(function (item) {
            return item.name === cleanName && item.price === cleanPrice;
        });

        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ name: cleanName, price: cleanPrice, qty: 1 });
        }

        saveCart();
        renderCart();
    }

    function filterProducts() {
        const searchEl = document.getElementById("productSearch");
        const clearBtn = document.getElementById("clearSearchBtn");
        const query = (searchEl ? searchEl.value : "").toLowerCase().trim();
        const activeBtn = document.querySelector(".filter-btn.active");
        const activeCat = activeBtn ? (activeBtn.getAttribute("data-filter") || "all") : "all";

        if (clearBtn) {
            clearBtn.classList.toggle("d-none", query.length === 0);
        }

        let visibleCount = 0;

        document.querySelectorAll(".product-item").forEach(function (item) {
            const itemCat = (item.getAttribute("data-category") || "").toLowerCase().trim();
            const itemDataName = (item.getAttribute("data-name") || "").toLowerCase();
            const itemText = (item.textContent || "").toLowerCase();

            const matchesCat = (activeCat === "all" || itemCat === activeCat);
            const matchesSearch = (!query || itemDataName.includes(query) || itemText.includes(query));

            if (matchesCat && matchesSearch) {
                item.classList.remove("d-none");
                item.style.removeProperty("display");
                visibleCount++;
            } else {
                item.classList.add("d-none");
            }
        });

        let noResultEl = document.getElementById("noProductsMsg");
        const gridEl = document.getElementById("productGrid");
        if (gridEl) {
            if (visibleCount === 0) {
                if (!noResultEl) {
                    noResultEl = document.createElement("div");
                    noResultEl.id = "noProductsMsg";
                    noResultEl.className = "col-12 text-center py-4 text-muted fw-semibold";
                    noResultEl.textContent = "No matching juice or smoothie found.";
                    gridEl.appendChild(noResultEl);
                } else {
                    noResultEl.classList.remove("d-none");
                }
            } else if (noResultEl) {
                noResultEl.classList.add("d-none");
            }
        }
    }

    document.addEventListener("DOMContentLoaded", function () {
        renderCart();
        filterProducts();

        // Click events delegation
        document.addEventListener("click", function (e) {
            const addBtn = e.target.closest(".add-to-cart");
            if (addBtn) {
                const name = addBtn.getAttribute("data-name") || "Fresh Juice";
                const price = Number(addBtn.getAttribute("data-price")) || 0;
                addToCart(name, price);

                const originalText = addBtn.textContent;
                addBtn.textContent = "Added ✓";
                setTimeout(function () {
                    addBtn.textContent = originalText;
                }, 750);
                return;
            }

            const incBtn = e.target.closest(".cart-qty-inc");
            if (incBtn) {
                const idx = Number(incBtn.getAttribute("data-index"));
                if (cart[idx]) {
                    cart[idx].qty += 1;
                    saveCart();
                    renderCart();
                }
                return;
            }

            const decBtn = e.target.closest(".cart-qty-dec");
            if (decBtn) {
                const idx = Number(decBtn.getAttribute("data-index"));
                if (cart[idx]) {
                    if (cart[idx].qty > 1) {
                        cart[idx].qty -= 1;
                    } else {
                        cart.splice(idx, 1);
                    }
                    saveCart();
                    renderCart();
                }
                return;
            }

            const remBtn = e.target.closest(".cart-remove");
            if (remBtn) {
                const idx = Number(remBtn.getAttribute("data-index"));
                if (!Number.isNaN(idx) && cart[idx]) {
                    cart.splice(idx, 1);
                    saveCart();
                    renderCart();
                }
                return;
            }

            const placeOrderBtn = e.target.closest("#placeOrderBtn");
            if (placeOrderBtn) {
                if (cart.length === 0) {
                    alert("Please add a juice first.");
                    return;
                }
                alert("Order confirmed! Fresh juices are on the way.");
                cart = [];
                saveCart();
                renderCart();

                const drawerEl = document.getElementById("cartDrawer");
                if (drawerEl && window.bootstrap && bootstrap.Offcanvas) {
                    const instance = bootstrap.Offcanvas.getOrCreateInstance(drawerEl);
                    instance.hide();
                }
                return;
            }

            const clearBtn = e.target.closest("#clearSearchBtn");
            if (clearBtn) {
                const searchEl = document.getElementById("productSearch");
                if (searchEl) {
                    searchEl.value = "";
                    searchEl.focus();
                }
                filterProducts();
                return;
            }

            const filterBtn = e.target.closest(".filter-btn");
            if (filterBtn) {
                document.querySelectorAll(".filter-btn").forEach(function (btn) {
                    btn.classList.remove("btn-dark", "active");
                    btn.classList.add("btn-outline-dark");
                });
                filterBtn.classList.remove("btn-outline-dark");
                filterBtn.classList.add("btn-dark", "active");
                filterProducts();
                return;
            }

            const subscribeBtn = e.target.closest(".subscribe-btn");
            if (subscribeBtn) {
                const input = document.querySelector(".news-input");
                const email = input ? input.value.trim() : "";
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

                if (!emailRegex.test(email)) {
                    alert("Please enter a valid email address.");
                    return;
                }

                const modalEl = document.getElementById("subscribeModal");
                if (modalEl && window.bootstrap && bootstrap.Modal) {
                    bootstrap.Modal.getOrCreateInstance(modalEl).show();
                } else {
                    alert("Thank you for subscribing!");
                }

                if (input) input.value = "";
            }
        });

        // Bottle size selector change
        document.addEventListener("change", function (e) {
            const select = e.target.closest(".size-select");
            if (!select) return;

            const selectedPrice = Number(select.value) || 0;
            const selectedOption = select.options[select.selectedIndex];
            const rawLabel = selectedOption ? selectedOption.textContent : "";
            const sizeLabel = rawLabel.split("—")[0].split("-")[0].trim();

            const card = select.closest(".juice-card, .card-content");
            const btn = card ? card.querySelector(".add-to-cart") : null;
            if (btn) {
                const baseName = btn.getAttribute("data-base-name") || btn.getAttribute("data-name") || "Fresh Juice";
                btn.setAttribute("data-base-name", baseName);
                btn.setAttribute("data-price", String(selectedPrice));
                btn.setAttribute("data-name", `${baseName} (${sizeLabel})`);
                btn.textContent = `Add to Cart — Rs. ${selectedPrice}`;
            }
        });

        // Live search typing
        document.addEventListener("input", function (e) {
            if (e.target && e.target.id === "productSearch") {
                filterProducts();
            }
        });

        document.addEventListener("keyup", function (e) {
            if (e.target && e.target.id === "productSearch") {
                filterProducts();
            }
        });

        // Contact form submit
        document.addEventListener("submit", function (e) {
            if (e.target && e.target.id === "contactForm") {
                e.preventDefault();
                const nameInput = document.getElementById("contactName");
                const name = nameInput && nameInput.value.trim() ? nameInput.value.trim() : "Friend";
                alert(`Thank you, ${name}! Your message has been received.`);
                e.target.reset();
            }
        });

        // Fallback for broken image links
        document.querySelectorAll("img").forEach(function (img) {
            img.addEventListener("error", function () {
                if (!this.getAttribute("data-fallback-done")) {
                    this.setAttribute("data-fallback-done", "1");
                    this.src = "assets/images/removelogo.png";
                }
            });
        });
    });
})();