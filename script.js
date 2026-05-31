const SUPABASE_URL = 'https://whpubqzyqpxagejzypaa.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_Kt_iJ4Y0MkItgwZS4KPXTA_nH1nCgyc';

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const loginSection = document.getElementById('login-section');
const appSection = document.getElementById('app-section');
const loginForm = document.getElementById('login-form');
const signupButton = document.getElementById('signup-button');
const loginMessage = document.getElementById('login-message');
const appMessage = document.getElementById('app-message');
const userEmail = document.getElementById('user-email');
const signoutButton = document.getElementById('signout-button');

const categoryForm = document.getElementById('category-form');
const categoryNameInput = document.getElementById('category-name');
const categoryIdInput = document.getElementById('category-id');
const categoryCancelButton = document.getElementById('category-cancel-button');
const categoryTableBody = document.getElementById('category-table-body');

const productForm = document.getElementById('product-form');
const productNameInput = document.getElementById('product-name');
const productCategorySelect = document.getElementById('product-category');
const productPriceInput = document.getElementById('product-price');
const productStockInput = document.getElementById('product-stock');
const productIdInput = document.getElementById('product-id');
const productCancelButton = document.getElementById('product-cancel-button');
const productTableBody = document.getElementById('product-table-body');

const productSelector = document.getElementById('product-selector');
const addCartButton = document.getElementById('add-cart-button');
const cartBody = document.getElementById('cart-body');
const cartTotalElement = document.getElementById('cart-total');
const checkoutButton = document.getElementById('checkout-button');
const transactionTableBody = document.getElementById('transaction-table-body');
const menuButtons = document.querySelectorAll('.menu-button');
const panels = document.querySelectorAll('.panel');

let categories = [];
let products = [];
let transactions = [];
let cart = [];

function showLogin(message = '') {
  loginSection.classList.remove('hidden');
  appSection.classList.add('hidden');
  loginMessage.textContent = message;
  appMessage.textContent = '';
}

function showApp(email) {
  loginSection.classList.add('hidden');
  appSection.classList.remove('hidden');
  userEmail.textContent = `Masuk sebagai ${email}`;
  document.getElementById('account-email').textContent = email;
  loginMessage.textContent = '';
  switchPanel('cashier-panel');
}

function setAppMessage(message, isError = false) {
  appMessage.textContent = message;
  appMessage.style.color = isError ? 'var(--danger)' : 'var(--primary)';
}

function setLoginMessage(message, isError = false) {
  loginMessage.textContent = message;
  loginMessage.style.color = isError ? 'var(--danger)' : 'var(--primary)';
}

function formatCurrency(value) {
  return `Rp ${Number(value || 0).toLocaleString('id-ID')}`;
}

function switchPanel(panelId) {
  panels.forEach((panel) => {
    panel.classList.toggle('hidden', panel.id !== panelId);
  });
  menuButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.panel === panelId);
  });
  appMessage.textContent = '';
}

async function loadCategories() {
  const { data, error } = await supabaseClient.from('kategori').select('*').order('id', { ascending: true });
  if (error) {
    setAppMessage(`Gagal memuat kategori: ${error.message}`, true);
    categories = [];
    renderCategories();
    return;
  }
  categories = data || [];
  renderCategories();
}

