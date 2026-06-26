const userId = localStorage.getItem("userId");

async function loadProfile() {

    const response = await fetch(
        `http://localhost:5000/api/users/profile/${userId}`
    );

    const user = await response.json();

    document.getElementById("name").innerHTML = user.name;
    document.getElementById("email").innerHTML = user.email;
    document.getElementById("branch").innerHTML = user.branch || "";
    document.getElementById("semester").innerHTML = user.semester || "";
    document.getElementById("phone").innerHTML = user.phone || "";
    document.getElementById("bio").innerHTML = user.bio || "";

    if (user.profile_pic) {

        document.getElementById("profilePic").src =
            `http://localhost:5000/uploads/${user.profile_pic}`;

    } else {

        document.getElementById("profilePic").src =
            "https://via.placeholder.com/150";

    }

}

loadProfile();