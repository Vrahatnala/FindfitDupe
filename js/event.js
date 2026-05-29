// 1. IMPORT AREA
// Ambil kabel pusat dari config
import { auth, db } from "./firebase-config.js";

// Ambil asisten dari Google
import { 
    onAuthStateChanged, 
    signOut 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import { 
    doc, 
    getDoc, 
    updateDoc 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// 2. VARIABLE GLOBAL
let currentUid = null;
let currentUserData = null;

const events = [
    {
        id: 1,
        title: "Weekend Seluncur Es",
        date: "13 September 2026",
        description: "Nikmati sesi seluncur es bersama komunitas FindFit dan cari partner olahraga baru di akhir pekan.",
        image: "../assets/banner3.png"
    },
    {
        id: 2,
        title: "Bulu Tangkis Tengah Malam",
        date: "13 Desember 2026",
        description: "Main bulu tangkis bersama komunitas Banjarbaru dengan suasana malam yang santai dan menyenangkan.",
        image: "../assets/banner2.png"
    },
    {
        id: 3,
        title: "Fun Run Banjarmasin",
        date: "16 Desember 2026",
        description: "Lari santai bersama komunitas olahraga Banjarmasin di Siring Kota dengan suasana pagi yang sehat dan seru.",
        image: "../assets/banner1.png"
    }
];

// 3. CEK LOGIN
onAuthStateChanged(auth, async function(user) {
    if (!user) {
        window.location.href = '../index.html';
        return;
    }
    currentUid = user.uid;
    await loadUser();
    renderEvents();
});

// 4. AMBIL DATA USER
async function loadUser() {
    const userRef = doc(db, "users", currentUid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
        currentUserData = userSnap.data();
    } else {
        alert('User tidak ditemukan.');
        window.location.href = '../index.html';
    }
}

// 5. TAMPILKAN EVENT KE HTML
function renderEvents() {
    const container = document.getElementById('eventsContainer');
    if (!container) return;
    
    container.innerHTML = '';
    const joinedEvents = currentUserData.joinedEvents || [];

    events.forEach(function(event) {
        const isJoined = joinedEvents.includes(event.id);
        container.innerHTML += `
            <div class="event-card">
                <img src="${event.image}">
                <div class="event-info">
                    <div class="event-date">${event.date}</div>
                    <h2>${event.title}</h2>
                    <p>${event.description}</p>
                    <button 
                        class="join-btn" 
                        onclick="toggleEvent(${event.id})" 
                        style="background:${isJoined ? '#ef4444' : '#6C5CE7'}">
                        ${isJoined ? 'Batalkan Event' : 'Gabung Event'}
                    </button>
                </div>
            </div>`;
    });

    const loadingElem = document.getElementById('loading');
    if (loadingElem) loadingElem.style.display = 'none';
}

// 6. FUNGSI GABUNG/BATAL EVENT (Global)
window.toggleEvent = async function(eventId) {
    const userRef = doc(db, "users", currentUid);
    let joinedEvents = currentUserData.joinedEvents || [];
    const alreadyJoined = joinedEvents.includes(eventId);

    if (alreadyJoined) {
        joinedEvents = joinedEvents.filter(id => id !== eventId);
    } else {
        joinedEvents.push(eventId);
    }

    try {
        await updateDoc(userRef, {
            joinedEvents: joinedEvents,
            eventsJoined: joinedEvents.length,
            updatedAt: Date.now()
        });

        currentUserData.joinedEvents = joinedEvents;
        currentUserData.eventsJoined = joinedEvents.length;
        renderEvents();

        if (alreadyJoined) {
            alert('Kamu membatalkan event 😭');
        } else {
            alert('Berhasil gabung event 🔥');
        }
    } catch (error) {
        console.error(error);
        alert("Gagal update event: " + error.message);
    }
}

// 7. LOGOUT (Global)
window.logout = async function() {
    await signOut(auth);
    localStorage.removeItem('currentUser');
    window.location.href = '../index.html';
}