function renderCategories() {
  productCategorySelect.innerHTML = '<option value="">Pilih kategori...</option>';
  categories.forEach((category) => {
    const option = document.createElement('option');
    option.value = category.id;
    option.textContent = category.nama_kategori;
    productCategorySelect.appendChild(option);
  });

  categoryTableBody.innerHTML = '';
  if (!categories.length) {
    categoryTableBody.innerHTML = '<tr><td colspan="3">Belum ada kategori.</td></tr>';
    return;
  }

  categories.forEach((category) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${category.id}</td>
      <td>${category.nama_kategori}</td>
      <td></td>
    `;

    const actionsCell = row.querySelector('td:last-child');
    const editButton = document.createElement('button');
    editButton.className = 'secondary';
    editButton.textContent = 'Edit';
    editButton.addEventListener('click', () => editCategory(category));

    const deleteButton = document.createElement('button');
    deleteButton.className = 'secondary';
    deleteButton.textContent = 'Hapus';
    deleteButton.addEventListener('click', () => deleteCategory(category.id));

    actionsCell.appendChild(editButton);
    actionsCell.appendChild(deleteButton);
    categoryTableBody.appendChild(row);
  });
}

async function loadProducts() {
  const { data, error } = await supabaseClient.from('produk').select('*').order('id', { ascending: true });
  if (error) {
    setAppMessage(`Gagal memuat produk: ${error.message}`, true);
    products = [];
    renderProducts();
    renderProductSelector();
    return;
  }
  products = data || [];
  renderProducts();
  renderProductSelector();
}

function renderProductSelector() {
  productSelector.innerHTML = '<option value="">Pilih produk...</option>';
  products.forEach((product) => {
    const option = document.createElement('option');
    option.value = product.id;
    option.textContent = `${product.nama_produk} - ${formatCurrency(product.harga)}`;
    productSelector.appendChild(option);
  });
}

function renderProducts() {
  productTableBody.innerHTML = '';
  if (!products.length) {
    productTableBody.innerHTML = '<tr><td colspan="6">Belum ada produk.</td></tr>';
    return;
  }

  const categoryMap = categories.reduce((acc, cur) => ({ ...acc, [cur.id]: cur.nama_kategori }), {});

  products.forEach((product) => {
    const categoryName = categoryMap[product.kategori_id] || categoryMap[product.category_id] || '—';
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${product.id}</td>
      <td>${product.nama_produk}</td>
      <td>${categoryName}</td>
      <td>${formatCurrency(product.harga)}</td>
      <td>${product.stok ?? '-'}</td>
      <td></td>
    `;

    const actionsCell = row.querySelector('td:last-child');
    const editButton = document.createElement('button');
    editButton.className = 'secondary';
    editButton.textContent = 'Edit';
    editButton.addEventListener('click', () => editProduct(product));

    const deleteButton = document.createElement('button');
    deleteButton.className = 'secondary';
    deleteButton.textContent = 'Hapus';
    deleteButton.addEventListener('click', () => deleteProduct(product.id));

    actionsCell.appendChild(editButton);
    actionsCell.appendChild(deleteButton);
    productTableBody.appendChild(row);
  });
}

async function loadTransactions() {
  const { data, error } = await supabaseClient.from('transaksi').select('*').order('id', { ascending: false });
  if (error) {
    setAppMessage(`Gagal memuat transaksi: ${error.message}`, true);
    transactions = [];
    renderTransactions();
    return;
  }
  transactions = data || [];
  renderTransactions();
}

function renderTransactions() {
  transactionTableBody.innerHTML = '';
  if (!transactions.length) {
    transactionTableBody.innerHTML = '<tr><td colspan="4">Belum ada transaksi.</td></tr>';
    return;
  }

  transactions.forEach((transaction) => {
    const dateLabel = transaction.tanggal ? new Date(transaction.tanggal).toLocaleString('id-ID') : '-';
    transactionTableBody.innerHTML += `
      <tr>
        <td>${transaction.id}</td>
        <td>${dateLabel}</td>
        <td>${formatCurrency(transaction.total_belanja)}</td>
        <td>${transaction.nama_pelanggan || '-'}</td>
      </tr>
    `;
  });
}

function editCategory(category) {
  categoryIdInput.value = category.id;
  categoryNameInput.value = category.nama_kategori;
  categoryCancelButton.classList.remove('hidden');
}

function resetCategoryForm() {
  categoryIdInput.value = '';
  categoryNameInput.value = '';
  categoryCancelButton.classList.add('hidden');
}

function editProduct(product) {
  productIdInput.value = product.id;
  productNameInput.value = product.nama_produk;
  productCategorySelect.value = product.kategori_id || product.category_id || '';
  productPriceInput.value = product.harga || 0;
  productStockInput.value = product.stok ?? '';
  productCancelButton.classList.remove('hidden');
}

