import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let currentUserData = null;

// Ambil data user
onAuthStateChanged(auth, async (user) => {
    if (user) {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
            currentUserData = userSnap.data();
        }
    } else {
        window.location.href = '../index.html';
    }
});

// FUNGSI KIRIM PESAN (Balik ke versi simpel)
window.sendMessage = function() {
    const input = document.getElementById('messageInput');
    const container = document.getElementById('messages');
    const text = input.value.trim();

    if (text === "") return;

    // Pakai data Pinterest kamu langsung sebagai cadangan tetap
    const myName = (currentUserData && currentUserData.name) ? currentUserData.name : "ra(Zaks)";
    const myPhoto = (currentUserData && currentUserData.photo) ? currentUserData.photo : "https://i.pinimg.com/736x/68/0e/72/680e72fa8f2aee7e8e4efcce0a4c9c1d.jpg";

    const wrapper = document.createElement('div');
    wrapper.className = "message-wrapper me"; 
    wrapper.innerHTML = `
        <div class="msg-content">
            <span class="msg-name" style="display:block; font-size:11px; font-weight:700; color:#6C5CE7; text-align:right;">${myName}</span>
            <div class="message me">${text}</div>
        </div>
        <img src="${myPhoto}" class="chat-avatar-img" style="width:35px; height:35px; border-radius:50%; margin-left:10px;">
    `;

    container.appendChild(wrapper);
    input.value = ""; 
    container.scrollTop = container.scrollHeight;
}

// FUNGSI ENTER
window.handleKeyPress = function(e) {
    if (e.key === 'Enter') {
        window.sendMessage();
    }
}

// FUNGSI LOGOUT
window.logout = async function() {
    await signOut(auth);
    window.location.href = '../index.html';
}