let products = [];
let currentEditId = null;
let idCounter = 0;

const form = document.getElementById("productForm");
const productName = document.getElementById("productName");
const productCategory = document.getElementById("productCategory");
const productPrice = document.getElementById("productPrice");
const productQuantity = document.getElementById("productQuantity");
const productDescription = document.getElementById("productDescription");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const clearAllBtn = document.getElementById("clearAllBtn");

const tableBody = document.getElementById("productTableBody");
const totalProducts = document.getElementById("totalProducts");
const totalValue = document.getElementById("totalValue");
const totalQuantity = document.getElementById("totalQuantity");

const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");
const formTitle = document.getElementById("formTitle");
const emptyState = document.getElementById("emptyState");

form.addEventListener("submit", addOrUpdateProduct);
cancelBtn.addEventListener("click", resetForm);
clearAllBtn.addEventListener("click", clearAllProducts);
searchInput.addEventListener("input", renderProduct);
filterCategory.addEventListener("change", renderProduct);

loadData();

function loadData() {
    try {
        const savedProducts = JSON.parse(localStorage.getItem("product")) || [];
        const savedId = JSON.parse(localStorage.getItem("idCounter")) || 0;

        products = savedProducts;
        idCounter = savedId;

        renderProduct();
        statProduct();
    } catch {
        products = [];
        idCounter = 0;
    }
}

function saveData() {
    localStorage.setItem("product", JSON.stringify(products));
    localStorage.setItem("idCounter", JSON.stringify(idCounter));
}

function validateForm(name, category, price, quantity) {
    if (!name) {
        alert("Tên sản phẩm không được để trống");
        return false;
    }

    if (!category) {
        alert("Vui lòng chọn danh mục");
        return false;
    }

    if (price < 0 || isNaN(price)) {
        alert("Giá phải >= 0");
        return false;
    }

    if (quantity < 0 || isNaN(quantity)) {
        alert("Số lượng phải >= 0");
        return false;
    }

    return true;
}

function addOrUpdateProduct(e) {
    e.preventDefault();

    const name = productName.value.trim();
    const category = productCategory.value;
    const price = +productPrice.value;
    const quantity = +productQuantity.value;
    const description = productDescription.value.trim();

    if (!validateForm(name, category, price, quantity)) return;

    if (currentEditId === null) {
        const newProduct = {
            id: idCounter++,
            name,
            category,
            price,
            quantity,
            description
        };

        products.push(newProduct);
    } else {
        const index = products.findIndex(p => p.id === currentEditId);

        products[index] = {
            ...products[index],
            name,
            category,
            price,
            quantity,
            description
        };
    }

    saveData();
    resetForm();
    renderProduct();
    statProduct();
}

function renderProduct() {
    tableBody.innerHTML = "";

    const keyword = searchInput.value.toLowerCase();
    const categoryFilter = filterCategory.value;

    let filteredProducts = products.filter(product => {
        const matchKeyword =
            product.name.toLowerCase().includes(keyword) ||
            product.description.toLowerCase().includes(keyword);

        const matchCategory =
            categoryFilter === "" || product.category === categoryFilter;

        return matchKeyword && matchCategory;
    });

    if (filteredProducts.length === 0) {
        emptyState.classList.add("show");
    } else {
        emptyState.classList.remove("show");
    }

    filteredProducts.forEach(product => {
        let createTr = document.createElement("tr");

        createTr.innerHTML = `
        <td>${product.id}</td>
        <td><strong>${product.name}</strong></td>
        <td>${product.category}</td>
        <td class="price">${product.price.toLocaleString("vi-VN")} ₫</td>
        <td class="quantity ${product.quantity < 10 ? "low-stock" : ""}">
            ${product.quantity}
        </td>
        <td class="description" title="${product.description}">
            ${product.description}
        </td>
        <td>
            <div class="action-buttons">
                <button class="btn-edit" onclick="editProduct(${product.id})">✏️ Sửa</button>
                <button class="btn-delete" onclick="deleteProduct(${product.id})">🗑️ Xóa</button>
            </div>
        </td>
        `;

        tableBody.appendChild(createTr);
    });
}

function editProduct(id) {
    const product = products.find(p => p.id === id);

    productName.value = product.name;
    productCategory.value = product.category;
    productPrice.value = product.price;
    productQuantity.value = product.quantity;
    productDescription.value = product.description;

    currentEditId = id;

    formTitle.textContent = "Chỉnh Sửa Sản Phẩm";
    submitBtn.textContent = "Cập Nhật";
    cancelBtn.style.display = "inline-block";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function deleteProduct(id) {
    const product = products.find(p => p.id === id);

    const confirmDelete = confirm(`Bạn có chắc muốn xóa "${product.name}" ?`);

    if (!confirmDelete) return;

    products = products.filter(p => p.id !== id);

    if (currentEditId === id) {
        resetForm();
    }

    saveData();
    renderProduct();
    statProduct();
}

function clearAllProducts() {
    const confirmClear = confirm("⚠️ Bạn có chắc muốn xóa toàn bộ sản phẩm?");

    if (!confirmClear) return;

    products = [];
    idCounter = 0;

    localStorage.removeItem("product");
    localStorage.removeItem("idCounter");

    resetForm();
    renderProduct();
    statProduct();
}

function resetForm() {
    form.reset();
    currentEditId = null;

    formTitle.textContent = "Thêm Sản Phẩm Mới";
    submitBtn.textContent = "➕ Thêm Sản Phẩm";
    cancelBtn.style.display = "none";
}

function statProduct() {
    totalProducts.textContent = products.length;

    const totalPrice = products.reduce((sum, p) => sum + p.price * p.quantity, 0);
    totalValue.textContent = totalPrice.toLocaleString("vi-VN") + " ₫";

    const totalQ = products.reduce((sum, p) => sum + p.quantity, 0);
    totalQuantity.textContent = totalQ;
}