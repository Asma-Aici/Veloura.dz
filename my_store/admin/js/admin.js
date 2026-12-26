
import { supabase } from "./supabase.js";

const adminProductsContainer = document.getElementById("adminProductsContainer");
const loginBtn = document.getElementById("loginBtn");
// Logout
const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", async function () {

    const confirmLogout = confirm("Are you sure you want to logout?");

    if (!confirmLogout) return;

    logoutBtn.disabled = true;

    const { error } = await supabase.auth.signOut();

    if (error) {
        alert(error.message);
        logoutBtn.disabled = false;
        return;
    }

    document.getElementById("dashboardSection").classList.add("hidden");
    document.getElementById("loginSection").classList.remove("hidden");

    document.getElementById("adminEmail").value = "";
    document.getElementById("adminPassword").value = "";

    adminProductsContainer.innerHTML = "";

    logoutBtn.disabled = false;

});
// Check saved login session
async function checkSession() {

    const { data, error } = await supabase.auth.getSession();

    if (error) {
        console.error(error.message);
        return;
    }

    if (data.session) {

        document.getElementById("loginSection").classList.add("hidden");

        document.getElementById("dashboardSection").classList.remove("hidden");

        await loadAdminProducts();
    }
}

checkSession();
// Login
loginBtn.addEventListener("click", async function () {

    const email = document.getElementById("adminEmail").value;
    const password = document.getElementById("adminPassword").value;

    const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        document.getElementById("loginMessage").textContent = error.message;
        return;
    }

    document.getElementById("loginMessage").textContent = "Login successful!";
    document.getElementById("loginSection").classList.add("hidden");
    document.getElementById("dashboardSection").classList.remove("hidden");

    console.log("Admin logged in:", data.user);

    loadAdminProducts();
});

// Check Supabase connection
const { data, error } = await supabase
    .from("products")
    .select("*");

if (error) {
    console.error("Supabase error:", error.message);
} else {
    console.log("Supabase connected!", data);
}

// Get add form elements
const productName = document.getElementById("productName");
const productCategory = document.getElementById("productCategory");
const productPrice = document.getElementById("productPrice");
const productDescription = document.getElementById("productDescription");
const productImage = document.getElementById("productImage");
const addProductBtn = document.getElementById("addProductBtn");

// Add Product
addProductBtn.addEventListener("click", async function () {

    const name = productName.value.trim();
    const category = productCategory.value;
    const price = productPrice.value;
    const description = productDescription.value;
    const imageFile = productImage.files[0];

    if (!name || !category || !imageFile) {
        alert("Please enter the product name, category and image.");
        return;
    }

    addProductBtn.disabled = true;
    addProductBtn.textContent = "Adding...";

    try {

        const fileExtension = imageFile.name.split(".").pop().toLowerCase();
        const filePath = `${Date.now()}-${crypto.randomUUID()}.${fileExtension}`;

        const { data: imageData, error: uploadError } =
            await supabase.storage
                .from("product-images")
                .upload(filePath, imageFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
            .from("product-images")
            .getPublicUrl(imageData.path);

        const { error: insertError } = await supabase
            .from("products")
            .insert({
                name: name,
                category: category,
                price: price ? Number(price) : null,
                description: description,
                image_url: urlData.publicUrl
            });

        if (insertError) throw insertError;

        alert("Product added successfully!");

        productName.value = "";
        productPrice.value = "";
        productDescription.value = "";
        productImage.value = "";

        await loadAdminProducts();

    } catch (error) {

        console.error("Add product error:", error);
        alert(error.message);

    } finally {

        addProductBtn.disabled = false;
        addProductBtn.textContent = "Add Product";

    }
});

// Load Admin Products
async function loadAdminProducts() {

    const { data: products, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error loading admin products:", error);
        return;
    }

    adminProductsContainer.innerHTML = "";

    products.forEach(product => {

        const card = document.createElement("div");

        card.className = "bg-white shadow-lg rounded-xl overflow-hidden";

        card.innerHTML = `
            <img src="${product.image_url}"
                 class="h-60 w-full object-cover">

            <div class="p-4">
                <h3 class="font-semibold text-[#243047]">
                    ${product.name}
                </h3>

                <p class="text-sm text-gray-500">
                    ${product.category}
                </p>

                <p class="text-amber-600 font-semibold">
                    ${product.price ?? ""} DA
                </p>

                <div class="flex gap-2 mt-4">

                    <button
                        class="edit-btn bg-amber-500 text-white px-4 py-2 rounded-lg">
                        Edit
                    </button>

                    <button
                        class="delete-btn bg-red-600 text-white px-4 py-2 rounded-lg">
                        Delete
                    </button>

                </div>
            </div>
        `;

        const editBtn = card.querySelector(".edit-btn");
        const deleteBtn = card.querySelector(".delete-btn");

        editBtn.addEventListener("click", () => {
            editProduct(product);
        });

        deleteBtn.addEventListener("click", () => {
            deleteProduct(product.id);
        });

        adminProductsContainer.appendChild(card);
    });
}

// Show Edit Form
function editProduct(product) {

    document.getElementById("editProductForm").classList.remove("hidden");

    document.getElementById("editProductId").value = product.id;
    document.getElementById("editName").value = product.name;
    document.getElementById("editCategory").value = product.category;
    document.getElementById("editPrice").value = product.price ?? "";
    document.getElementById("editDescription").value =
        product.description || "";

    document.getElementById("editProductForm").scrollIntoView({
        behavior: "smooth"
    });
}

// Save Edited Product
const updateProductForm = document.getElementById("updateProductForm");

updateProductForm.addEventListener("submit", async function(e) {

    e.preventDefault();

    const id = document.getElementById("editProductId").value;
    const name = document.getElementById("editName").value.trim();
    const category = document.getElementById("editCategory").value;
    const price = document.getElementById("editPrice").value;
    const description = document.getElementById("editDescription").value.trim();

    if (!name) {
        alert("Please enter the product name.");
        return;
    }

    if (price !== "" && (!Number.isFinite(Number(price)) || Number(price) < 0)) {
        alert("Please enter a valid price.");
        return;
    }

    const saveBtn = updateProductForm.querySelector('button[type="submit"]');
    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";

    try {

        const { error } = await supabase
            .from("products")
            .update({
                name: name,
                category: category,
                price: price === "" ? null : Number(price),
                description: description
            })
            .eq("id", id);

        if (error) throw error;

        alert("Product updated successfully!");

        updateProductForm.reset();
        document.getElementById("editProductForm").classList.add("hidden");

        await loadAdminProducts();

    } catch (error) {

        alert(error.message);

    } finally {

        saveBtn.disabled = false;
        saveBtn.textContent = "Save Changes";

    }
});

// Cancel Edit
document.getElementById("cancelEdit").addEventListener("click", function() {

    updateProductForm.reset();

    document.getElementById("editProductForm").classList.add("hidden");

});

// Delete Product
async function deleteProduct(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", id);

    if (error) {
        alert(error.message);
        return;
    }

    alert("Product deleted successfully!");

    await loadAdminProducts();
}
