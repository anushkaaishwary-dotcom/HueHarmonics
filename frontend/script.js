
/* =====================================
   HUEHARMONICS - MAIN JAVASCRIPT
===================================== */


// =====================================
// 1. AUTHENTICATION ELEMENTS
// =====================================

const authScreen = document.getElementById("authScreen");
const homeScreen = document.getElementById("homeScreen");

const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");

const authForm = document.getElementById("authForm");
const authTitle = document.getElementById("authTitle");
const authSubtitle = document.getElementById("authSubtitle");
const authSubmit = document.getElementById("authSubmit");

const nameField = document.getElementById("nameField");
const usernameInput = document.getElementById("username");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const authMessage = document.getElementById("authMessage");

const displayUsername = document.getElementById("displayUsername");

let isSignup = true;


// =====================================
// 2. SWITCH BETWEEN SIGNUP AND LOGIN
// =====================================

signupTab.addEventListener("click", () => {

    isSignup = true;

    signupTab.classList.add("active");
    loginTab.classList.remove("active");

    nameField.classList.remove("hidden");

    authTitle.innerHTML = 'Create something<br><span>beautiful.</span>';
    authSubtitle.textContent = "Your imagination, enhanced by AI.";
    authSubmit.innerHTML = 'Create account <span>→</span>';

    authMessage.textContent = "";
});


loginTab.addEventListener("click", () => {

    isSignup = false;

    loginTab.classList.add("active");
    signupTab.classList.remove("active");

    nameField.classList.add("hidden");

    authTitle.innerHTML = 'Welcome<br><span>back.</span>';
    authSubtitle.textContent = "Your creative space is waiting.";
    authSubmit.innerHTML = 'Log in <span>→</span>';

    authMessage.textContent = "";
});


// =====================================
// 3. SIGNUP AND LOGIN
// =====================================

authForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const username = usernameInput.value.trim();

    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (isSignup) {

        if (!username) {
            authMessage.textContent = "Please enter your name.";
            return;
        }

        const existingUser = users.find(user => user.email === email);

        if (existingUser) {
            authMessage.textContent = "An account with this email already exists.";
            return;
        }

        const newUser = {
            username: username,
            email: email,
            password: password
        };

        users.push(newUser);

        localStorage.setItem("users", JSON.stringify(users));

        loginUser(newUser);

    } else {

        const user = users.find(user =>
            user.email === email && user.password === password
        );

        if (!user) {
            authMessage.textContent = "Incorrect email or password.";
            return;
        }

        loginUser(user);
    }
});


// =====================================
// 4. OPEN HOME PAGE
// =====================================

function loginUser(user) {

    localStorage.setItem("currentUser", JSON.stringify({
        username: user.username,
        email: user.email
    }));

    displayUsername.textContent = user.username;

    authScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");

    authForm.reset();
    authMessage.textContent = "";
}


// =====================================
// 5. CHECK SAVED LOGIN
// =====================================

const savedUser = JSON.parse(localStorage.getItem("currentUser"));

if (savedUser) {

    displayUsername.textContent = savedUser.username;

    authScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");
}


// =====================================
// 6. LOGOUT
// =====================================

document.getElementById("logoutBtn").addEventListener("click", () => {

    localStorage.removeItem("currentUser");

    homeScreen.classList.add("hidden");
    authScreen.classList.remove("hidden");

    authForm.reset();

    isSignup = true;
    signupTab.click();
});


// =====================================
// 7. IMAGE UPLOAD ELEMENTS
// =====================================

const imageInput = document.getElementById("imageInput");
const browseBtn = document.getElementById("browseBtn");
const uploadArea = document.getElementById("uploadArea");

const uploadPlaceholder = document.getElementById("uploadPlaceholder");
const imagePreviewContainer = document.getElementById("imagePreviewContainer");

const imagePreview = document.getElementById("imagePreview");
const imageName = document.getElementById("imageName");
const removeImageBtn = document.getElementById("removeImageBtn");

let selectedImage = null;


// =====================================
// 8. BROWSE AND SELECT IMAGE
// =====================================

browseBtn.addEventListener("click", () => {
    imageInput.click();
});


imageInput.addEventListener("change", () => {

    const file = imageInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image file.");
        return;
    }

    selectedImage = file;

    imagePreview.src = URL.createObjectURL(file);
    imageName.textContent = file.name;

    uploadPlaceholder.classList.add("hidden");
    imagePreviewContainer.classList.remove("hidden");
});


// =====================================
// 9. REMOVE IMAGE
// =====================================

removeImageBtn.addEventListener("click", () => {

    if (imagePreview.src.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview.src);
    }

    selectedImage = null;
    imageInput.value = "";
    imagePreview.src = "";

    imagePreviewContainer.classList.add("hidden");
    uploadPlaceholder.classList.remove("hidden");
});


// =====================================
// 10. DRAG AND DROP IMAGE
// =====================================

uploadArea.addEventListener("dragover", (event) => {

    event.preventDefault();
    uploadArea.classList.add("drag-over");
});


uploadArea.addEventListener("dragleave", () => {

    uploadArea.classList.remove("drag-over");
});


uploadArea.addEventListener("drop", (event) => {

    event.preventDefault();
    uploadArea.classList.remove("drag-over");

    const file = event.dataTransfer.files[0];

    if (!file || !file.type.startsWith("image/")) {
        alert("Please drop a valid image.");
        return;
    }

    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file);

    imageInput.files = dataTransfer.files;
    imageInput.dispatchEvent(new Event("change"));
});


// =====================================
// 11. FLUX AI IMAGE GENERATION
// =====================================

const generateBtn = document.getElementById("generateBtn");
const promptInput = document.getElementById("promptInput");


