
import { supabase } from "../admin/js/supabase.js";

const productsContainer = document.getElementById("productsContainer");

async function loadProducts() {

    if (!productsContainer) {
        console.error("Products container not found!");
        return;
    }

    const { data: products, error } = await supabase
        .from("products")
        .select("*")
        .eq("category", productsContainer.dataset.category)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error loading products:", error);
        productsContainer.textContent = "Could not load products.";
        return;
    }

    productsContainer.innerHTML = "";

    if (products.length === 0) {
        productsContainer.textContent = "No products available yet.";
        return;
    }

    products.forEach(product => {

        const card = document.createElement("div");

        card.className = "flex flex-col gap-3 bg-white shadow-lg rounded-xl overflow-hidden";

        const image = document.createElement("img");
        image.src = product.image_url;
        image.alt = product.name;
        image.className = "h-80 w-full object-cover rounded-t-xl";

        const content = document.createElement("div");
        content.className = "p-4 flex flex-col gap-3";

        const info = document.createElement("div");

        const title = document.createElement("h2");
        title.className = "text-lg font-semibold text-[#243047]";
        title.textContent = product.name;

       const description = document.createElement("p");
description.className = "text-gray-600 text-sm";
description.textContent = product.description || "";

// Product Price
const price = document.createElement("p");

price.className = "text-amber-600 font-semibold text-base";

price.textContent =
    product.price !== null &&
    product.price !== undefined &&
    product.price !== ""
        ? `${product.price} DA`
        : "Price on request";

info.append(title, description, price);

        const footer = document.createElement("div");
        footer.className = "flex justify-between items-center";

        const arrow = document.createElement("i");
        arrow.className = "fa-solid fa-arrow-right-long text-amber-500";

        const button = document.createElement("button");
        button.className = "bg-amber-500 hover:bg-amber-600 transition py-2 px-4 text-white rounded-full cursor-pointer text-sm";
        button.textContent = "View Details";

        // Open product details
        button.addEventListener("click", () => {
            window.location.href = `product.html?id=${encodeURIComponent(product.id)}`;
        });

        footer.append(arrow, button);

        content.append(info, footer);
        card.append(image, content);

        productsContainer.appendChild(card);

    });
}

loadProducts();

console.log("Products JS is working!");