function resetProductForm() {
  productIdInput.value = '';
  productNameInput.value = '';
  productCategorySelect.value = '';
  productPriceInput.value = '';
  productStockInput.value = '';
  productCancelButton.classList.add('hidden');
}

async function deleteCategory(id) {
  if (!confirm('Yakin ingin menghapus kategori ini?')) return;
  const { error } = await supabaseClient.from('kategori').delete().eq('id', id);
  if (error) {
    setAppMessage(`Gagal menghapus kategori: ${error.message}`, true);
    return;
  }
  setAppMessage('Kategori berhasil dihapus.');
  await loadCategories();
  await loadProducts();
}

async function deleteProduct(id) {
  if (!confirm('Yakin ingin menghapus produk ini?')) return;
  const { error } = await supabaseClient.from('produk').delete().eq('id', id);
  if (error) {
    setAppMessage(`Gagal menghapus produk: ${error.message}`, true);
    return;
  }
  setAppMessage('Produk berhasil dihapus.');
  await loadProducts();
}

function addCartItem(productId) {
  const product = products.find((item) => item.id === Number(productId));
  if (!product) {
    setAppMessage('Silakan pilih produk valid.', true);
    return;
  }

  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.nama_produk, price: product.harga, qty: 1 });
  }

  renderCart();
  setAppMessage('Produk ditambahkan ke cart.');
}

