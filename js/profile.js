import { auth, db } from "./firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  doc,
  getDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let currentUid = null;
let currentUserData = null;
let newPhoto = null;

onAuthStateChanged(auth, async function(user) {
  if (!user) {
    window.location.href = '../index.html';
    return;
  }
  currentUid = user.uid;
  localStorage.setItem('currentUser', user.uid);
  await loadProfile();
});

async function loadProfile() {
  const loading     = document.getElementById('loading');
  const pageContent = document.getElementById('pageContent');

  try {
    const userSnap = await getDoc(doc(db, "users", currentUid));

    if (!userSnap.exists()) {
      alert('Data profil belum ditemukan.');
      window.location.href = '../index.html';
      return;
    }

    currentUserData = userSnap.data();

    const photo  = currentUserData.photo  || '../assets/logobulat.png';
    const name   = currentUserData.name   || 'User FindFit';
    const sport  = currentUserData.sport  || 'Olahraga';
    const city   = currentUserData.city   || 'Kota';
    const bio    = currentUserData.bio    || 'Belum ada bio.';
    const isPro  = currentUserData.isPro  === true;

    document.getElementById('profilePhoto').src       = photo;
    document.getElementById('profileName').innerText  = name;
    document.getElementById('profileSport').innerText = sport;
    document.getElementById('profileCity').innerText  = city;
    document.getElementById('profileBio').innerText   = bio;
    document.getElementById('sportBadge').innerText   = sport;
    document.getElementById('cityBadge').innerText    = city;
    document.getElementById('memberBadge').innerText  = isPro ? 'Pro Member' : 'Free Member';
    document.getElementById('memberStatus').innerText = isPro ? 'Pro' : 'Free';
    document.getElementById('eventCount').innerText   = currentUserData.eventsJoined || 0;
    document.getElementById('matchCount').innerText   = currentUserData.matchCount   || 0;

    document.getElementById('editName').value  = name;
    document.getElementById('editCity').value  = city;
    document.getElementById('editSport').value = sport;
    document.getElementById('editBio').value   = bio;
    document.getElementById('previewPhoto').src = photo;

    newPhoto = photo;

    loading.style.display     = 'none';
    pageContent.style.display = 'block';

  } catch (error) {
    console.log(error);
    loading.innerText = 'Gagal memuat profil T-T';
  }
}

// Modal
window.openEditModal = function () {
  document.getElementById('editModal').style.display = 'flex';
};

window.closeEditModal = function () {
  document.getElementById('editModal').style.display = 'none';
};

// Priview Profile
document.getElementById('editPhoto')
  .addEventListener('change', function () {
    const file = this.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function (e) {
        newPhoto = e.target.result;
        document.getElementById('previewPhoto').src = newPhoto;
      };
      reader.readAsDataURL(file);
    }
  });

// Save Profile
window.saveProfile = async function () {
  const name  = document.getElementById('editName').value.trim();
  const city  = document.getElementById('editCity').value;
  const sport = document.getElementById('editSport').value;
  const bio   = document.getElementById('editBio').value.trim();

  if (!name || !city || !sport) {
    alert('Nama, kota, dan olahraga wajib diisi.');
    return;
  }

  try {
    await updateDoc(doc(db, "users", currentUid), {
      name, city, sport, bio,
      photo: newPhoto,
      updatedAt: Date.now()
    });

    alert('Profil berhasil diperbarui 🔥');
    closeEditModal();
    await loadProfile();

  } catch (error) {
    alert('Gagal menyimpan profil: ' + error.message);
  }
};

// Logout
window.logout = async function () {
  await signOut(auth);
  localStorage.removeItem('currentUser');
  window.location.href = '../index.html';
};