
import { supabase } from "../admin/js/supabase.js";

// Elements
const trackingForm = document.getElementById("trackingForm");

const orderNumberInput = document.getElementById("orderNumber");

const trackBtn = document.getElementById("trackBtn");

const trackingMessage = document.getElementById("trackingMessage");

const trackingResult = document.getElementById("trackingResult");

const resultOrderNumber = document.getElementById("resultOrderNumber");

const resultStatus = document.getElementById("resultStatus");

const resultDate = document.getElementById("resultDate");


// Status information
const statuses = {

    pending: {
        label: "في انتظار التأكيد",
        description: "تم استلام طلبك ونحن بصدد مراجعته.",
        color: "bg-amber-100 text-amber-700",
        step: 1
    },

    new: {
        label: "في انتظار التأكيد",
        description: "تم استلام طلبك ونحن بصدد مراجعته.",
        color: "bg-amber-100 text-amber-700",
        step: 1
    },

    processing: {
        label: "قيد المعالجة",
        description: "تم تأكيد طلبك ويجري تحضيره.",
        color: "bg-blue-100 text-blue-700",
        step: 2
    },

    completed: {
        label: "مكتمل وتم التسليم",
        description: "تم إكمال طلبك وتسليمه بنجاح.",
        color: "bg-green-100 text-green-700",
        step: 3
    }

};


// Reset progress
function resetProgress() {

    document.querySelectorAll(".status-step").forEach(step => {
        step.classList.remove("active");
    });

}


// Display order status
function displayOrder(order) {

    const status = statuses[order.status];

    if (!status) {
        trackingMessage.textContent =
            "حالة الطلب غير معروفة. يرجى التواصل معنا.";
        return;
    }

    trackingResult.classList.remove("hidden");

    resultOrderNumber.textContent = order.order_number;

    resultStatus.textContent = status.label;

    resultStatus.className =
        `inline-block mt-4 px-5 py-2 text-sm ${status.color}`;

    resultDate.textContent =
        new Date(order.created_at).toLocaleString("ar-DZ");

    resetProgress();

    document.getElementById("stepPending")
        .classList.add("active");

    if (status.step >= 2) {

        document.getElementById("stepProcessing")
            .classList.add("active");

    }

    if (status.step >= 3) {

        document.getElementById("stepCompleted")
            .classList.add("active");

    }

    trackingMessage.textContent = status.description;

    trackingMessage.className =
        "text-sm text-center mt-5 text-green-600";

}


// Search order
trackingForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const orderNumber =
        orderNumberInput.value.trim().toUpperCase();

    if (!orderNumber) {
        return;
    }

    trackBtn.disabled = true;

    trackingResult.classList.add("hidden");

    trackingMessage.textContent = "جاري البحث عن طلبك...";

    trackingMessage.className =
        "text-sm text-center mt-5 text-gray-500";

    try {

        const { data, error } = await supabase.rpc(
            "track_order",
            {
                p_order_number: orderNumber
            }
        );

        if (error) {
            throw error;
        }

        const order = Array.isArray(data) ? data[0] : data;

        if (!order) {

            trackingMessage.textContent =
                "رقم الطلب غير صحيح أو غير موجود.";

            trackingMessage.className =
                "text-sm text-center mt-5 text-red-600";

            return;
        }

        displayOrder(order);

    } catch (error) {

        console.error("Tracking error:", error);

        trackingMessage.textContent =
            "تعذر البحث حالياً. حاولي مرة أخرى.";

        trackingMessage.className =
            "text-sm text-center mt-5 text-red-600";

    } finally {

        trackBtn.disabled = false;

    }

});