function renderCart() {
  cartBody.innerHTML = '';
  if (!cart.length) {
    cartBody.innerHTML = '<tr><td colspan="4">Cart kosong.</td></tr>';
    cartTotalElement.textContent = formatCurrency(0);
    return;
  }

  let total = 0;
  cart.forEach((item) => {
    const subtotal = item.price * item.qty;
    total += subtotal;

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${item.name}</td>
      <td><input type="number" min="1" value="${item.qty}" data-id="${item.id}" class="qty-input" /></td>
      <td>${formatCurrency(subtotal)}</td>
      <td></td>
    `;

    const actionCell = row.querySelector('td:last-child');
    const removeButton = document.createElement('button');
    removeButton.className = 'secondary';
    removeButton.textContent = 'Hapus';
    removeButton.addEventListener('click', () => removeCartItem(item.id));

    actionCell.appendChild(removeButton);
    cartBody.appendChild(row);
  });

  cartTotalElement.textContent = formatCurrency(total);
  cartBody.querySelectorAll('.qty-input').forEach((input) => {
    input.addEventListener('change', (event) => {
      const value = Number(event.target.value);
      const id = Number(event.target.dataset.id);
      updateCartQty(id, value);
    });
  });
}

function updateCartQty(id, qty) {
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;
  if (qty <= 0) {
    cart = cart.filter((entry) => entry.id !== id);
  } else {
    item.qty = qty;
  }
  renderCart();
}

function removeCartItem(id) {
  cart = cart.filter((item) => item.id !== id);
  renderCart();
}

async function checkout() {
  if (!cart.length) {
    setAppMessage('Cart kosong, tidak ada transaksi untuk diproses.', true);
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const { data: transaction, error: transactionError } = await supabaseClient
    .from('transaksi')
    .insert([{ total_belanja: total, tanggal: new Date().toISOString(), nama_pelanggan: 'Tamu', metode_pembayaran: 'Tunai' }])
    .select('id')
    .single();

  if (transactionError) {
    setAppMessage(`Gagal membuat transaksi: ${transactionError.message}`, true);
    return;
  }

  const details = cart.map((item) => ({
    transaksi_id: transaction.id,
    produk_id: item.id,
    jumlah: item.qty,
    harga_satuan: item.price,
    total_harga: item.price * item.qty,
  }));

  const { error: detailError } = await supabaseClient.from('detail_transaksi').insert(details);
  if (detailError) {
    setAppMessage(`Transaksi dibuat, tapi gagal simpan detail: ${detailError.message}`, true);
    return;
  }

  setAppMessage('Transaksi berhasil disimpan.');
  cart = [];
  renderCart();
  await loadTransactions();
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  setLoginMessage('Memproses login...');

  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    setLoginMessage(`Login gagal: ${error.message}`, true);
    return;
  }

  if (data?.session?.user) {
    setLoginMessage('Login berhasil. Memuat aplikasi...');
    showApp(data.session.user.email);
    await initializeApp();
  }
});

signupButton.addEventListener('click', async () => {
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  if (!email || !password) {
    setLoginMessage('Silakan isi email dan password untuk daftar.', true);
    return;
  }

  setLoginMessage('Membuat akun...');
  const { data, error } = await supabaseClient.auth.signUp({ email, password });
  if (error) {
    setLoginMessage(`Pendaftaran gagal: ${error.message}`, true);
    return;
  }

  setLoginMessage('Akun dibuat. Silakan cek email untuk verifikasi jika diperlukan.');
  if (data?.user) {
    showApp(data.user.email);
    await initializeApp();
  }
});

signoutButton.addEventListener('click', async () => {
  await supabaseClient.auth.signOut();
  showLogin('Anda telah logout.');
  resetCategoryForm();
  resetProductForm();
  cart = [];
  renderCart();
});

categoryForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = categoryNameInput.value.trim();
  const id = categoryIdInput.value;
  if (!name) {
    setAppMessage('Nama kategori tidak boleh kosong.', true);
    return;
  }

  if (id) {
    const { error } = await supabaseClient.from('kategori').update({ name }).eq('id', Number(id));
    if (error) {
      setAppMessage(`Gagal memperbarui kategori: ${error.message}`, true);
      return;
    }
    setAppMessage('Kategori berhasil diperbarui.');
  } else {
    const { error } = await supabaseClient.from('kategori').insert([{ name }]);
    if (error) {
      setAppMessage(`Gagal menambahkan kategori: ${error.message}`, true);
      return;
    }
    setAppMessage('Kategori berhasil ditambahkan.');
  }

  resetCategoryForm();
  await loadCategories();
});

categoryCancelButton.addEventListener('click', resetCategoryForm);

productForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const id = productIdInput.value;
  const name = productNameInput.value.trim();
  const categoryId = productCategorySelect.value;
  const price = Number(productPriceInput.value);
  const stock = productStockInput.value;

  if (!name || !categoryId || Number.isNaN(price)) {
    setAppMessage('Lengkapi semua data produk sebelum menyimpan.', true);
    return;
  }

  const payload = {
    nama_produk: name,
    kategori_id: Number(categoryId),
    harga: price,
  };

  if (stock !== '') {
    payload.stock = Number(stock);
  }

  if (id) {
    const { error } = await supabaseClient.from('produk').update(payload).eq('id', Number(id));
    if (error) {
      setAppMessage(`Gagal memperbarui produk: ${error.message}`, true);
      return;
    }
    setAppMessage('Produk berhasil diperbarui.');
  } else {
    const { error } = await supabaseClient.from('produk').insert([payload]);
    if (error) {
      setAppMessage(`Gagal menambahkan produk: ${error.message}`, true);
      return;
    }
    setAppMessage('Produk berhasil ditambahkan.');
  }

  resetProductForm();
  await loadProducts();
});

productCancelButton.addEventListener('click', resetProductForm);
addCartButton.addEventListener('click', () => addCartItem(productSelector.value));
checkoutButton.addEventListener('click', checkout);

menuButtons.forEach((button) => {
  button.addEventListener('click', () => switchPanel(button.dataset.panel));
});

async function initializeApp() {
  await Promise.all([loadCategories(), loadProducts(), loadTransactions()]);
  cart = [];
  renderCart();
  switchPanel('cashier-panel');
}

async function init() {
  const { data, error } = await supabaseClient.auth.getSession();
  if (error) {
    showLogin(`Tidak dapat memeriksa sesi: ${error.message}`);
    return;
  }

  if (data?.session?.user) {
    showApp(data.session.user.email);
    await initializeApp();
  } else {
    showLogin();
  }

  supabaseClient.auth.onAuthStateChange(async (event, session) => {
    if (session?.user) {
      showApp(session.user.email);
      await initializeApp();
    } else {
      showLogin('Silakan login untuk menggunakan aplikasi.');
    }
  });
}

init();
