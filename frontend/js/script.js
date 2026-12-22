let role = document.getElementById("role");

if (role) {

    let organizationType = document.getElementById("organization-type");
    let organizationLabel = document.querySelector("label[for='organization-type']");

    let ngoName = document.getElementById("ngo-name");
    let ngoNameLabel = document.querySelector("label[for='ngo-name']");


    role.addEventListener("change", function() {

        if (role.value === "donor") {

            organizationType.style.display = "block";
            organizationLabel.style.display = "block";

            ngoName.style.display = "none";
            ngoNameLabel.style.display = "none";

        } else if (role.value === "ngo") {

            organizationType.style.display = "none";
            organizationLabel.style.display = "none";

            ngoName.style.display = "block";
            ngoNameLabel.style.display = "block";

        } else {

            organizationType.style.display = "none";
            organizationLabel.style.display = "none";

            ngoName.style.display = "none";
            ngoNameLabel.style.display = "none";
        }

    });


    let registerForm = document.getElementById("register-form");

    registerForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let name = document.getElementById("name").value;
        let email = document.getElementById("email").value;
        let phone = document.getElementById("phone").value;
        let password = document.getElementById("password").value;
        let location = document.getElementById("location").value;
        let roleValue = document.getElementById("role").value;

        console.log(name);
        console.log(email);
        console.log(phone);
        console.log(password);
        console.log(location);
        console.log(roleValue);

        alert("Registration form submitted!");

    });

}


// LOGIN API INTEGRATION

let loginForm = document.getElementById("login-form");

if (loginForm) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        let email = document.getElementById("email").value;
        let password = document.getElementById("password").value;

        try {

            // Step 1: Send login details to backend

            let response = await fetch(
                "http://localhost:8080/api/auth/login",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            if (!response.ok) {

                let errorMessage = await response.text();

                alert(errorMessage);
                return;
            }

            // Step 2: Receive JWT token

            let token = await response.text();

            localStorage.setItem("token", token);

            // Step 3: Get logged-in user's role

            let roleResponse = await fetch(
                "http://localhost:8080/api/test/protected",
                {
                    method: "GET",

                    headers: {
                        "Authorization": "Bearer " + token
                    }
                }
            );

            if (!roleResponse.ok) {

                localStorage.removeItem("token");

                alert("Unable to verify user role.");
                return;
            }

            let userData = await roleResponse.json();

            let userRole = userData.role;

            localStorage.setItem("userRole", userRole);

            // Step 4: Redirect according to role

            if (userRole === "DONOR") {

                window.location.href = "donor-dashboard.html";

            } else if (userRole === "NGO") {

                window.location.href = "ngo-dashboard.html";

            } else if (userRole === "DELIVERY_AGENT") {

                window.location.href = "delivery-dashboard.html";

            } else {

                alert("Invalid user role.");

            }

        } catch (error) {

            console.error("Login Error:", error);

            alert("Backend connection failed. Please check the server.");

        }

    });

}

let foodForm = document.getElementById("food-form");

if (foodForm) {

    foodForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const token = localStorage.getItem("token");

        const foodData = {
            foodName: document.getElementById("food-name").value,
            foodType: document.getElementById("food-type").value,
            quantity: Number(document.getElementById("quantity").value),
            preparedTime: document.getElementById("prepared-time").value,
            expiryTime: document.getElementById("expiry-time").value,
            storageCondition: document.getElementById("storage-condition").value,
            pickupLocation: document.getElementById("pickup-location").value
        };

        try {

            const response = await fetch("http://localhost:8080/api/foods", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify(foodData)
            });

            const result = await response.json();

            console.log("Backend Response:", result);

            if (response.ok) {
                alert("Food posted successfully!");
                foodForm.reset();
            } else {
                alert("Food submission failed: " + (result.message || response.status));
            }

        } catch (error) {
            console.error("Food submission error:", error);
            alert("Backend connection failed!");
        }

    });

}

let requestButtons = document.querySelectorAll(".request-btn");

if (requestButtons.length > 0) {

    requestButtons.forEach(function(button) {

        button.addEventListener("click", function() {

            let request = {
                ngoName: "Helping Hands NGO",
                foodName: "Rice and Dal",
                quantity: "30 meals",
                status: "Requested"
            };

            localStorage.setItem("foodRequest", JSON.stringify(request));

            alert("Food request sent successfully!");

        });

    });

}


let request = localStorage.getItem("foodRequest");

let incomingRequests = document.getElementById("incoming-requests");

if (incomingRequests && request) {

    let data = JSON.parse(request);

    incomingRequests.innerHTML = `
        <h2>Incoming Requests 🔔</h2>

        <p><strong>NGO:</strong> ${data.ngoName}</p>

        <p><strong>Food:</strong> ${data.foodName}</p>

        <p><strong>Quantity:</strong> ${data.quantity}</p>

        <p><strong>Status:</strong> ${data.status}</p>

        <label for="delivery-required">
            Delivery Required?
        </label>

        <select id="delivery-required">

            <option value="no">
                No - NGO will pick up
            </option>

            <option value="yes">
                Yes - Need Delivery Agent
            </option>

        </select>

        <br><br>

        <button id="accept-btn" class="dashboard-btn">
            Accept
        </button>

        <button id="reject-btn" class="dashboard-btn">
            Reject
        </button>
    `;


    let acceptButton = document.getElementById("accept-btn");

    let rejectButton = document.getElementById("reject-btn");


    acceptButton.addEventListener("click", function() {

        let deliveryRequired =
            document.getElementById("delivery-required").value;

        data.status = "Accepted";

        data.deliveryRequired = deliveryRequired;

        localStorage.setItem(
            "foodRequest",
            JSON.stringify(data)
        );


        if (deliveryRequired === "yes") {

            localStorage.setItem(
                "deliveryStatus",
                "Ready for Pickup"
            );

             localStorage.setItem(
        "deliveryRequest",
        JSON.stringify(data)
    );

            alert(
                "Request accepted. Delivery agent is required."
            );

        } else {

            localStorage.setItem(
                "deliveryStatus",
                "Direct Pickup"
            );

            alert(
                "Request accepted. NGO will pick up the food."
            );

        }


        incomingRequests.innerHTML = `
            <h2>Incoming Requests 🔔</h2>

            <p>Request accepted.</p>
        `;

    });


    rejectButton.addEventListener("click", function() {

        data.status = "Rejected";

        localStorage.setItem(
            "foodRequest",
            JSON.stringify(data)
        );


        incomingRequests.innerHTML = `
            <h2>Incoming Requests 🔔</h2>

            <p>No new requests.</p>
        `;

        alert("Request rejected!");

    });

}



