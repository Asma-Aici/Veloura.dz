
import { supabase } from "./supabase.js";

const ordersContainer = document.getElementById("ordersContainer");
const refreshOrdersBtn = document.getElementById("refreshOrdersBtn");
const ordersCount = document.getElementById("ordersCount");


// Create order details
function addDetail(container, label, value) {

    const paragraph = document.createElement("p");

    paragraph.className = "text-sm text-gray-600";

    const strong = document.createElement("strong");

    strong.className = "text-[#243047]";
    strong.textContent = label + ": ";

    paragraph.append(
        strong,
        document.createTextNode(
            value === null || value === undefined || value === ""
                ? "-"
                : String(value)
        )
    );

    container.appendChild(paragraph);
}


// Create order card
function createOrderCard(order) {

    const card = document.createElement("div");

    card.className =
        "bg-white border border-gray-200 shadow-md p-6";

    // Header
    const header = document.createElement("div");

    header.className =
        "flex flex-wrap justify-between items-center gap-3 mb-5";

    const productTitle = document.createElement("h2");

    productTitle.className =
        "text-xl font-semibold text-[#243047]";

    productTitle.textContent = order.product_name;

    const status = document.createElement("span");

    status.className =
        "bg-amber-100 text-amber-700 px-3 py-1 text-sm";

    status.textContent = order.status || "new";

    header.append(productTitle, status);


    // Details
    const details = document.createElement("div");

    details.className =
        "grid sm:grid-cols-2 gap-4";

    addDetail(details, "Customer Name", order.customer_name);

    addDetail(details, "Phone Number", order.customer_phone);

    addDetail(details, "Category", order.category);

    addDetail(
        details,
        "Unit Price",
        order.unit_price
            ? order.unit_price + " DA"
            : "Not specified"
    );

    addDetail(details, "Quantity", order.quantity);

    addDetail(details, "Description", order.description);


    // Date
    const date = document.createElement("p");

    date.className =
        "text-gray-400 text-xs mt-5 pt-4 border-t";

    date.textContent =
        "Order Date: " +
        new Date(order.created_at).toLocaleString();


    // Phone link
    const phoneButton = document.createElement("a");

    phoneButton.href =
        "tel:" + encodeURIComponent(order.customer_phone);

    phoneButton.className =
        "inline-block mt-4 bg-[#243047] hover:bg-[#354563] text-white px-4 py-2 text-sm";

    const phoneIcon = document.createElement("i");

    phoneIcon.className = "fa-solid fa-phone mr-2";

    phoneButton.append(
        phoneIcon,
        document.createTextNode("Contact Customer")
    );


    card.append(header, details, date, phoneButton);

    return card;

}


// Load orders
async function loadOrders() {

    ordersContainer.textContent = "Loading orders...";

    refreshOrdersBtn.disabled = true;

    try {

        // Check admin session
        const {
            data: { session },
            error: sessionError
        } = await supabase.auth.getSession();

        if (sessionError) {
            throw sessionError;
        }

        if (!session) {

            window.location.href = "index.html";

            return;
        }


        // Fetch orders
        const { data: orders, error } = await supabase
            .from("orders")
            .select("*")
            .order("created_at", { ascending: false });


        if (error) {
            throw error;
        }


        // Clear old content
        ordersContainer.innerHTML = "";

        ordersCount.textContent = orders.length;


        // Empty state
        if (orders.length === 0) {

            ordersContainer.textContent =
                "No customer orders yet.";

            return;
        }


        // Display all orders
        orders.forEach(order => {

            const card = createOrderCard(order);

            ordersContainer.appendChild(card);

        });


    } catch (error) {

        console.error("Loading orders error:", error);

        ordersContainer.textContent =
            "Could not load orders: " + error.message;

    } finally {

        refreshOrdersBtn.disabled = false;

    }

}


// Refresh
refreshOrdersBtn.addEventListener("click", loadOrders);


// Start
loadOrders();
