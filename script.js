document.addEventListener("DOMContentLoaded", function() {
  // Изменение шапки при скролле
  const header = document.querySelector(".header");

  function checkScroll() {
    if (window.scrollY > 100) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  }

  checkScroll();
  window.addEventListener("scroll", checkScroll);

  // Табы меню и фильтрация по категориям
  const menuTabs = document.querySelectorAll(".menu-tab");
  const menuItems = document.querySelectorAll(".menu-item");

  function animateItems(items) {
    items.forEach((item, index) => {
      setTimeout(() => {
        item.classList.add("show");
      }, index * 50);
    });
  }

  function filterMenu(category) {
    menuItems.forEach(item => {
      item.classList.remove("show");
      setTimeout(() => {
        item.style.display = "none";
      }, 300);
    });

    setTimeout(() => {
      let itemsToShow = [];

      if (category === "Все" || category === "All" || category === "Ҳама" || category === "所有") {
        itemsToShow = Array.from(menuItems);
      } else {
        itemsToShow = Array.from(menuItems).filter(item => {
          const itemCategory = item.querySelector(".menu-item-category").textContent.trim();
          return itemCategory === category ||
                 (category === "Хот-доги" && itemCategory.includes("хот дог")) ||
                 (category === "Hot Dogs" && itemCategory.includes("Hot Dog")) ||
                 (category === "Хот-догҳо" && itemCategory.includes("Хот-дог")) ||
                 (category === "热狗" && itemCategory.includes("热狗")) ||
                 (category === "Соусы" && itemCategory.includes("соус")) ||
                 (category === "Sauces" && itemCategory.includes("Sauce")) ||
                 (category === "Соусҳо" && itemCategory.includes("Соус")) ||
                 (category === "酱汁" && itemCategory.includes("酱"));
        });
      }

      itemsToShow.forEach(item => {
        item.style.display = "block";
      });

      animateItems(itemsToShow);
    }, 300);
  }

  menuTabs.forEach(tab => {
    tab.addEventListener("click", function() {
      menuTabs.forEach(t => t.classList.remove("active"));
      this.classList.add("active");

      const category = this.textContent.trim();
      filterMenu(category);
    });
  });

  setTimeout(() => {
    menuItems.forEach(item => {
      item.style.display = "block";
    });
    animateItems(menuItems);
  }, 300);

  // Плавная прокрутка
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function(e) {
      e.preventDefault();
      if (this.getAttribute("href") === "#") return;

      const targetElement = document.querySelector(this.getAttribute("href"));
      if (targetElement) {
        window.scrollTo({
          top: targetElement.offsetTop - 80,
          behavior: "smooth"
        });
      }
    });
  });

  // Корзина
  const cartModal = document.getElementById("cartModal");
  const cartItemsContainer = document.getElementById("cartItems");
  const cartTotalPrice = document.getElementById("cartTotalPrice");
  const orderTotal = document.getElementById("orderTotal");
  const closeModal = document.querySelector(".close-modal");
  const cartIcon = document.querySelectorAll(".cart-icon");
  const cartCount = document.querySelector(".cart-count");
  const checkoutForm = document.getElementById("checkoutForm");
  const orderTypeBtns = document.querySelectorAll(".order-type-btn");
  const addressGroup = document.getElementById("addressGroup");
  const pickupGroup = document.getElementById("pickupGroup");
  const paymentMethods = document.querySelectorAll(".payment-method");
  const submitOrder = document.getElementById("submitOrder");

  let cart = [];
  let totalPrice = 0;
  let orderType = "delivery";
  let paymentMethod = "cash";
  const deliveryCost = 10; // Стоимость доставки 10 TJS

  // Добавление нового адреса самовывоза
  const pickupLocationSelect = document.getElementById("pickupLocation");
  if (pickupLocationSelect) {
    // Проверяем, есть ли уже этот адрес
    const existingOption = Array.from(pickupLocationSelect.options).find(
      option => option.value === "Руба руи мехру мухаббат пиццерия"
    );
    
    if (!existingOption) {
      const newOption = document.createElement("option");
      newOption.value = "Руба руи мехру мухаббат пиццерия";
      newOption.textContent = "Руба руи мехру мухаббат пиццерия";
      newOption.setAttribute("data-translate", "pickup-option3");
      pickupLocationSelect.appendChild(newOption);
    }
  }

  cartIcon.forEach(icon => {
    icon.addEventListener("click", function(e) {
      e.preventDefault();
      updateCartModal();
      cartModal.style.display = "flex";
      document.body.style.overflow = "hidden";
    });
  });

  closeModal.addEventListener("click", function() {
    cartModal.style.display = "none";
    document.body.style.overflow = "auto";
  });

  window.addEventListener("click", function(e) {
    if (e.target === cartModal) {
      cartModal.style.display = "none";
      document.body.style.overflow = "auto";
    }
  });

  // Выбор типа заказа
  orderTypeBtns.forEach(btn => {
    btn.addEventListener("click", function() {
      orderTypeBtns.forEach(b => b.classList.remove("active"));
      this.classList.add("active");
      orderType = this.dataset.type;

      if (orderType === "delivery") {
        addressGroup.style.display = "block";
        pickupGroup.style.display = "none";
      } else {
        addressGroup.style.display = "none";
        pickupGroup.style.display = "block";
      }
      
      // Обновляем корзину при изменении типа заказа
      updateCartModal();
    });
  });

  // Выбор способа оплаты
  paymentMethods.forEach(method => {
    method.addEventListener("click", function() {
      paymentMethods.forEach(m => m.classList.remove("active"));
      this.classList.add("active");
      paymentMethod = this.dataset.method;
    });
  });

  // Обновление корзины в модальном окне
  function updateCartModal() {
    cartItemsContainer.innerHTML = "";
    let itemsTotal = 0; // Сумма только товаров без доставки
    totalPrice = 0; // Общая сумма с учетом доставки

    if (cart.length === 0) {
      // Получаем текст в зависимости от текущего языка
      const currentLang = document.documentElement.lang || 'ru';
      const emptyCartText = {
        ru: "Ваша корзина пуста",
        en: "Your cart is empty",
        tg: "Корзинаи шумо холӣ",
        zh: "您的购物车是空的"
      }[currentLang] || "Ваша корзина пуста";
      
      cartItemsContainer.innerHTML = `<div class="empty-cart">${emptyCartText}</div>`;
      cartTotalPrice.textContent = "0 TJS";
      orderTotal.textContent = "0 TJS";
      submitOrder.disabled = true;
      return;
    }

    cart.forEach((item, index) => {
      const cartItemElement = document.createElement("div");
      cartItemElement.className = "cart-item";
      cartItemElement.innerHTML = `
        <div class="cart-item-image-container">
          <img src="${item.img}" alt="${item.name}" class="cart-item-image">
        </div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${item.price} TJS</div>
        </div>
        <div class="cart-item-quantity">
          <button class="quantity-btn minus" data-index="${index}">-</button>
          <span class="quantity-value">${item.quantity}</span>
          <button class="quantity-btn plus" data-index="${index}">+</button>
        </div>
        <div class="remove-item" data-index="${index}">
          <i class="fas fa-trash"></i>
        </div>
      `;
      cartItemsContainer.appendChild(cartItemElement);
      itemsTotal += item.price * item.quantity;
    });

    // Добавляем стоимость доставки, если выбран тип "доставка"
    if (orderType === "delivery" && cart.length > 0) {
      const deliveryElement = document.createElement("div");
      deliveryElement.className = "cart-item delivery-item";
      deliveryElement.innerHTML = `
        <div class="cart-item-image-container">
          <div style="width: 40px; height: 40px; background: #f5f5f5; border-radius: 5px; display: flex; align-items: center; justify-content: center;">
            <i class="fas fa-shipping-fast" style="color: #e74c3c;"></i>
          </div>
        </div>
        <div class="cart-item-info">
          <div class="cart-item-name">Доставка</div>
          <div class="cart-item-price">${deliveryCost} TJS</div>
        </div>
        <div class="cart-item-quantity">
          <span class="quantity-value">1</span>
        </div>
        <div></div>
      `;
      cartItemsContainer.appendChild(deliveryElement);
      totalPrice = itemsTotal + deliveryCost;
    } else {
      totalPrice = itemsTotal;
    }

    cartTotalPrice.textContent = `${totalPrice} TJS`;
    orderTotal.textContent = `${totalPrice} TJS`;
    submitOrder.disabled = false;

    document.querySelectorAll(".quantity-btn.minus").forEach(btn => {
      btn.addEventListener("click", function() {
        const index = parseInt(this.dataset.index);
        if (cart[index].quantity > 1) {
          cart[index].quantity--;
          showToast(`Уменьшено количество "${cart[index].name}"`);
        } else {
          const removedItem = cart[index].name;
          cart.splice(index, 1);
          showToast(`Удалено "${removedItem}" из корзины`);
        }
        updateCart();
      });
    });

    document.querySelectorAll(".quantity-btn.plus").forEach(btn => {
      btn.addEventListener("click", function() {
        const index = parseInt(this.dataset.index);
        cart[index].quantity++;
        showToast(`Увеличено количество "${cart[index].name}"`);
        updateCart();
      });
    });

    document.querySelectorAll(".remove-item").forEach(btn => {
      btn.addEventListener("click", function() {
        const index = parseInt(this.dataset.index);
        const removedItem = cart[index].name;
        cart.splice(index, 1);
        showToast(`Удалено "${removedItem}" из корзины`);
        updateCart();
      });
    });
  }

  function updateCart() {
    let count = 0;
    cart.forEach(item => {
      count += item.quantity;
    });

    cartCount.textContent = count;
    updateCartModal();
    localStorage.setItem("cart", JSON.stringify(cart));
  }

  function loadCart() {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      cart = JSON.parse(savedCart);
      updateCart();
    }
  }

  function showToast(message, type = "success") {
    const toastContainer = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <i class="fas fa-${type === "success" ? "check" : type === "error" ? "times" : "exclamation"}"></i>
      <span>${message}</span>
    `;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  function getPaymentMethodName(method) {
    const currentLang = document.documentElement.lang || 'ru';
    
    if (currentLang === 'en') {
      switch(method) {
        case "cash": return "Cash";
        case "ds": return "Dushanbe City";
        case "alif": return "Alif";
        default: return "Unknown";
      }
    } else if (currentLang === 'tg') {
      switch(method) {
        case "cash": return "Нақд";
        case "ds": return "Душанбе Сити";
        case "alif": return "Алиф";
        default: return "Номаълум";
      }
    } else if (currentLang === 'zh') {
      switch(method) {
        case "cash": return "现金";
        case "ds": return "杜尚别城市";
        case "alif": return "阿里夫";
        default: return "未知";
      }
    } else {
      switch(method) {
        case "cash": return "Наличные";
        case "ds": return "Душанбе Сити";
        case "alif": return "Алиф";
        default: return "Неизвестно";
      }
    }
  }

  checkoutForm.addEventListener("submit", function(e) {
    e.preventDefault();
    const phoneInput = document.getElementById("phone");
    if (!phoneInput.checkValidity()) {
      const currentLang = document.documentElement.lang || 'ru';
      const errorText = {
        ru: "Пожалуйста, введите корректный номер телефона (9 цифр)",
        en: "Please enter a valid phone number (9 digits)",
        tg: "Лутфан рақами телефони дурустро ворид кунед (9 рақам)",
        zh: "请输入有效的电话号码（9位数字）"
      }[currentLang] || "Пожалуйста, введите корректный номер телефона (9 цифр)";
      
      showToast(errorText, "error");
      phoneInput.focus();
      return;
    }

    const name = document.getElementById("name").value;
    const phone = "+992" + document.getElementById("phone").value;
    const address = orderType === "delivery" 
      ? document.getElementById("address").value 
      : document.getElementById("pickupLocation").value;
    const comments = document.getElementById("comments").value;

    let message = `Новый заказ из SaFar:\n\n`;
    message += `Имя: ${name}\nТелефон: ${phone}\nТип заказа: ${orderType === "delivery" ? "Доставка" : "Самовывоз"}\nАдрес: ${address}\nСпособ оплаты: ${getPaymentMethodName(paymentMethod)}\nКомментарий: ${comments || "нет"}\n\nЗаказ:\n`;

    cart.forEach(item => {
      message += `${item.name} - ${item.quantity} x ${item.price} TJS = ${item.quantity * item.price} TJS\n`;
    });

    // Добавляем стоимость доставки в сообщение
    if (orderType === "delivery" && cart.length > 0) {
      message += `Доставка: ${deliveryCost} TJS\n`;
      message += `\nИтого: ${totalPrice} TJS (включая доставку)`;
    } else {
      message += `\nИтого: ${totalPrice} TJS`;
    }

    const botToken = "8491592583:AAGMhSt8TYXgbgpYkOdwzhSb8xMhfmlQgIs";
    const chatId = "6699477803";
    const url = `https://api.telegram.org/bot${botToken}/sendMessage?chat_id=${chatId}&text=${encodeURIComponent(message)}`;

    showToast("Отправляем ваш заказ...", "warning");

    fetch(url)
      .then(response => response.json())
      .then(data => {
        if (data.ok) {
          const currentLang = document.documentElement.lang || 'ru';
          const successText = {
            ru: "Ваш заказ успешно оформлен! Мы свяжемся с вами в ближайшее время.",
            en: "Your order has been successfully placed! We will contact you soon.",
            tg: "Фармоиши шумо бо муваффақият тасдиқ шуд! Мо ба зудӣ бо шумо тамос мегирем.",
            zh: "您的订单已成功提交！我们将尽快与您联系。"
          }[currentLang] || "Ваш заказ успешно оформлен! Мы свяжемся с вами в ближайшее время.";
          
          showToast(successText);
          cart = [];
          updateCart();
          cartModal.style.display = "none";
          document.body.style.overflow = "auto";
          checkoutForm.reset();
        } else {
          const errorText = {
            ru: "Произошла ошибка при оформлении заказа. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.",
            en: "An error occurred while placing your order. Please try again or contact us by phone.",
            tg: "Ҳангоми тасдиқи фармоиш хато рух дод. Лутфан бори дигар кӯшиш кунед ё бо мо тамос гиред.",
            zh: "下单时发生错误。请重试或通过电话联系我们。"
          }[currentLang] || "Произошла ошибка при оформлении заказа. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.";
          
          showToast(errorText, "error");
        }
      })
      .catch(error => {
        console.error("Error:", error);
        const errorText = {
          ru: "Произошла ошибка при оформлении заказа. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.",
          en: "An error occurred while placing your order. Please try again or contact us by phone.",
          tg: "Ҳангоми тасдиқи фармоиш хато рух дод. Лутфан бори дигар кӯшиш кунед ё бо мо тамос гиред.",
          zh: "下单时发生错误。请重试或通过电话联系我们。"
        }[document.documentElement.lang || 'ru'] || "Произошла ошибка при оформлении заказа. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.";
        
        showToast(errorText, "error");
      });
  });

  // Добавление товаров в корзину с фото
  const addButtons = document.querySelectorAll(".menu-item-btn");

  addButtons.forEach(button => {
    button.addEventListener("click", function() {
      const productCard = this.closest(".menu-item");
      const productName = productCard.querySelector(".menu-item-name").textContent;
      const productPrice = parseFloat(productCard.querySelector(".menu-item-price").textContent);

      let imgStyle = productCard.querySelector(".menu-item-img").style.backgroundImage;
      let productImg = imgStyle.slice(5, -2);

      const existingItemIndex = cart.findIndex(item => item.name === productName);

      if (existingItemIndex !== -1) {
        cart[existingItemIndex].quantity++;
        const currentLang = document.documentElement.lang || 'ru';
        const toastText = {
          ru: `Добавлено еще "${productName}" в корзину`,
          en: `Added another "${productName}" to cart`,
          tg: `Боз як "${productName}" ба корзина илова шуд`,
          zh: `又添加了一个 "${productName}" 到购物车`
        }[currentLang] || `Добавлено еще "${productName}" в корзину`;
        
        showToast(toastText);
      } else {
        cart.push({
          name: productName,
          price: productPrice,
          quantity: 1,
          img: productImg
        });
        const currentLang = document.documentElement.lang || 'ru';
        const toastText = {
          ru: `"${productName}" добавлен в корзину`,
          en: `"${productName}" added to cart`,
          tg: `"${productName}" ба корзина илова шуд`,
          zh: `"${productName}" 已添加到购物车`
        }[currentLang] || `"${productName}" добавлен в корзину`;
        
        showToast(toastText);
      }

      updateCart();

      this.style.transform = "scale(1.2)";
      setTimeout(() => {
        this.style.transform = "";
      }, 200);

      if (productImg) {
        const productImgElement = document.createElement("div");
        productImgElement.style.position = "fixed";
        productImgElement.style.width = "50px";
        productImgElement.style.height = "50px";
        productImgElement.style.borderRadius = "50%";
        productImgElement.style.backgroundImage = `url(${productImg})`;
        productImgElement.style.backgroundSize = "cover";
        productImgElement.style.backgroundPosition = "center";
        productImgElement.style.zIndex = "1000";

        const rect = productCard.getBoundingClientRect();
        productImgElement.style.top = rect.top + "px";
        productImgElement.style.left = rect.left + "px";
        productImgElement.className = "flying-item";

        document.body.appendChild(productImgElement);

        setTimeout(() => {
          productImgElement.remove();
        }, 600);
      }
    });
  });

  // Маска для телефона
  const phoneInput = document.getElementById("phone");
  phoneInput.addEventListener("input", function() {
    this.value = this.value.replace(/\D/g, "").slice(0, 9);
  });

  // Открытие корзины по клику на "Заказать онлайн"
  const openCartButtons = document.querySelectorAll(".open-cart");
  openCartButtons.forEach(button => {
    button.addEventListener("click", function(e) {
      e.preventDefault();
      updateCartModal();
      cartModal.style.display = "flex";
      document.body.style.overflow = "hidden";
    });
  });

  // Логика для кнопки "Заказать доставку"
  const orderDeliveryButtons = document.querySelectorAll(".order-delivery");
  orderDeliveryButtons.forEach(button => {
    button.addEventListener("click", function(e) {
      e.preventDefault();
      if (cart.length === 0) {
        const currentLang = document.documentElement.lang || 'ru';
        const warningText = {
          ru: "Ваша корзина пуста. Выберите товар.",
          en: "Your cart is empty. Select a product.",
          tg: "Корзинаи шумо холӣ аст. Маҳсулотро интихоб кунед.",
          zh: "您的购物车是空的。请选择商品。"
        }[currentLang] || "Ваша корзина пуста. Выберите товар.";
        
        showToast(warningText, "warning");
        document.querySelector("#menu").scrollIntoView({ behavior: "smooth" });
      } else {
        // Устанавливаем тип заказа "доставка"
        orderType = "delivery";
        orderTypeBtns.forEach(btn => {
          btn.classList.remove("active");
          if (btn.dataset.type === "delivery") {
            btn.classList.add("active");
          }
        });
        addressGroup.style.display = "block";
        pickupGroup.style.display = "none";
        
        updateCartModal();
        cartModal.style.display = "flex";
        document.body.style.overflow = "hidden";
      }
    });
  });
  
  // ========== КОМПАКТНЫЙ ЯЗЫКОВОЙ СЕЛЕКТОР ==========
  const compactLanguageBtn = document.getElementById('compactLanguageBtn');
  const compactLanguageDropdown = document.getElementById('compactLanguageDropdown');
  const compactLanguageItems = document.querySelectorAll('.compact-language-item');
  const compactLanguageSelector = document.querySelector('.compact-language-selector');

  if (compactLanguageBtn && compactLanguageDropdown) {
    // Открытие/закрытие выпадающего списка
    compactLanguageBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      compactLanguageSelector.classList.toggle('active');
    });
    
    // Обработка выбора языка
    compactLanguageItems.forEach(item => {
      item.addEventListener('click', function() {
        const lang = this.dataset.lang;
        
        // Убираем активный класс у всех
        compactLanguageItems.forEach(i => i.classList.remove('active'));
        // Добавляем активный класс текущему
        this.classList.add('active');
        
        // Обновляем кнопку
        const flag = this.querySelector('.compact-language-flag').textContent;
        const text = this.querySelector('span:not(.compact-language-flag)').textContent;
        const shortCode = lang.toUpperCase();
        
        compactLanguageBtn.querySelector('.compact-language-flag').textContent = flag;
        compactLanguageBtn.querySelector('span:not(.compact-language-flag)').textContent = shortCode;
        
        // Закрываем выпадающий список
        compactLanguageSelector.classList.remove('active');
        
        // Вызываем функцию смены языка из lang.js
        if (window.switchLanguage) {
          window.switchLanguage(lang);
        } else if (window.changeLanguage) {
          window.changeLanguage(lang);
        } else {
          // Если lang.js не загружен, перезагружаем с новым языком
          document.documentElement.lang = lang;
          console.log('Язык изменен на:', lang);
          location.reload();
        }
      });
    });
    
    // Закрытие при клике вне селектора
    document.addEventListener('click', function(e) {
      if (!compactLanguageSelector.contains(e.target)) {
        compactLanguageSelector.classList.remove('active');
      }
    });
    
    // Закрытие при нажатии ESC
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') {
        compactLanguageSelector.classList.remove('active');
      }
    });
    
    // Устанавливаем начальный язык из localStorage
    const savedLang = localStorage.getItem('preferredLanguage') || 'ru';
    const activeItem = Array.from(compactLanguageItems).find(item => item.dataset.lang === savedLang);
    if (activeItem) {
      const flag = activeItem.querySelector('.compact-language-flag').textContent;
      const shortCode = savedLang.toUpperCase();
      compactLanguageBtn.querySelector('.compact-language-flag').textContent = flag;
      compactLanguageBtn.querySelector('span:not(.compact-language-flag)').textContent = shortCode;
      
      // Активируем соответствующий элемент в выпадающем списке
      compactLanguageItems.forEach(item => item.classList.remove('active'));
      activeItem.classList.add('active');
    }
  }

  // ========== УЛУЧШЕННЫЙ UI ДЛЯ МЕНЮ ТАБОВ НА МОБИЛЬНЫХ ==========
  
  // Функция для улучшения отображения табов на мобильных
  function enhanceMobileTabs() {
    const menuTabsContainer = document.querySelector('.menu-tabs');
    if (!menuTabsContainer) return;
    
    if (window.innerWidth <= 768) {
      // Добавляем класс для мобильных
      menuTabsContainer.classList.add('mobile-tabs');
      
      // Улучшаем доступность
      menuTabs.forEach(tab => {
        tab.setAttribute('role', 'button');
        tab.setAttribute('tabindex', '0');
        
        // Активация по Enter/Space
        tab.addEventListener('keydown', function(e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.click();
          }
        });
        
        // Визуальная обратная связь для тач-устройств
        tab.addEventListener('touchstart', function() {
          this.style.transform = 'scale(0.95)';
        });
        
        tab.addEventListener('touchend', function() {
          this.style.transform = '';
        });
      });
      
      // Скрываем лишние табы на очень маленьких экранах (опционально)
      if (window.innerWidth <= 360) {
        // Можно добавить логику для скрытия некоторых табов
        // или их перекомпоновки
      }
    } else {
      // На больших экранах убираем мобильные классы
      menuTabsContainer.classList.remove('mobile-tabs');
    }
  }
  
  // Авто-скролл активного таба в видимую область (только для десктопа)
  function scrollActiveTabIntoView() {
    if (window.innerWidth > 768) {
      const activeTab = document.querySelector('.menu-tab.active');
      if (activeTab) {
        activeTab.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center'
        });
      }
    }
  }
  
  // Вызываем после клика по табу
  menuTabs.forEach(tab => {
    tab.addEventListener("click", function() {
      setTimeout(scrollActiveTabIntoView, 300);
    });
  });
  
  // Свайп по меню-табам на мобильных (только для горизонтальной прокрутки на десктопе)
  let touchStartX = 0;
  let touchEndX = 0;
  const menuTabsContainer = document.querySelector('.menu-tabs');
  
  if (menuTabsContainer) {
    // Только для больших экранов, где есть горизонтальная прокрутка
    if (window.innerWidth > 768) {
      menuTabsContainer.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, {passive: true});
      
      menuTabsContainer.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipeTabs();
      }, {passive: true});
    }
  }
  
  function handleSwipeTabs() {
    if (window.innerWidth <= 768) return; // Отключаем свайп на мобильных
    
    const threshold = 50;
    const deltaX = touchEndX - touchStartX;
    
    if (Math.abs(deltaX) > threshold) {
      const scrollAmount = deltaX > 0 ? -100 : 100;
      menuTabsContainer.scrollBy({
        left: scrollAmount,
        behavior: 'smooth'
      });
    }
  }
  
  // Ленивая загрузка изображений для мобильных
  function lazyLoadImages() {
    if ('IntersectionObserver' in window && window.innerWidth <= 768) {
      const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
              img.style.backgroundImage = `url(${img.dataset.src})`;
              observer.unobserve(img);
            }
          }
        });
      });
      
      document.querySelectorAll('.menu-item-img').forEach(img => {
        const currentBg = img.style.backgroundImage;
        if (currentBg && currentBg !== 'none') {
          img.dataset.src = currentBg.slice(5, -2);
          img.style.backgroundImage = 'none';
          img.style.backgroundColor = '#f5f5f5';
          imageObserver.observe(img);
        }
      });
    }
  }
  
  // Оптимизация для очень маленьких экранов при загрузке
  function optimizeForUltraSmallScreens() {
    const isVerySmallScreen = window.innerWidth <= 320;
    
    if (isVerySmallScreen) {
      // Скрываем текст в языковом переключателе на очень маленьких экранах
      const compactLanguageBtnText = compactLanguageBtn?.querySelector('span:not(.compact-language-flag)');
      if (compactLanguageBtnText) {
        compactLanguageBtnText.style.display = 'none';
      }
    } else {
      // Сбрасываем стили для языка на больших экранах
      const compactLanguageBtnText = compactLanguageBtn?.querySelector('span:not(.compact-language-flag)');
      if (compactLanguageBtnText) {
        compactLanguageBtnText.style.display = '';
      }
    }
  }
  
  // Инициализация всех улучшений
  function initMobileOptimizations() {
    enhanceMobileTabs();
    lazyLoadImages();
    optimizeForUltraSmallScreens();
  }
  
  // Запускаем оптимизации при загрузке
  setTimeout(initMobileOptimizations, 500);
  
  // И при изменении размера окна
  window.addEventListener('resize', function() {
    initMobileOptimizations();
    
    // Переинициализируем свайп для табов при изменении размера
    if (menuTabsContainer) {
      menuTabsContainer.removeEventListener('touchstart', () => {});
      menuTabsContainer.removeEventListener('touchend', () => {});
      
      if (window.innerWidth > 768) {
        menuTabsContainer.addEventListener('touchstart', (e) => {
          touchStartX = e.changedTouches[0].screenX;
        }, {passive: true});
        
        menuTabsContainer.addEventListener('touchend', (e) => {
          touchEndX = e.changedTouches[0].screenX;
          handleSwipeTabs();
        }, {passive: true});
      }
    }
  });
  
  // Предотвращаем масштабирование при двойном тапе на инпуты
  document.querySelectorAll('input, textarea, select').forEach(el => {
    el.addEventListener('touchstart', function(e) {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    }, {passive: false});
  });
  
  // Добавляем улучшенную анимацию кнопки добавления в корзину
  addButtons.forEach(button => {
    button.addEventListener("click", function() {
      // Добавляем класс для анимации
      this.classList.add('added');
      setTimeout(() => {
        this.classList.remove('added');
      }, 300);
    });
  });

  // Загрузка корзины при загрузке страницы
  loadCart();
});