let requestStatus = document.getElementById("request-status");

if (requestStatus) {

    let savedRequest = localStorage.getItem("foodRequest");

    if (savedRequest) {

        let data = JSON.parse(savedRequest);

        requestStatus.textContent = data.status;

    }

}




let deliveryButton = document.getElementById("accept-delivery-btn");

if (deliveryButton) {

    deliveryButton.addEventListener("click", function() {

        localStorage.setItem("deliveryStatus", "Accepted");

        alert("Delivery accepted!");

        deliveryButton.textContent = "Delivery Accepted";

        deliveryButton.disabled = true;

    });

}




let deliveryStatus = document.getElementById("delivery-status");

if (deliveryStatus) {

    let savedDeliveryStatus = localStorage.getItem("deliveryStatus");

    if (savedDeliveryStatus) {

        deliveryStatus.textContent = savedDeliveryStatus;

    }

}

let verifyPickupButton = document.getElementById("verify-pickup-btn");

if (verifyPickupButton) {

    verifyPickupButton.onclick = function() {

        let enteredOTP =
            document.getElementById("pickup-otp").value;


        if (enteredOTP === "1234") {

            document.getElementById(
                "delivery-status"
            ).textContent = "In Transit";


            localStorage.setItem(
                "deliveryStatus",
                "In Transit"
            );


            verifyPickupButton.textContent =
                "Pickup Verified";

            verifyPickupButton.disabled = true;


            alert(
                "Pickup verified successfully! Food is now in transit."
            );

        } else {

            alert("Incorrect OTP!");

        }

    };

}

let verifyDropButton = document.getElementById("verify-drop-btn");

if (verifyDropButton) {

    verifyDropButton.onclick = function() {

        let enteredDropOTP =
            document.getElementById("drop-otp").value;


        if (enteredDropOTP === "5678") {

            document.getElementById(
                "delivery-status"
            ).textContent = "Completed";


            localStorage.setItem(
                "deliveryStatus",
                "Completed"
            );


            verifyDropButton.textContent =
                "Delivery Completed";

            verifyDropButton.disabled = true;


            alert(
                "Delivery completed successfully!"
            );

        } else {

            alert("Incorrect Drop OTP!");

        }

    };

}

let remainingTime = document.getElementById("remaining-time");

if (remainingTime) {

    let expiryTime = new Date("2026-10-04T09:00:00");

    let currentTime = new Date();

    let difference = expiryTime - currentTime;

    if (difference > 0) {

        let hours = Math.floor(difference / (1000 * 60 * 60));

        let minutes = Math.floor(
            (difference % (1000 * 60 * 60)) / (1000 * 60)
        );

        remainingTime.textContent =
            hours + " hours " + minutes + " minutes";

    } else {

        remainingTime.textContent = "Expired";

    }

}

let donationPriority = document.getElementById("donation-priority");

if (donationPriority) {

    let expiryTime = new Date("2026-10-04T09:00:00");

    let currentTime = new Date();

    let difference = expiryTime - currentTime;

    let hours = difference / (1000 * 60 * 60);

    if (difference <= 0) {

        donationPriority.textContent = "Expired";

    } else if (hours < 1) {

        donationPriority.textContent = "Critical Expiry";

    } else if (hours <= 2) {

        donationPriority.textContent = "High Priority";

    } else {

        donationPriority.textContent = "Available";

    }
    localStorage.setItem("donationPriority", donationPriority.textContent);
}

let rescueStatus = document.getElementById("rescue-status");

if (rescueStatus) {

    let priority = document.getElementById("track-priority").textContent;

    if (priority === "Critical Expiry") {

        rescueStatus.textContent = "Rescue Needed";

    } else {

        rescueStatus.textContent = "Not Required";

    }

}



let rescueButton = document.querySelector(".rescue-btn");

if (rescueButton) {

    rescueButton.addEventListener("click", function() {

        localStorage.setItem("rescueStatus", "Accepted");

        rescueButton.textContent = "Rescue Accepted";

        rescueButton.disabled = true;

        alert("Rescue food accepted successfully!");

    });

}



let rescuePriority = document.getElementById("rescue-priority");

if (rescuePriority) {

    let priority = localStorage.getItem("donationPriority");

    if (priority) {

        rescuePriority.textContent = priority;

    } else {

        rescuePriority.textContent = "Critical Expiry";

    }

}



let requirementForm = document.getElementById("requirement-form");

