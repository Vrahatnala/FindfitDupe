// 1. IMPORT AREA
// Hubungkan ke kabel pusat
import { auth, db } from "./firebase-config.js";

// Ambil asisten login & database dari Google
import { 
    onAuthStateChanged, 
    signOut 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import { 
    collection, 
    getDocs 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// 2. VARIABLE GLOBAL
let allFriends = [];
let currentUid = null;

// 3. CEK LOGIN
onAuthStateChanged(auth, async function(user) {
    if (!user) {
        window.location.href = '../index.html';
        return;
    }
    currentUid = user.uid;
    localStorage.setItem('currentUser', user.uid);
    await loadFriends();
});

// 4. FUNGSI AMBIL DAFTAR TEMAN
async function loadFriends() {
    const loading = document.getElementById('loading');
    const friendsGrid = document.getElementById('friendsGrid');
    
    if (loading) loading.style.display = 'block';
    if (friendsGrid) friendsGrid.innerHTML = '';
    
    allFriends = [];

    try {
        const usersRef = collection(db, "users");
        const snapshot = await getDocs(usersRef);
        
        snapshot.forEach(function(docItem) {
            const userData = docItem.data();
            // Jangan tampilkan diri sendiri di daftar teman
            if (userData.uid !== currentUid) {
                allFriends.push(userData);
            }
        });
        
        if (loading) loading.style.display = 'none';
        renderFriends(allFriends);
    } catch (error) {
        if (loading) loading.innerText = 'Gagal memuat data teman';
        console.error("Error loading friends:", error);
    }
}

// 5. TAMPILKAN KE HTML
function renderFriends(friends) {
    const friendsGrid = document.getElementById('friendsGrid');
    if (!friendsGrid) return;
    
    friendsGrid.innerHTML = '';

    if (friends.length === 0) {
        friendsGrid.innerHTML = `
            <div class="friend-card">
                <div class="friend-info">
                    <h3>Belum ada teman ditemukan</h3>
                    <p>Coba ubah filter pencarian atau tunggu user lain daftar.</p>
                </div>
            </div>`;
        return;
    }

    friends.forEach(function(friend) {
        const photo = friend.photo || '../assets/logobulat.png';
        const name = friend.name || 'User FindFit';
        const city = friend.city || 'Kota belum diisi';
        const sport = friend.sport || 'Olahraga belum diisi';
        const bio = friend.bio || 'Siap mencari partner olahraga baru.';

        friendsGrid.innerHTML += `
            <div class="friend-card">
                <img src="${photo}" alt="${name}">
                <div class="friend-info">
                    <h3>${name}</h3>
                    <p>${city} • ${sport}</p>
                    <p>${bio}</p>
                    <div class="tag">${sport}</div>
                    <div class="tag">${city}</div>
                    <button class="connect-btn" onclick="connectFriend('${friend.uid}', '${name}')">
                        Hubungkan
                    </button>
                </div>
            </div>`;
    });
}

// 6. FUNGSI FILTER (Global)
window.filterFriends = function() {
    const searchInput = document.getElementById('searchInput');
    const sportFilter = document.getElementById('sportFilter');
    const cityFilter = document.getElementById('cityFilter');

    if (!searchInput || !sportFilter || !cityFilter) return;

    const keyword = searchInput.value.toLowerCase();
    const sport = sportFilter.value;
    const city = cityFilter.value;

    const filtered = allFriends.filter(function(friend) {
        const friendName = (friend.name || '').toLowerCase();
        const friendSport = friend.sport || '';
        const friendCity = friend.city || '';

        const matchKeyword = friendName.includes(keyword);
        const matchSport = sport === '' || friendSport === sport;
        const matchCity = city === '' || friendCity === city;

        return matchKeyword && matchSport && matchCity;
    });

    renderFriends(filtered);
}

// 7. HUBUNGKAN TEMAN (Global)
window.connectFriend = function(friendUid, friendName) {
    alert('Request pertemanan ke ' + friendName + ' akan kita aktifkan di step berikutnya 🔥');
}

// 8. LOGOUT (Global)
window.logout = async function() {
    try {
        await signOut(auth);
        localStorage.removeItem('currentUser');
        window.location.href = '../index.html';
    } catch (error) {
        console.error("Logout Error:", error);
    }
}