// =====================================
// 11b. IMPROVE PROMPT WITH GEMINI
// =====================================

const improvePromptBtn = document.getElementById("improvePromptBtn");
const improvePromptMessage = document.getElementById("improvePromptMessage");

improvePromptBtn.addEventListener("click", async () => {

    const prompt = promptInput.value.trim();

    if (!prompt) {
        improvePromptMessage.textContent = "Please enter a prompt first.";
        improvePromptMessage.classList.add("error");
        return;
    }

    improvePromptBtn.disabled = true;
    improvePromptMessage.classList.remove("error");
    improvePromptMessage.textContent = "Improving your prompt with AI. Please wait...";

    try {

        const response = await fetch(
           "https://hueharmonics-1.onrender.com/improve-prompt",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ prompt })
            }
        );

        if (!response.ok) {

            let errorMessage = "Could not improve the prompt. Please try again.";

            try {
                const errorData = await response.json();
                errorMessage = errorData.detail || errorMessage;
            } catch {
                // Keep default error message
            }

            throw new Error(errorMessage);
        }

        const data = await response.json();

        if (!data.improved_prompt) {
            throw new Error("The server did not return an improved prompt.");
        }

        promptInput.value = data.improved_prompt;
        improvePromptMessage.classList.remove("error");
        improvePromptMessage.textContent = "Prompt improved. You can edit it before generating.";

    } catch (error) {

        console.error("Improve prompt error:", error);

        improvePromptMessage.classList.add("error");
        improvePromptMessage.textContent = error.message || "Could not improve the prompt. Please try again.";

    } finally {

        improvePromptBtn.disabled = false;

    }

});


// =====================================
// 12. BEFORE / AFTER COMPARISON
// =====================================

const resultArea = document.getElementById("resultArea");
const resultMessage = document.getElementById("resultMessage");
const compareBlock = document.getElementById("compareBlock");
const compare = document.getElementById("compare");
const compareSlider = document.getElementById("compareSlider");
const compareBefore = document.getElementById("compareBefore");
const compareAfter = document.getElementById("compareAfter");
const downloadResult = document.getElementById("downloadResult");

let compareBeforeURL = null;
let compareAfterURL = null;

function setComparePosition(value) {
    compare.style.setProperty("--pos", value + "%");
}

compareSlider.addEventListener("input", () => {
    setComparePosition(compareSlider.value);
});

function positionFromPointer(event) {

    const bounds = compare.getBoundingClientRect();
    const x = Math.min(Math.max(event.clientX - bounds.left, 0), bounds.width);
    const value = bounds.width ? Math.round((x / bounds.width) * 100) : 50;

    compareSlider.value = value;
    setComparePosition(value);
}

compare.addEventListener("pointerdown", (event) => {

    compare.setPointerCapture(event.pointerId);
    positionFromPointer(event);
});

compare.addEventListener("pointermove", (event) => {

    if (!compare.hasPointerCapture(event.pointerId)) return;

    positionFromPointer(event);
});

function showCompareResult(beforeURL, afterURL) {

    if (compareBeforeURL) {
        URL.revokeObjectURL(compareBeforeURL);
    }

    if (compareAfterURL && compareAfterURL !== afterURL) {
        URL.revokeObjectURL(compareAfterURL);
    }

    compareBeforeURL = beforeURL;
    compareAfterURL = afterURL;

    compareBefore.src = beforeURL;
    compareAfter.src = afterURL;
    downloadResult.href = afterURL;

    compareSlider.value = 50;
    setComparePosition(50);

    compareAfter.onload = () => {
        if (compareAfter.naturalWidth && compareAfter.naturalHeight) {
            compare.style.aspectRatio =
                compareAfter.naturalWidth + " / " + compareAfter.naturalHeight;
        }
    };

    resultMessage.textContent = "";
    resultMessage.classList.remove("error");
    compareBlock.classList.remove("hidden");
    resultArea.classList.remove("hidden");
}


// Generate button click

generateBtn.addEventListener("click", async () => {

    const prompt = promptInput.value.trim();

    // Validate image

    if (!selectedImage) {
        alert("Please upload an image first.");
        return;
    }

    // Validate prompt

    if (!prompt) {
        alert("Please describe the changes you want.");
        return;
    }

    // Prepare data

    const formData = new FormData();

    formData.append("image", selectedImage);
    formData.append("prompt", prompt);


    const hadComparison = !compareBlock.classList.contains("hidden");

    try {

        // Loading state

        generateBtn.disabled = true;
        generateBtn.textContent = "Generating...";

        compareBlock.classList.add("hidden");
        resultMessage.classList.remove("error");
        resultMessage.textContent = "Your image is being edited by AI. Please wait...";
        resultArea.classList.remove("hidden");


        // Send request to FastAPI

        const response = await fetch(
            "https://hueharmonics-1.onrender.com/generate-image",
            {
                method: "POST",
                body: formData
            }
        );


        // Check response

        if (!response.ok) {

            let errorMessage = "Image generation failed.";

            try {
                const errorData = await response.json();
                errorMessage = errorData.detail || errorMessage;
            } catch {
                // Keep default error message
            }

            throw new Error(errorMessage);
        }


        // Receive generated image

        const imageBlob = await response.blob();

        const imageURL = URL.createObjectURL(imageBlob);
        const originalURL = URL.createObjectURL(selectedImage);

        showCompareResult(originalURL, imageURL);

    } catch (error) {

        console.error("Generation error:", error);

        resultMessage.classList.add("error");
        resultMessage.textContent = error.message;
        resultArea.classList.remove("hidden");

        if (hadComparison) {
            compareBlock.classList.remove("hidden");
        }

    } finally {

        // Restore button

        generateBtn.disabled = false;
        generateBtn.textContent = "✨ Generate";

    }

});