if (requirementForm) {

    requirementForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let foodType = document.getElementById("food-type").value;

        let quantity = document.getElementById("required-quantity").value;

        let requiredDate = document.getElementById("requirement-date").value;


        let requirement = {

            foodType: foodType,

            quantity: quantity,

            requiredDate: requiredDate,

            status: "Active"

        };


        localStorage.setItem(
            "ngoRequirement",
            JSON.stringify(requirement)
        );


        alert("Requirement submitted successfully!");

    });

}



let requestFood = document.getElementById("request-food");
let requestQuantity = document.getElementById("request-quantity");
let requestDate = document.getElementById("request-date");

if (requestFood && requestQuantity && requestDate) {

    let savedRequirement = localStorage.getItem("ngoRequirement");

    if (savedRequirement) {

        let requirement = JSON.parse(savedRequirement);

        requestFood.textContent = requirement.foodType;

        requestQuantity.textContent = requirement.quantity + " meals";

        requestDate.textContent = requirement.requiredDate;

    }

}


let matchingQuantity = document.getElementById("matching-quantity");

if (matchingQuantity) {

    let savedRequirement = localStorage.getItem("ngoRequirement");

    if (savedRequirement) {

        let requirement = JSON.parse(savedRequirement);

        matchingQuantity.textContent =
            requirement.quantity + " meals needed";

    } else {

        matchingQuantity.textContent =
            "No active requirement";

    }

}

/* CHECK FOOD AND REQUIREMENT */

let requestFoodButton = document.getElementById("request-food-btn");

if (requestFoodButton) {

    requestFoodButton.addEventListener("click", function() {

        let savedRequirement = localStorage.getItem("ngoRequirement");

        if (!savedRequirement) {

            alert("Please add a food requirement first.");

            return;
        }


        let requirement = JSON.parse(savedRequirement);

        let availableQuantity = 50;

        let requiredQuantity = Number(requirement.quantity);


        if (requiredQuantity <= availableQuantity) {

            let request = {

                ngoName: "Helping Hands NGO",

                foodName: "Rice and Dal",

                quantity: requiredQuantity + " meals",

                status: "Requested"

            };


            localStorage.setItem(
                "foodRequest",
                JSON.stringify(request)
            );


            alert(
                requiredQuantity +
                " meals requested successfully!"
            );

        } else {

            alert(
                "Required quantity is greater than available food."
            );

        }

    });

}

let deliveryFood = document.getElementById("delivery-food");
let deliveryQuantity = document.getElementById("delivery-quantity");
let deliveryPickup = document.getElementById("delivery-pickup");
let deliveryDrop = document.getElementById("delivery-drop");
let deliveryAvailableStatus = document.getElementById("delivery-available-status");

if (
    deliveryFood &&
    deliveryQuantity &&
    deliveryPickup &&
    deliveryDrop &&
    deliveryAvailableStatus
) {

    let savedDelivery = localStorage.getItem("deliveryRequest");

    if (savedDelivery) {

        let data = JSON.parse(savedDelivery);

        deliveryFood.textContent = data.foodName;

        deliveryQuantity.textContent = data.quantity;

        deliveryPickup.textContent = "Donor Location";

        deliveryDrop.textContent = data.ngoName;

        deliveryAvailableStatus.textContent =
            "Ready for Pickup";

    }

}

let myDeliveryFood = document.getElementById("my-delivery-food");
let myDeliveryQuantity = document.getElementById("my-delivery-quantity");
let myDeliveryPickup = document.getElementById("my-delivery-pickup");
let myDeliveryDrop = document.getElementById("my-delivery-drop");

if (
    myDeliveryFood &&
    myDeliveryQuantity &&
    myDeliveryPickup &&
    myDeliveryDrop
) {

    let savedDelivery = localStorage.getItem("deliveryRequest");

    if (savedDelivery) {

        let data = JSON.parse(savedDelivery);

        myDeliveryFood.textContent = data.foodName;

        myDeliveryQuantity.textContent = data.quantity;

        myDeliveryPickup.textContent = "Donor Location";

        myDeliveryDrop.textContent = data.ngoName;

    }

}

// AVAILABLE FOOD API INTEGRATION

const foodList = document.getElementById("food-list");

if (foodList) {
    loadAvailableFood();
}

// LOAD AVAILABLE FOOD
async function loadAvailableFood() {

    try {
        const token = localStorage.getItem("token");

        if (!token) {
            foodList.innerHTML = "<p>Please login first.</p>";
            return;
        }

        const response = await fetch("http://localhost:8080/api/foods", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!response.ok) {
            foodList.innerHTML = "<p>Unable to load food.</p>";
            return;
        }

        const foods = await response.json();

        console.log("ALL FOODS:", JSON.stringify(foods, null, 2));

        // Only show available food
        const availableFoods = foods.filter(food =>
            food.status === "AVAILABLE"
        );

        if (availableFoods.length === 0) {
            foodList.innerHTML = "<p>No food is currently available.</p>";
            return;
        }

        foodList.innerHTML = "";

        availableFoods.forEach(food => {

            const foodCard = document.createElement("div");
            foodCard.className = "food-card";

            let priorityBadge = "";

            if (food.priority === "CRITICAL") {
                priorityBadge = "🔴 CRITICAL - Collect Immediately";
            }
            else if (food.priority === "HIGH") {
                priorityBadge = "🟠 HIGH - Expiring Soon";
            }
            else {
                priorityBadge = "🟢 NORMAL";
            }

            foodCard.innerHTML = `
                <h2>${food.foodName}</h2>

                <p><strong>Food Type:</strong> ${food.foodType}</p>

                <p><strong>Quantity:</strong> ${food.quantity}</p>

                <p><strong>Prepared Time:</strong>
                    ${food.preparedTime || "Not available"}
                </p>

                <p><strong>Expiry Time:</strong>
                    ${food.expiryTime || "Not available"}
                </p>

                <p><strong>Storage:</strong>
                    ${food.storageCondition || "Not specified"}
                </p>

                <p><strong>Pickup Location:</strong>
                    ${food.pickupLocation || "Not available"}
                </p>

                <p><strong>Donor:</strong>
                    ${food.donorName || "Not available"}
                </p>

                <p><strong>Status:</strong> AVAILABLE</p>

                <p><strong>Priority:</strong>
                    ${priorityBadge}
                </p>

                <button type="button" class="request-food-btn">
                    Request Food
                </button>

               
            `;

            // Request Food button
            const requestButton =
                foodCard.querySelector(".request-food-btn");

            requestButton.addEventListener("click", function() {
                openRequestForm(food);
            });

            

            foodList.appendChild(foodCard);
        });

    } catch (error) {

        console.error("Food Loading Error:", error);

        foodList.innerHTML = "<p>Backend connection failed.</p>";
    }
}


