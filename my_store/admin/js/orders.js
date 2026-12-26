
import { supabase } from "./supabase.js";

// Containers
const pendingContainer =
    document.getElementById("pendingOrdersContainer");

const processingContainer =
    document.getElementById("processingOrdersContainer");

const completedContainer =
    document.getElementById("completedOrdersContainer");

// Counters
const pendingCount =
    document.getElementById("pendingCount");

const processingCount =
    document.getElementById("processingCount");

const completedCount =
    document.getElementById("completedCount");

const refreshOrdersBtn =
    document.getElementById("refreshOrdersBtn");


// Status options
const statusOptions = [
    { value: "pending", label: "في انتظار التأكيد" },
    { value: "processing", label: "تم التأكيد - قيد المعالجة" },
    { value: "completed", label: "مكتمل وتم التسليم" }
];


// Empty list message
function emptyMessage(container, message) {

    const text = document.createElement("p");

    text.className = "text-gray-400 bg-white p-5 border";

    text.textContent = message;

    container.appendChild(text);
}


// Add order detail
function addDetail(container, label, value) {

    const p = document.createElement("p");

    p.className = "text-sm text-gray-600";

    const strong = document.createElement("strong");

    strong.textContent = label + ": ";

    p.append(strong, document.createTextNode(
        value === null || value === undefined || value === ""
            ? "-"
            : String(value)
    ));

    container.appendChild(p);
}


// Create status selector
function createStatusSelector(order) {

    const wrapper = document.createElement("div");

    wrapper.className = "mt-5 border-t pt-4";

    const label = document.createElement("label");

    label.className = "block font-semibold mb-2";

    label.textContent = "تغيير حالة الطلب";

    const select = document.createElement("select");

    select.className =
        "w-full sm:w-72 border border-gray-300 bg-white px-4 py-3 outline-none focus:border-amber-500";

    statusOptions.forEach(option => {

        const item = document.createElement("option");

        item.value = option.value;

        item.textContent = option.label;

        select.appendChild(item);

    });

    select.value = order.status || "pending";

    const feedback = document.createElement("p");

    feedback.className = "text-sm mt-2";


    select.addEventListener("change", async function() {

        const oldStatus = order.status;

        const newStatus = select.value;

        select.disabled = true;

        feedback.textContent = "جاري تحديث الحالة...";

        try {

            const { error } = await supabase
                .from("orders")
                .update({
                    status: newStatus
                })
                .eq("id", order.id);

            if (error) {
                throw error;
            }

            // Reload and move order to its new list
            await loadOrders();

        } catch (error) {

            console.error("Status update error:", error);

            select.value = oldStatus;

            feedback.textContent =
                "تعذر تحديث الحالة. تحققي من صلاحيات الإدارة.";

            feedback.className = "text-sm mt-2 text-red-600";

            select.disabled = false;

        }

    });


    wrapper.append(label, select, feedback);

    return wrapper;
}


// Create order card
function createOrderCard(order) {

    const card = document.createElement("div");

    card.className =
        "bg-white border border-gray-200 shadow-md p-6";


    // Product name
    const title = document.createElement("h3");

    title.className =
        "text-xl font-semibold text-[#243047] mb-5";

    title.textContent = order.product_name;


    // Details
    const details = document.createElement("div");

    details.className =
        "grid sm:grid-cols-2 gap-4";

    addDetail(details, "Customer", order.customer_name);

    addDetail(details, "Phone", order.customer_phone);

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


    // Contact
    const phoneButton = document.createElement("a");

    phoneButton.href =
        "tel:" + order.customer_phone;

    phoneButton.className =
        "inline-block mt-4 bg-[#243047] hover:bg-[#354563] text-white px-4 py-2 text-sm";

    phoneButton.innerHTML =
        '<i class="fa-solid fa-phone mr-2"></i> Contact Customer';


    // Status
    const statusControl = createStatusSelector(order);


    card.append(
        title,
        details,
        date,
        phoneButton,
        statusControl
    );

    return card;
}


// Load orders
async function loadOrders() {

    refreshOrdersBtn.disabled = true;

    pendingContainer.textContent = "Loading...";
    processingContainer.innerHTML = "";
    completedContainer.innerHTML = "";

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


        // Separate orders by status
        const pending = orders.filter(order =>
            !order.status || order.status === "pending" || order.status === "new"
        );

        const processing = orders.filter(order =>
            order.status === "processing"
        );

        const completed = orders.filter(order =>
            order.status === "completed"
        );


        // Update counters
        pendingCount.textContent = pending.length;

        processingCount.textContent = processing.length;

        completedCount.textContent = completed.length;


        // Display pending orders
        pendingContainer.innerHTML = "";

        if (pending.length === 0) {
            emptyMessage(
                pendingContainer,
                "لا توجد طلبات في انتظار التأكيد."
            );
        }

        pending.forEach(order => {

            pendingContainer.appendChild(
                createOrderCard(order)
            );

        });


        // Display processing orders
        if (processing.length === 0) {
            emptyMessage(
                processingContainer,
                "لا توجد طلبات قيد المعالجة."
            );
        }

        processing.forEach(order => {

            processingContainer.appendChild(
                createOrderCard(order)
            );

        });


        // Display completed orders
        if (completed.length === 0) {
            emptyMessage(
                completedContainer,
                "لا توجد طلبات مكتملة حالياً."
            );
        }

        completed.forEach(order => {

            completedContainer.appendChild(
                createOrderCard(order)
            );

        });


    } catch (error) {

        console.error("Orders loading error:", error);

        pendingContainer.textContent =
            "Could not load orders: " + error.message;

    } finally {

        refreshOrdersBtn.disabled = false;

    }

}


// Refresh button
refreshOrdersBtn.addEventListener("click", loadOrders);


// Start
loadOrders();
