// 1. IMPORT AREA
// Ambil kabel pusat dari config
import { auth } from "./firebase-config.js";

// Ambil asisten logout dari Google
import { signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// 2. FUNGSI MODAL PEMBAYARAN (Global)
window.openPayment = function(plan, price) {
    const modal = document.getElementById('paymentModal');
    const title = document.getElementById('paymentTitle');
    const priceElem = document.getElementById('paymentPrice');

    if (modal && title && priceElem) {
        modal.style.display = 'flex';
        title.innerText = plan;
        priceElem.innerText = price;
    }
}

window.closePayment = function() {
    const modal = document.getElementById('paymentModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

window.confirmPayment = function() {
    // Di sini nanti bisa ditambahkan logika integrasi Payment Gateway
    alert('Pembayaran berhasil! Status Pro Anda akan segera aktif 🔥');
    closePayment();
}

// 3. FUNGSI LOGOUT (Global & Firebase Connected)
window.logout = async function() {
    try {
        // Melakukan logout resmi dari Firebase
        await signOut(auth);
        
        // Membersihkan data lokal
        localStorage.removeItem('currentUser');
        
        // Pindah ke halaman utama
        window.location.href = '../index.html';
    } catch (error) {
        console.error("Gagal Logout:", error);
        // Tetap pindah halaman jika terjadi error demi keamanan
        window.location.href = '../index.html';
    }
}