// OPEN REQUEST FORM
function openRequestForm(food) {

    if (food.priority === "CRITICAL") {
        alert("Urgent! This food has critical priority. Please arrange collection quickly.");
    }
    else if (food.priority === "HIGH") {
        alert("This food is expiring soon. Please arrange collection quickly.");
    }

    document.getElementById("request-modal").style.display = "block";

    document.getElementById("request-food-id").value = food.id;

    document.getElementById("selected-food-name").innerText =
        "Food: " + food.foodName;

    const quantityInput =
        document.getElementById("requested-quantity");

    quantityInput.value = "";
    quantityInput.max = food.quantity;

    document.getElementById("delivery-preference").value = "";
}


// CLOSE REQUEST FORM
document.getElementById("close-request-form")?.addEventListener("click", function() {

    document.getElementById("request-modal").style.display = "none";

});
// SUBMIT FOOD REQUEST

const foodRequestForm = document.getElementById("food-request-form");

if (foodRequestForm) {

    foodRequestForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const token = localStorage.getItem("token");

        const foodId = document.getElementById("request-food-id").value;

        const quantity = Number(
            document.getElementById("requested-quantity").value
        );

        const deliveryPreference =
            document.getElementById("delivery-preference").value;

        const quantityInput = document.getElementById("requested-quantity");

        if (!Number.isInteger(quantity) || quantity <= 0) {
            alert("Please enter a valid quantity.");
            return;
        }

        if (quantity > Number(quantityInput.max)) {
            alert("Requested quantity exceeds available quantity.");
            return;
        }

        if (!deliveryPreference) {
            alert("Please select a delivery preference.");
            return;
        }

        try {

            const response = await fetch("http://localhost:8080/api/food-requests", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },

                body: JSON.stringify({
                    foodId: Number(foodId),
                    requestedQuantity: quantity,
                    deliveryPreference: deliveryPreference
                })

            });

            if (!response.ok) {

                const errorMessage = await response.text();

                alert("Request failed: " + errorMessage);

                return;
            }

            const result = await response.json();

            alert(
                "Food request submitted successfully!\n" +
                "Request ID: " + result.requestId +
                "\nStatus: " + result.status
            );

            document.getElementById("request-modal").style.display = "none";

            foodRequestForm.reset();

        } catch (error) {

            console.error("Request Error:", error);

            alert("Backend connection failed.");

        }

    });

}

// INCOMING FOOD REQUESTS API INTEGRATION

const incomingRequestList = document.getElementById("incoming-request-list");

if (incomingRequestList) {
    loadIncomingRequests();
}

