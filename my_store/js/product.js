
import { supabase } from "../admin/js/supabase.js";

// Get product ID from URL
const params = new URLSearchParams(window.location.search);
const productId = params.get("id");
const websiteOrderBtn = document.getElementById("websiteOrderBtn");
// Product elements
const productImage = document.getElementById("productImage");
const productName = document.getElementById("productName");
const productCategory = document.getElementById("productCategory");
const productPrice = document.getElementById("productPrice");
const productDescription = document.getElementById("productDescription");
const orderForm = document.getElementById("orderForm");
// Customer form elements
const customerNameInput = document.getElementById("customerName");
const customerPhoneInput = document.getElementById("customerPhone");
const productQuantityInput = document.getElementById("productQuantity");
const copyOrderBtn = document.getElementById("copyOrderBtn");
// Contact buttons
const instagramBtn = document.getElementById("instagramBtn");
const facebookBtn = document.getElementById("facebookBtn");

// Feedback
const orderFeedback = document.getElementById("orderFeedback");

// Contact links
const instagramURL = "https://ig.me/m/veloura.dz10";
const facebookURL = "https://m.me/amla.aml.716";

// Current product
let currentProduct = null;


// Display feedback
function showFeedback(message, color = "green") {

    orderFeedback.textContent = message;

    orderFeedback.className = `text-sm mt-4 text-${color}-600`;

}

copyOrderBtn.addEventListener("click", async function () {

    if (!currentProduct) {
        showFeedback("Product is not loaded yet.", "red");
        return;
    }

    if (!customerNameInput.value.trim()) {
        showFeedback("Please enter your name.", "red");
        customerNameInput.focus();
        return;
    }

    if (!customerPhoneInput.value.trim()) {
        showFeedback("Please enter your phone number.", "red");
        customerPhoneInput.focus();
        return;
    }

    const quantity = Number(productQuantityInput.value);

    if (!Number.isInteger(quantity) || quantity < 1) {
        showFeedback("Please enter a valid quantity.", "red");
        productQuantityInput.focus();
        return;
    }

    try {
        await copyOrderMessage(createOrderMessage());
        showFeedback("Order details copied successfully! Paste it in Instagram.");
    } catch (error) {
        console.error(error);
        showFeedback("Copy failed. Please try again.", "red");
    }
});
// Load product information
async function loadProduct() {

    if (!productId) {
        productName.textContent = "Product not found";
        return;
    }

    const { data: product, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", productId)
        .single();
        console.log("Product ID:", productId);
console.log("Product Data:", product);
console.log("Product Error:", error);

    if (error || !product) {

        console.error("Product error:", error);

        productName.textContent = "Product not found";

        return;
    }

    currentProduct = product;

    // Display image
    productImage.src = product.image_url;
    productImage.alt = product.name;

    // Display product details
    productName.textContent = product.name;

    productCategory.textContent = product.category;

    productPrice.textContent =
        product.price !== null &&
        product.price !== undefined &&
        product.price !== ""
            ? `${product.price} DA`
            : "Price on request";

    productDescription.textContent =
        product.description || "";

}


// Create order message
function createOrderMessage() {

    const customerName = customerNameInput.value.trim();

    const customerPhone = customerPhoneInput.value.trim();

    const quantity = Number(productQuantityInput.value);

    const price =
        currentProduct.price !== null &&
        currentProduct.price !== undefined &&
        currentProduct.price !== ""
            ? `${currentProduct.price} DA`
            : "Price on request";

    return (
        `Hello Velouria DZ! 🌸\n\n` +

        `I would like to order this product:\n\n` +

        `Product: ${currentProduct.name}\n` +

        `Category: ${currentProduct.category}\n` +

        `Price: ${price}\n` +

        `Quantity: ${quantity}\n\n` +

        `Customer Name: ${customerName}\n` +

        `Phone Number: ${customerPhone}\n\n` +

        `Description: ${currentProduct.description || "No description"}\n\n` +

        `Thank you!`
    );

}


// Copy message to clipboard
async function copyOrderMessage(message) {

    if (!navigator.clipboard) {
        throw new Error("Clipboard is not available.");
    }

    await navigator.clipboard.writeText(message);

}

// Handle order
async function handleOrder(event, contactURL) {

    event.preventDefault();

    if (!currentProduct) {

        showFeedback("Product is not loaded yet.", "red");

        return;
    }

    const customerName = customerNameInput.value.trim();

    const customerPhone = customerPhoneInput.value.trim();

    const quantity = Number(productQuantityInput.value);


    // Validate customer name
    if (!customerName) {

        showFeedback("Please enter your name.", "red");

        customerNameInput.focus();

        return;
    }


    // Validate phone
    if (!customerPhone) {

        showFeedback("Please enter your phone number.", "red");

        customerPhoneInput.focus();

        return;
    }


    // Validate quantity
    if (!Number.isInteger(quantity) || quantity < 1) {

        showFeedback("Please enter a valid quantity.", "red");

        productQuantityInput.focus();

        return;
    }


    // Prepare message
    const message = createOrderMessage();


    // Open conversation
    window.open(contactURL, "_blank", "noopener,noreferrer");


    // Copy order details
    try {

        await copyOrderMessage(message);

        showFeedback(
            "Order details copied! Paste the message in the conversation and press Send."
        );

    } catch (error) {

        console.error("Copy error:", error);

        showFeedback(
            "Could not copy automatically. Please check your browser permissions.",
            "red"
        );

    }

}


// Instagram button
instagramBtn.addEventListener("click", function(event) {

    handleOrder(event, instagramURL);

});


// Messenger button
facebookBtn.addEventListener("click", function(event) {

    handleOrder(event, facebookURL);

});
// Receive order directly on the website
websiteOrderBtn.addEventListener("click", async function () {

    if (!currentProduct) {
        showFeedback("Product is not loaded yet.", "red");
        return;
    }

    const customerName = customerNameInput.value.trim();
    const customerPhone = customerPhoneInput.value.trim();
    const quantity = Number(productQuantityInput.value);

    if (!customerName) {
        showFeedback("Please enter your name.", "red");
        customerNameInput.focus();
        return;
    }

    if (!customerPhone) {
        showFeedback("Please enter your phone number.", "red");
        customerPhoneInput.focus();
        return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
        showFeedback("Please enter a valid quantity.", "red");
        productQuantityInput.focus();
        return;
    }

    websiteOrderBtn.disabled = true;
    websiteOrderBtn.textContent = "Sending Order...";

    try {

        const { error } = await supabase
            .from("orders")
            .insert({
                product_id: String(currentProduct.id),
                product_name: currentProduct.name,
                category: currentProduct.category,
                unit_price: currentProduct.price != null
                    ? String(currentProduct.price)
                    : null,
                description: currentProduct.description || "",
                quantity: quantity,
                customer_name: customerName,
                customer_phone: customerPhone,
                contact_method: "website"
            });

        if (error) throw error;

        showFeedback(
            "Your order has been received successfully!"
        );

        orderForm.reset();
        productQuantityInput.value = "1";

    } catch (error) {

        console.error("Order error:", error);

        showFeedback(
            "Could not receive your order. Please try again.",
            "red"
        );

    } finally {

        websiteOrderBtn.disabled = false;

        websiteOrderBtn.innerHTML =
            '<i class="fa-solid fa-clipboard-list mr-2"></i> Send Order to Website';

    }

});

// Start loading product
loadProduct();
