// EmailJS Helper Functions

// Create notification popup element if it doesn't exist
function createNotificationPopup() {
    if (!document.getElementById("notification-popup")) {
        // First load the CSS if not already loaded
        if (!document.getElementById("notification-css")) {
            const link = document.createElement("link");
            link.id = "notification-css";
            link.rel = "stylesheet";
            link.href = "assets/css/notification.css";
            document.head.appendChild(link);
        }

        const popup = document.createElement("div");
        popup.id = "notification-popup";
        popup.className = "notification-popup";

        const popupContent = document.createElement("div");
        popupContent.className = "notification-content";

        const popupIcon = document.createElement("div");
        popupIcon.className = "notification-icon";
        popupContent.appendChild(popupIcon);

        const popupMessage = document.createElement("div");
        popupMessage.className = "notification-message";
        popupContent.appendChild(popupMessage);

        const closeBtn = document.createElement("button");
        closeBtn.className = "notification-close";
        closeBtn.innerHTML = "×";
        closeBtn.onclick = function () {
            hideNotification();
        };
        popupContent.appendChild(closeBtn);

        // Add OK button for interaction
        const okBtn = document.createElement("button");
        okBtn.className = "notification-btn";
        okBtn.innerHTML = "אישור";
        okBtn.onclick = function () {
            hideNotification();
        };
        popupContent.appendChild(okBtn);

        popup.appendChild(popupContent);
        document.body.appendChild(popup);
    }
}

// Show notification with message
function showNotification(message, type) {
    createNotificationPopup();
    const popup = document.getElementById("notification-popup");
    const icon = popup.querySelector(".notification-icon");
    const msgElement = popup.querySelector(".notification-message");

    // Set message and type
    msgElement.textContent = message;
    icon.className = "notification-icon " + type;

    // Show popup
    popup.classList.add("show");


    // Hide popup after a delay if it's a success message
    if (type === "success") {
        setTimeout(() => {
            hideNotification();
        }, 4000);
    }
}

// Hide notification
function hideNotification() {
    const popup = document.getElementById("notification-popup");
    if (popup) {
        popup.classList.remove("show");
    }
}

// Toggle Submit Button based on checkbox
function toggleSubmitButton() {
    const checkbox = document.getElementById('terms-checkbox');
    const submitBtn = document.getElementById('submit-btn');

    if (checkbox && submitBtn) {
        submitBtn.disabled = !checkbox.checked;
    }
}

function sendEmailWithTemplateParams(e) {
    e.preventDefault();
    e.stopPropagation();

    // Check if terms are accepted
    const termsCheckbox = document.getElementById('terms-checkbox');
    if (!termsCheckbox || !termsCheckbox.checked) {
        alert('נא לאשר את תנאי השימוש ומדיניות הפרטיות');
        return false;
    }

    // Store form data with correct EmailJS template field names
    const formData = {
        from_name: document.getElementById('from_name').value,
        user_email: document.getElementById('user_email').value,
        subject: document.getElementById('subject').value,
        phone: document.getElementById('phone').value,
        message: document.getElementById('message').value
    };

    console.log('Form data stored:', formData);

    // Verify data is not empty
    if (!formData.from_name || !formData.user_email || !formData.message) {
        alert('נא למלא את כל השדות הנדרשים');
        return false;
    }

    // Validate email format
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(formData.user_email)) {
        showNotification('נא להזין כתובת אימייל תקינה (לדוגמה: example@domain.com)', 'error');
        document.getElementById('user_email').focus();
        return false;
    }

    // Send email directly (no modal)
    sendEmailNow(formData);

    return false;
}

function sendEmailNow(templateParams) {
    console.log('sendEmailNow called with params:', templateParams);

    // Get the submit button
    const submitBtn = document.getElementById("submit-btn");

    // Show loading indicator
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "שולח...";
    }

    // Send email using EmailJS send method with parameters object from config
    const { serviceID, templateID } = window.EMAILJS_CONFIG || {
        serviceID: "service_vdngt8n",
        templateID: "template_0dyulej"
    };

    console.log('Sending to EmailJS - Service:', serviceID, 'Template:', templateID);

    emailjs.send(serviceID, templateID, templateParams)
        .then(function () {
            // Success message
            console.log("Email sent successfully!");
            showNotification("ההודעה נשלחה בהצלחה! נחזור אליך בהקדם.", "success");

            // NOW reset the form
            const form = document.getElementById("contact-form");
            if (form) {
                form.reset();
            }

            // Reset checkbox and button state
            const checkbox = document.getElementById('terms-checkbox');
            if (checkbox) {
                checkbox.checked = false;
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = "שלח עכשיו";
            }
        }, function (error) {
            // Error message
            console.error("EmailJS error:", error);
            showNotification("אירעה שגיאה בשליחת ההודעה. נא לנסות שוב מאוחר יותר.", "error");

            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = "שלח עכשיו";
            }
        });
}
