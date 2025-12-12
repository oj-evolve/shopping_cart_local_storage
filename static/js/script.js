// Cart state
        let cart = JSON.parse(localStorage.getItem('cart')) || {};

        // DOM elements
        const cartIcon = document.querySelector('.cart-icon');
        const cartSidebar = document.getElementById('cartSidebar');
        const cartOverlay = document.getElementById('cartOverlay');
        const closeCart = document.getElementById('closeCart');
        const cartItems = document.getElementById('cartItems');
        const cartDropZone = document.getElementById('cartDropZone');
        const totalItems = document.getElementById('totalItems');
        const totalPrice = document.getElementById('totalPrice');
        const cartBadge = document.querySelector('.cart-badge');
        const productCards = document.querySelectorAll('.card');
        const trashZone = document.getElementById('trashZone');
        const productsGrid = document.querySelector('.products-grid');
        const imageModal = document.getElementById('imageModal');
        const modalImage = document.getElementById('modalImage');
        const modalClose = document.getElementById('modalClose');

        // Open/Close cart
        cartIcon.addEventListener('click', () => {
            cartSidebar.classList.add('open');
            cartOverlay.classList.add('active');
        });

        closeCart.addEventListener('click', closeCartSidebar);
        cartOverlay.addEventListener('click', closeCartSidebar);

        function closeCartSidebar() {
            cartSidebar.classList.remove('open');
            cartOverlay.classList.remove('active');
        }

        // Drag and drop functionality
        productCards.forEach(card => {
            card.addEventListener('dragstart', (e) => {
                card.classList.add('dragging');
                const productData = {
                    id: card.dataset.id,
                    name: card.dataset.name,
                    price: parseFloat(card.dataset.price),
                    image: card.dataset.image
                };
                e.dataTransfer.setData('application/json', JSON.stringify(productData));
            });

            card.addEventListener('dragend', () => {
                card.classList.remove('dragging');
            });
        });

        // Cart icon drop zone
        cartIcon.addEventListener('dragover', (e) => {
            e.preventDefault();
            cartIcon.classList.add('drag-over');
        });

        cartIcon.addEventListener('dragleave', () => {
            cartIcon.classList.remove('drag-over');
        });

        cartIcon.addEventListener('drop', (e) => {
            e.preventDefault();
            cartIcon.classList.remove('drag-over');
            
            const productData = JSON.parse(e.dataTransfer.getData('application/json'));
            addToCart(productData);
        });

        // Drop zone events
        cartDropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            cartDropZone.classList.add('drag-over');
        });

        cartDropZone.addEventListener('dragleave', () => {
            cartDropZone.classList.remove('drag-over');
        });

        cartDropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            cartDropZone.classList.remove('drag-over');
            
            const productData = JSON.parse(e.dataTransfer.getData('application/json'));
            addToCart(productData);
        });

        // Cart sidebar drop
        cartSidebar.addEventListener('dragover', (e) => {
            e.preventDefault();
        });

        cartSidebar.addEventListener('drop', (e) => {
            e.preventDefault();
            const productData = JSON.parse(e.dataTransfer.getData('application/json'));
            addToCart(productData);
        });

        // Add to cart function
        function addToCart(product) {
            if (cart[product.id]) {
                cart[product.id].quantity += 1;
            } else {
                cart[product.id] = { ...product, quantity: 1 };
            }
            saveCart();
            renderCart();
        }

        // Update quantity
        function updateQuantity(id, change) {
            if (cart[id]) {
                cart[id].quantity += change;
                if (cart[id].quantity <= 0) {
                    delete cart[id];
                }
                saveCart();
                renderCart();
            }
        }

        // Remove from cart
        function removeFromCart(id) {
            delete cart[id];
            saveCart();
            renderCart();
        }

        // Save to localStorage
        function saveCart() {
            localStorage.setItem('cart', JSON.stringify(cart));
        }

        // Render cart
        function renderCart() {
            cartItems.innerHTML = '';
            let total = 0;
            let itemCount = 0;

            const cartArray = Object.values(cart);

            if (cartArray.length === 0) {
                cartItems.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
            } else {
                cartArray.forEach(item => {
                    total += item.price * item.quantity;
                    itemCount += item.quantity;

                    const cartItem = document.createElement('div');
                    cartItem.className = 'cart-item';
                    cartItem.draggable = true;
                    cartItem.dataset.id = item.id;
                    cartItem.innerHTML = `
                        <img src="${item.image}" alt="${item.name}">
                        <div class="cart-item-details">
                            <h4>${item.name}</h4>
                            <p class="price">₦${item.price.toFixed(2)}</p>
                            <div class="cart-item-quantity">
                                <button class="quantity-btn" onclick="updateQuantity('${item.id}', -1)">-</button>
                                <span>Qty: ${item.quantity}</span>
                                <button class="quantity-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
                            </div>
                        </div>
                        <button class="remove-btn" onclick="removeFromCart('${item.id}')">Remove</button>
                    `;
                    
                    // Add drag events to cart items
                    cartItem.addEventListener('dragstart', (e) => {
                        cartItem.classList.add('dragging');
                        e.dataTransfer.setData('text/plain', item.id);
                        trashZone.classList.add('active');
                    });

                    cartItem.addEventListener('dragend', () => {
                        cartItem.classList.remove('dragging');
                        trashZone.classList.remove('active');
                    });

                    cartItems.appendChild(cartItem);
                });
            }

            totalPrice.textContent = `₦${total.toFixed(2)}`;
            totalItems.textContent = itemCount;
            cartBadge.textContent = itemCount;
        }

        // Add to cart button functionality
        document.querySelectorAll('.btn').forEach((btn, index) => {
            btn.addEventListener('click', () => {
                const card = productCards[index];
                const productData = {
                    id: card.dataset.id,
                    name: card.dataset.name,
                    price: parseFloat(card.dataset.price),
                    image: card.dataset.image
                };
                addToCart(productData);
                
                // Open cart sidebar
                cartSidebar.classList.add('open');
                cartOverlay.classList.add('active');
            });
        });

        // Make functions global
        window.updateQuantity = updateQuantity;
        window.removeFromCart = removeFromCart;

        // Trash zone drop events
        trashZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            trashZone.classList.add('drag-over');
        });

        trashZone.addEventListener('dragleave', () => {
            trashZone.classList.remove('drag-over');
        });

        trashZone.addEventListener('drop', (e) => {
            e.preventDefault();
            trashZone.classList.remove('drag-over');
            
            const itemId = e.dataTransfer.getData('text/plain');
            removeFromCart(itemId);
        });

        // Initial render
        renderCart();

        // Image modal functionality
        document.querySelectorAll('.card img').forEach(img => {
            img.addEventListener('click', (e) => {
                e.stopPropagation();
                modalImage.src = img.src;
                imageModal.classList.add('active');
            });
        });

        modalClose.addEventListener('click', () => {
            imageModal.classList.remove('active');
        });

        imageModal.addEventListener('click', (e) => {
            if (e.target === imageModal) {
                imageModal.classList.remove('active');
            }
        });

        // Close modal with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && imageModal.classList.contains('active')) {
                imageModal.classList.remove('active');
            }
        });