// DONOR DASHBOARD - INCOMING REQUESTS
async function loadIncomingRequests() {
    try {
        const token = localStorage.getItem("token");

        if (!token) {
            incomingRequestList.innerHTML = "<p>Please login first.</p>";
            return;
        }

        const response = await fetch(
            "http://localhost:8080/api/food-requests/incoming",
            {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!response.ok) {
            incomingRequestList.innerHTML =
                "<p>Unable to load incoming requests.</p>";
            return;
        }

        const requests = await response.json();

        incomingRequestList.innerHTML = "";

        if (requests.length === 0) {
            incomingRequestList.innerHTML =
                "<p>No incoming requests yet.</p>";
            return;
        }

        requests.forEach(request => {

            const card = document.createElement("div");
            card.className = "request-card";

            let displayStatus = request.status;

            if (request.status === "PENDING") {
                displayStatus = "Waiting for your approval";
            }
            else if (
                request.status === "ACCEPTED" &&
                request.deliveryPreference === "SELF_PICKUP"
            ) {
                displayStatus = "Accepted - Waiting for NGO pickup";
            }
            else if (
                request.status === "COMPLETED" &&
                request.deliveryPreference === "SELF_PICKUP"
            ) {
                displayStatus = "Food collected by NGO";
            }
            else if (
                request.status === "ACCEPTED" &&
                request.deliveryPreference === "NEED_DELIVERY_AGENT"
            ) {
                displayStatus = "Accepted - Delivery process started";
            }
            else if (
                request.status === "COMPLETED" &&
                request.deliveryPreference === "NEED_DELIVERY_AGENT"
            ) {
                displayStatus = "Delivery completed successfully";
            }
            else if (request.status === "REJECTED") {
                displayStatus = "Request rejected";
            }

            card.innerHTML = `
                <h3>${request.foodName || "Food Request"}</h3>

                <p><strong>NGO Name:</strong> ${request.ngoName || "N/A"}</p>

                <p><strong>NGO Email:</strong> ${request.ngoEmail || "N/A"}</p>

                <p><strong>NGO Location:</strong> ${request.ngoLocation || "N/A"}</p>

                <p><strong>Requested Quantity:</strong> ${request.requestedQuantity}</p>

                <p><strong>Delivery Preference:</strong>
                    ${request.deliveryPreference === "SELF_PICKUP"
                        ? "Self Pickup"
                        : "Need Delivery Agent"}
                </p>

                <p><strong>Status:</strong> ${displayStatus}</p>

                ${
                    request.status === "COMPLETED" &&
                    request.deliveryPreference === "SELF_PICKUP"
                    ? `<p class="collection-success">
                        Food has been collected by NGO successfully.
                       </p>`
                    : ""
                }

                ${
                    request.status === "PENDING"
                    ? `
                        <button class="accept-request-btn"
                            data-id="${request.requestId}">
                            Accept
                        </button>

                        <button class="reject-request-btn"
                            data-id="${request.requestId}">
                            Reject
                        </button>
                    `
                    : ""
                }

                ${
                    request.status === "ACCEPTED" &&
                    request.deliveryPreference === "NEED_DELIVERY_AGENT" &&
                    request.deliveryId
                    ? `
                        <button class="donor-otp-btn"
                            data-delivery-id="${request.deliveryId}">
                            View Pickup OTP
                        </button>
                    `
                    : ""
                }
            `;

            incomingRequestList.appendChild(card);
        });

        // ACCEPT BUTTON
        document.querySelectorAll(".accept-request-btn").forEach(button => {
            button.addEventListener("click", function () {
                const requestId = this.dataset.id;
                decideFoodRequest(requestId, "ACCEPT");
            });
        });

        // REJECT BUTTON
        document.querySelectorAll(".reject-request-btn").forEach(button => {
            button.addEventListener("click", function () {
                const requestId = this.dataset.id;
                decideFoodRequest(requestId, "REJECT");
            });
        });

        // DONOR OTP BUTTON
        document.querySelectorAll(".donor-otp-btn").forEach(button => {
            button.addEventListener("click", async function () {

                const deliveryId = this.dataset.deliveryId;

                try {
                    const otpResponse = await fetch(
                        `http://localhost:8080/api/deliveries/${deliveryId}/donor-otp`,
                        {
                            method: "GET",
                            headers: {
                                "Authorization": "Bearer " + token
                            }
                        }
                    );

                    const otpData = await otpResponse.json();

                    if (!otpResponse.ok) {
                        alert(otpData.message || "Unable to get OTP");
                        return;
                    }

                    alert("Your Pickup OTP is: " + otpData.otp);

                } catch (error) {
                    console.error("OTP Error:", error);
                    alert("Unable to get OTP");
                }
            });
        });

    } catch (error) {
        console.error("Incoming Requests Error:", error);

        incomingRequestList.innerHTML =
            "<p>Backend connection failed.</p>";
    }
}


// ACCEPT / REJECT FOOD REQUEST
async function decideFoodRequest(requestId, decision) {

    try {
        const token = localStorage.getItem("token");

        const response = await fetch(
            `http://localhost:8080/api/food-requests/${requestId}/decision`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({
                    decision: decision
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Request update failed");
            return;
        }

        alert(data.message || `Request ${decision}ED successfully`);

        loadIncomingRequests();

    } catch (error) {
        console.error("Decision Error:", error);
        alert("Backend connection failed");
    }
}

// NGO MY REQUESTS API INTEGRATION

const myRequestList = document.getElementById("my-request-list");

if (myRequestList) {
    loadMyRequests();
}

async function loadMyRequests() {
    try {
        const token = localStorage.getItem("token");

        if (!token) {
            myRequestList.innerHTML = "<p>Please login first.</p>";
            return;
        }

        const response = await fetch(
            "http://localhost:8080/api/food-requests/my-requests",
            {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!response.ok) {
            myRequestList.innerHTML = "<p>Unable to load your requests.</p>";
            return;
        }

        const requests = await response.json();

        if (requests.length === 0) {
            myRequestList.innerHTML =
                "<p>You have not requested any food yet.</p>";
            return;
        }

        myRequestList.innerHTML = "";

        const groupedRequests = {};

        requests.forEach(request => {
            const foodId = request.foodId;

            if (!groupedRequests[foodId]) {
                groupedRequests[foodId] = [];
            }

            groupedRequests[foodId].push(request);
        });

        Object.values(groupedRequests).forEach(foodRequests => {

            const firstRequest = foodRequests[0];

            const card = document.createElement("div");
            card.className = "request-card";

            let requestDetails = "";

            foodRequests.forEach((request, index) => {

                const requestDate = request.requestDate
                    ? new Date(request.requestDate).toLocaleString()
                    : "Not available";

                let requestStatus = request.status;

                if (request.status === "PENDING") {
                    requestStatus = "Waiting for donor approval";
                } else if (request.status === "ACCEPTED") {
                    requestStatus = "Accepted by donor";
                } else if (request.status === "REJECTED") {
                    requestStatus = "Request rejected";
                } else if (request.status === "COMPLETED") {
                    requestStatus = "Completed successfully";
                }

                let deliveryStatus = "";

                if (request.deliveryPreference === "NEED_DELIVERY_AGENT") {

                    if (request.deliveryStatus === "AVAILABLE") {
                        deliveryStatus = "Waiting for delivery agent";
                    } else if (request.deliveryStatus === "ASSIGNED") {
                        deliveryStatus = "Delivery agent assigned";
                    } else if (request.deliveryStatus === "IN_TRANSIT") {
                        deliveryStatus = "Food is on the way";
                    } else if (request.deliveryStatus === "COMPLETED") {
                        deliveryStatus = "Delivered successfully";
                    } else {
                        deliveryStatus = "Waiting for donor acceptance";
                    }
                }

                requestDetails += `
                    <div class="individual-request">
                        <hr>
                        <h3>Request ${index + 1}</h3>

                        <p><strong>Requested Quantity:</strong>
                            ${request.requestedQuantity}
                        </p>

                        <p><strong>Request Date:</strong>
                            ${requestDate}
                        </p>

                        <p><strong>Delivery Preference:</strong>
                            ${request.deliveryPreference || "Not specified"}
                        </p>

                        <p><strong>Request Status:</strong>
                            ${requestStatus}
                        </p>

                        ${
                            request.deliveryPreference === "NEED_DELIVERY_AGENT"
                            ? `
                                <p><strong>Delivery Status:</strong>
                                    ${deliveryStatus}
                                </p>
                            `
                            : ""
                        }

                        ${
                            request.status === "ACCEPTED" &&
                            request.deliveryPreference === "SELF_PICKUP"
                            ? `
                                <button class="mark-collected-btn"
                                    data-request-id="${request.requestId}">
                                    Mark as Collected
                                </button>
                            `
                            : ""
                        }

                        ${
                            request.status === "ACCEPTED" &&
                            request.deliveryPreference === "NEED_DELIVERY_AGENT" &&
                            request.deliveryId
                            ? `
                                <button class="view-ngo-otp-btn"
                                    data-delivery-id="${request.deliveryId}">
                                    View Delivery OTP
                                </button>
                            `
                            : ""
                        }
                    </div>
                `;
            });

            card.innerHTML = `
                <h2>${firstRequest.foodName}</h2>
                <p><strong>Total Requests:</strong> ${foodRequests.length}</p>
                ${requestDetails}
            `;

            // Mark as Collected button
            const collectButtons = card.querySelectorAll(".mark-collected-btn");

            collectButtons.forEach(button => {

                button.addEventListener("click", async () => {

                    const requestId = button.dataset.requestId;

                    const confirmCollection = confirm(
                        "Have you collected this food from the donor?"
                    );

                    if (!confirmCollection) {
                        return;
                    }

                    try {
                        button.disabled = true;
                        button.textContent = "Updating...";

                        const collectResponse = await fetch(
                            `http://localhost:8080/api/food-requests/${requestId}/collect`,
                            {
                                method: "PATCH",
                                headers: {
                                    "Authorization": "Bearer " + token
                                }
                            }
                        );

                        if (!collectResponse.ok) {
                            const error = await collectResponse.text();
                            alert("Unable to mark collected: " + error);

                            button.disabled = false;
                            button.textContent = "Mark as Collected";
                            return;
                        }

                        alert("Food marked as collected successfully!");

                        loadMyRequests();

                    } catch (error) {
                        console.error("Collection Error:", error);
                        alert("Unable to connect to backend.");

                        button.disabled = false;
                        button.textContent = "Mark as Collected";
                    }
                });
            });

            // Existing NGO OTP button
            const otpButtons = card.querySelectorAll(".view-ngo-otp-btn");

            otpButtons.forEach(button => {

                button.addEventListener("click", async () => {

                    const deliveryId = button.dataset.deliveryId;

                    try {
                        const otpResponse = await fetch(
                            `http://localhost:8080/api/deliveries/${deliveryId}/ngo-otp`,
                            {
                                method: "GET",
                                headers: {
                                    "Authorization": "Bearer " + token
                                }
                            }
                        );

                        if (!otpResponse.ok) {
                            const error = await otpResponse.text();
                            alert("Unable to get OTP: " + error);
                            return;
                        }

                        const rawData = await otpResponse.text();

                        let otp = rawData;

                        try {
                            const parsedData = JSON.parse(rawData);

                            if (typeof parsedData === "string") {
                                otp = parsedData;
                            } else {
                                otp = parsedData.otp || parsedData.ngoOtp || rawData;
                            }
                        } catch (error) {
                            // Plain text response
                        }

                        alert("NGO Delivery OTP: " + otp);

                    } catch (error) {
                        console.error("NGO OTP Error:", error);
                        alert("Unable to connect to backend.");
                    }
                });
            });

            myRequestList.appendChild(card);
        });

    } catch (error) {
        console.error("My Requests Error:", error);
        myRequestList.innerHTML =
            "<p>Backend connection failed.</p>";
    }
}
// DELIVERY AGENT - AVAILABLE DELIVERIES API INTEGRATION

const availableDeliveryContainer = document.querySelector(
    ".available-deliveries-container"
);

if (availableDeliveryContainer) {
    loadAvailableDeliveries();
}

async function loadAvailableDeliveries() {
    try {
        const token = localStorage.getItem("token");

        if (!token) {
            availableDeliveryContainer.innerHTML =
                "<p>Please login first.</p>";
            return;
        }

        const response = await fetch(
            "http://localhost:8080/api/deliveries/available",
            {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!response.ok) {
            availableDeliveryContainer.innerHTML =
                "<p>Unable to load available deliveries.</p>";
            return;
        }

        const deliveries = await response.json();

        availableDeliveryContainer.innerHTML = `
            <h1>Available Deliveries</h1>
            <p>View food pickups that need a delivery agent.</p>
        `;

        if (deliveries.length === 0) {
            availableDeliveryContainer.innerHTML +=
                "<p>No deliveries are currently available.</p>";
            return;
        }

        deliveries.forEach(delivery => {

            const card = document.createElement("div");
            card.className = "delivery-card";

            card.innerHTML = `
                <h2>${delivery.foodName}</h2>

                <p><strong>Quantity:</strong>
                    ${delivery.quantity}
                </p>

                <p><strong>Donor:</strong>
                    ${delivery.donorName}
                </p>

                <p><strong>Pickup:</strong>
                    ${delivery.pickupLocation || delivery.donorLocation || "Not available"}
                </p>

                <p><strong>NGO:</strong>
                    ${delivery.ngoName}
                </p>

                <p><strong>Drop:</strong>
                    ${delivery.ngoLocation || "Not available"}
                </p>

                <p><strong>Status:</strong>
                    ${delivery.status}
                </p>

                <button class="delivery-btn accept-delivery-btn"
                        data-id="${delivery.deliveryId}">
                    Accept Delivery
                </button>
            `;

            availableDeliveryContainer.appendChild(card);
        });

        document.querySelectorAll(".accept-delivery-btn").forEach(button => {

            button.addEventListener("click", async function() {

                const deliveryId = this.dataset.id;

                try {
                    const acceptResponse = await fetch(
                        `http://localhost:8080/api/deliveries/${deliveryId}/accept`,
                        {
                            method: "PATCH",
                            headers: {
                                "Authorization": "Bearer " + token
                            }
                        }
                    );

                    if (!acceptResponse.ok) {
                        const error = await acceptResponse.text();
                        alert("Delivery acceptance failed: " + error);
                        return;
                    }

                    alert("Delivery accepted successfully!");

                    loadAvailableDeliveries();

                } catch (error) {
                    console.error(error);
                    alert("Backend connection failed.");
                }
            });
        });

    } catch (error) {
        console.error("Available Deliveries Error:", error);

        availableDeliveryContainer.innerHTML =
            "<p>Backend connection failed.</p>";
    }
}

// DELIVERY AGENT - MY DELIVERIES API INTEGRATION

const myDeliveriesList = document.getElementById("my-deliveries-list");

if (myDeliveriesList) {
    loadMyDeliveries();
}


async function loadMyDeliveries() {

    try {

        const token = localStorage.getItem("token");

        if (!token) {
            myDeliveriesList.innerHTML = "<p>Please login first.</p>";
            return;
        }

        const response = await fetch(
            "http://localhost:8080/api/deliveries/my-deliveries",
            {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!response.ok) {
            myDeliveriesList.innerHTML =
                "<p>Unable to load your deliveries.</p>";
            return;
        }

        const deliveries = await response.json();

        myDeliveriesList.innerHTML = "";

        if (deliveries.length === 0) {
            myDeliveriesList.innerHTML =
                "<p>No deliveries assigned to you yet.</p>";
            return;
        }

        deliveries.forEach(delivery => {

            const card = document.createElement("div");
            card.className = "my-delivery-card";

            let otpSection = "";

            if (delivery.status === "ASSIGNED") {

                otpSection = `
                    <div class="otp-section">
                        <h3>Pickup Verification</h3>

                        <input
                            type="text"
                            class="pickup-otp-input"
                            placeholder="Enter Donor OTP"
                        >

                        <button
                            class="delivery-btn verify-pickup-btn"
                            data-id="${delivery.deliveryId}">
                            Verify Pickup
                        </button>
                    </div>
                `;

            } else if (delivery.status === "IN_TRANSIT") {

                otpSection = `
                    <div class="otp-section">
                        <h3>Delivery Verification</h3>

                        <input
                            type="text"
                            class="drop-otp-input"
                            placeholder="Enter NGO OTP"
                        >

                        <button
                            class="delivery-btn verify-drop-btn"
                            data-id="${delivery.deliveryId}">
                            Verify Drop
                        </button>
                    </div>
                `;

            } else if (delivery.status === "COMPLETED") {

                otpSection = `
                    <p><strong>Delivery completed successfully!</strong></p>
                `;

            }

            card.innerHTML = `
                <h2>${delivery.foodName}</h2>

                <p>
                    <strong>Quantity:</strong>
                    ${delivery.quantity}
                </p>

                <p>
                    <strong>Donor:</strong>
                    ${delivery.donorName || "Not available"}
                </p>

                <p>
                    <strong>Pickup:</strong>
                    ${delivery.pickupLocation || delivery.donorLocation || "Not available"}
                </p>

                <p>
                    <strong>NGO:</strong>
                    ${delivery.ngoName || "Not available"}
                </p>

                <p>
                    <strong>Drop:</strong>
                    ${delivery.ngoLocation || "Not available"}
                </p>

                <p>
                    <strong>Status:</strong>
                    ${delivery.status}
                </p>

                ${otpSection}
            `;

            myDeliveriesList.appendChild(card);

        });

    } catch (error) {

        console.error("My Deliveries Error:", error);

        myDeliveriesList.innerHTML =
            "<p>Backend connection failed.</p>";

    }

}


// VERIFY DONOR PICKUP OTP

if (myDeliveriesList) {

    myDeliveriesList.addEventListener("click", async function(event) {

        const token = localStorage.getItem("token");

        // PICKUP OTP VERIFICATION

        if (event.target.classList.contains("verify-pickup-btn")) {

            const deliveryId = event.target.dataset.id;

            const card = event.target.closest(".my-delivery-card");

            const otp = card.querySelector(".pickup-otp-input").value.trim();

            if (!otp) {
                alert("Please enter Pickup OTP.");
                return;
            }

            try {

                const response = await fetch(
                    `http://localhost:8080/api/deliveries/${deliveryId}/verify-donor-otp`,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": "Bearer " + token
                        },
                        body: JSON.stringify({
                            otp: otp
                        })
                    }
                );

                if (!response.ok) {
                    const error = await response.text();
                    alert("Pickup verification failed: " + error);
                    return;
                }

                alert("Pickup OTP verified! Food is now IN TRANSIT.");

                loadMyDeliveries();

            } catch (error) {

                console.error(error);
                alert("Backend connection failed.");

            }

        }


        // NGO DROP OTP VERIFICATION

        if (event.target.classList.contains("verify-drop-btn")) {

            const deliveryId = event.target.dataset.id;

            const card = event.target.closest(".my-delivery-card");

            const otp = card.querySelector(".drop-otp-input").value.trim();

            if (!otp) {
                alert("Please enter NGO OTP.");
                return;
            }

            try {

                const response = await fetch(
                    `http://localhost:8080/api/deliveries/${deliveryId}/verify-ngo-otp`,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": "Bearer " + token
                        },
                        body: JSON.stringify({
                            otp: otp
                        })
                    }
                );

                if (!response.ok) {
                    const error = await response.text();
                    alert("Drop verification failed: " + error);
                    return;
                }

                alert("NGO OTP verified! Delivery completed successfully.");

                loadMyDeliveries();

            } catch (error) {

                console.error(error);
                alert("Backend connection failed.");

            }

        }

    });

}
// REPORT FOOD PAGE

const foodSelect = document.getElementById("food-select");
const reportForm = document.getElementById("report-food-form");

if (foodSelect && reportForm) {

    async function loadFoodsForReport() {

        const token = localStorage.getItem("token");

        try {

            const response = await fetch(
                "http://localhost:8080/api/foods",
                {
                    headers: {
                        "Authorization": "Bearer " + token
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Unable to load food donations.");
            }

            const foods = await response.json();

            const availableFoods = foods.filter(food =>
                food.status === "AVAILABLE"
            );

            foodSelect.innerHTML =
                '<option value="">Select Food</option>';

            availableFoods.forEach(food => {

                const option = document.createElement("option");

                option.value = food.id;

                option.textContent =
                    food.foodName + " (ID: " + food.id + ")";

                foodSelect.appendChild(option);

            });

        } catch (error) {

            console.error(error);

            foodSelect.innerHTML =
                '<option value="">Unable to load food</option>';

        }
    }

    loadFoodsForReport();

    reportForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const token = localStorage.getItem("token");

        const foodId = foodSelect.value;

        const reason = document.getElementById("report-reason").value.trim();

        if (!foodId || !reason) {
            alert("Please select food and enter report reason.");
            return;
        }

        try {

            const response = await fetch(
                `http://localhost:8080/api/food-reports/${foodId}`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": "Bearer " + token
                    },

                    body: JSON.stringify({
                        reason: reason
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || result.error || "Report failed."
                );
            }

            alert(result.message);

            reportForm.reset();

            await loadFoodsForReport();

        } catch (error) {

            alert(error.message);

            console.error("Report Error:", error);

        }

    });
}

// =================================
// NOTIFICATION SYSTEM
// =================================

// Load unread notification count
async function loadUnreadCount() {

    const token = localStorage.getItem("token");
    const countElement = document.getElementById("unread-count");

    if (!countElement || !token) return;

    try {

        const response = await fetch(
            "http://localhost:8080/api/notifications/unread-count",
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!response.ok) return;

        const data = await response.json();

        countElement.textContent = data.unreadCount;

        countElement.style.display =
            data.unreadCount > 0 ? "inline-block" : "none";

    } catch (error) {
        console.error("Notification count error:", error);
    }
}


// Load all notifications
async function loadNotifications() {

    const token = localStorage.getItem("token");
    const container = document.getElementById("notifications-list");

    if (!container || !token) return;

    try {

        const response = await fetch(
            "http://localhost:8080/api/notifications",
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to load notifications");
        }

        const notifications = await response.json();

        container.innerHTML = "";

        if (notifications.length === 0) {
            container.innerHTML = "<p>No notifications available.</p>";
            return;
        }

        notifications.forEach(notification => {

            const card = document.createElement("div");

            card.className = "ngo-dashboard-card";

            card.style.marginBottom = "15px";

            card.style.background =
                notification.read ? "#f5f5f5" : "#e8f4ff";

            const message = document.createElement("p");
            message.textContent = notification.message;

            const date = document.createElement("small");
            date.textContent =
                new Date(notification.createdAt).toLocaleString();

            card.appendChild(message);
            card.appendChild(date);

            if (!notification.read) {

                const button = document.createElement("button");

                button.textContent = "Mark as Read";
                button.className = "dashboard-btn";

                button.addEventListener("click", async function () {

                    await markNotificationAsRead(notification.id);

                });

                card.appendChild(document.createElement("br"));
                card.appendChild(button);
            }

            container.appendChild(card);

        });

    } catch (error) {

        console.error(error);
        container.innerHTML = "<p>Unable to load notifications.</p>";

    }
}


// Mark one notification as read
async function markNotificationAsRead(id) {

    const token = localStorage.getItem("token");

    try {

        const response = await fetch(
            `http://localhost:8080/api/notifications/${id}/read`,
            {
                method: "PATCH",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to mark notification as read");
        }

        await loadNotifications();
        await loadUnreadCount();

    } catch (error) {

        alert(error.message);

    }
}


// Mark all notifications as read
const markAllButton =
    document.getElementById("mark-all-read-btn");

if (markAllButton) {

    markAllButton.addEventListener("click", async function () {

        const token = localStorage.getItem("token");

        try {

            const response = await fetch(
                "http://localhost:8080/api/notifications/read-all",
                {
                    method: "PATCH",
                    headers: {
                        "Authorization": "Bearer " + token
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Unable to mark all as read");
            }

            await loadNotifications();
            await loadUnreadCount();

        } catch (error) {

            alert(error.message);

        }

    });

}


// Run notification functions
loadNotifications();
loadUnreadCount();