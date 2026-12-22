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


let loginForm = document.getElementById("login-form");

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let email = document.getElementById("email").value;
        let password = document.getElementById("password").value;

        console.log(email);
        console.log(password);

        alert("Login form submitted!");

    });

}


let foodForm = document.getElementById("food-form");

if (foodForm) {

    foodForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let foodName = document.getElementById("food-name").value;
        let foodType = document.getElementById("food-type").value;
        let quantity = document.getElementById("quantity").value;
        let preparedTime = document.getElementById("prepared-time").value;
        let expiryTime = document.getElementById("expiry-time").value;
        let storageCondition = document.getElementById("storage-condition").value;
        let pickupLocation = document.getElementById("pickup-location").value;

        console.log(foodName);
        console.log(foodType);
        console.log(quantity);
        console.log(preparedTime);
        console.log(expiryTime);
        console.log(storageCondition);
        console.log(pickupLocation);

        alert("Food details submitted!");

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