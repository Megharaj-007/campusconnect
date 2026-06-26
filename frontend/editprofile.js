const userId = localStorage.getItem("userId");

async function loadProfile() {

    const response = await fetch(
        `http://localhost:5000/api/users/profile/${userId}`
    );

    const user = await response.json();

    document.getElementById("name").value = user.name;
    document.getElementById("branch").value = user.branch || "";
    document.getElementById("semester").value = user.semester || "";
    document.getElementById("phone").value = user.phone || "";
    document.getElementById("bio").value = user.bio || "";

}

async function updateProfile() {

    const data = {

        name: document.getElementById("name").value,
        branch: document.getElementById("branch").value,
        semester: document.getElementById("semester").value,
        phone: document.getElementById("phone").value,
        bio: document.getElementById("bio").value

    };

    const response = await fetch(
        `http://localhost:5000/api/users/profile/${userId}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        }
    );

    const result = await response.json();

    alert(result.message);

    window.location.href = "dashboard.html";

}
async function uploadImage() {

    const file = document.getElementById("profileImage").files[0];

    if (!file) {

        alert("Please choose an image.");

        return;
    }

    const formData = new FormData();

    formData.append("profile", file);

    const response = await fetch(
        `http://localhost:5000/api/users/upload/${userId}`,
        {
            method: "POST",
            body: formData
        }
    );

    const result = await response.json();

    alert(result.message);

}
loadProfile();