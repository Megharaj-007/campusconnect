async function loginUser() {

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const response = await fetch(
        "http://localhost:5000/api/users/login",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        }
    );

    const data = await response.json();

    // if (response.ok) {

    //     localStorage.setItem("userName", data.user.name);

    //     console.log("Saved:", localStorage.getItem("userName"));

    //     // Wait a moment before redirecting
    //     setTimeout(() => {
    //         window.location.href = "dashboard.html";
    //     }, 500);

    // }
//     if (response.ok) {

//     localStorage.setItem("userId", data.user.id);
//     localStorage.setItem("userName", data.user.name);

//     window.location.href = "dashboard.html";

// } 
if (response.ok) {

    localStorage.setItem("userId", data.user.id);
    localStorage.setItem("userName", data.user.name);

    console.log("User ID:", data.user.id);

    setTimeout(() => {
        window.location.href = "dashboard.html";
    }, 500);

}else {

        alert(data.message);
    }
}