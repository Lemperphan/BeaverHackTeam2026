import { db, auth } from "../Firebase/firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.12.0/firebase-auth.js";

import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/12.12.0/firebase-firestore.js";

const SESSION_TIMEOUT_MS = 20 * 60 * 1000; 
let logoutTimer; 

onAuthStateChanged(auth, async (user) => {
    // Đổi JS để tìm nút Sign In mới
    const signInBtn = document.getElementById('sign-in-btn');
    const emailDisplay = document.getElementById('user-email-display');
    const userProfile = document.getElementById('user-profile');
    
    if (user) {
        // --- 1. TRẠNG THÁI ĐÃ ĐĂNG NHẬP ---
        if (signInBtn) signInBtn.style.setProperty('display', 'none', 'important');
        if (emailDisplay) emailDisplay.style.setProperty('display', 'inline-block', 'important');
        if (userProfile) userProfile.style.setProperty('display', 'block', 'important');

        const userEmail = user.email;
        if (emailDisplay) {
            emailDisplay.textContent = userEmail;
        }
        console.log("Đã đăng nhập:", userEmail);
        await loadUserHealthData(user);
            

       
        let sessionStartTime = localStorage.getItem('sessionStartTime');
        if (!sessionStartTime) {
            sessionStartTime = Date.now();
            localStorage.setItem('sessionStartTime', sessionStartTime);
        }

        const elapsedTime = Date.now() - parseInt(sessionStartTime);
        const remainingTime = SESSION_TIMEOUT_MS - elapsedTime;

        if (remainingTime <= 0) {
            forceLogout();
        } else {
            if (logoutTimer) clearTimeout(logoutTimer);
            logoutTimer = setTimeout(() => {
                forceLogout();
            }, remainingTime);
            
            console.log(`Phiên đăng nhập còn lại: ${Math.floor(remainingTime / 60000)} phút.`);
        }

    } else {
        // --- 3. TRẠNG THÁI CHƯA ĐĂNG NHẬP (HOẶC ĐÃ ĐĂNG XUẤT) ---
        // Hiện lại nút Sign In
        if (signInBtn) signInBtn.style.setProperty('display', 'inline-block', 'important');
        if (emailDisplay) emailDisplay.style.setProperty('display', 'none', 'important');
        if (userProfile) userProfile.style.setProperty('display', 'none', 'important');

        localStorage.removeItem('sessionStartTime');
        if (logoutTimer) clearTimeout(logoutTimer);
    }
});

function forceLogout() {
    signOut(auth).then(() => {
        alert("Your login session has expired");
        window.location.assign("../Login and SignUp/login.html");
    }).catch((error) => {
        console.error("Lỗi tự động đăng xuất:", error);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            signOut(auth).then(() => {
                alert("You're sign out");
            }).catch(console.error);
        });
    }

    init(); // gọi init ở đây luôn
});


async function init() {
  await customElements.whenDefined('gmp-map');

  const map = document.querySelector('gmp-map');
  const marker = document.querySelector('gmp-advanced-marker');
  const placePicker = document.querySelector('gmpx-place-picker');
  const infowindow = new google.maps.InfoWindow();

  map.innerMap.setOptions({
    mapTypeControl: false
  });

  placePicker.addEventListener('gmpx-placechange', () => {
    const place = placePicker.value;

    if (!place.location) {
      window.alert(
        "No details available for input: '" + place.name + "'"
      );
      infowindow.close();
      marker.position = null;
      return;
    }

    if (place.viewport) {
      map.innerMap.fitBounds(place.viewport);
    } else {
      map.center = place.location;
      map.zoom = 17;
    }

    marker.position = place.location;
    infowindow.setContent(
  `<strong>${place.displayName}</strong><br>
   <span>${place.formattedAddress}</span>`
);
    infowindow.open(map.innerMap, marker);
  });
}
const user_data = {
  age: 30,
  asthma_severity: 0,
  allergy: "none",
  heart_condition: "none"
};

window.user_data = user_data;

document.addEventListener('DOMContentLoaded', init);

async function loadUserHealthData(user) {
  if (!user) {
    console.log("No user logged in. Using default user_data:", user_data);
    return user_data;
  }

  try {
    const uid = user.uid;
    const docRef = doc(db, "health_records", uid);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      console.log("No health record found. Using default user_data:", user_data);
      return user_data;
    }

    const record = docSnap.data();
    console.log("Health record from Firebase:", record);

    Object.assign(user_data, {
      age: record.age ?? 30,
      asthma_severity: Number(record.severity ?? 0),
      allergy: Array.isArray(record.allergies) && record.allergies.length > 0
        ? record.allergies.join(", ")
        : "none",
      heart_condition: record.heartDisease ?? "none"
    });

    window.user_data = user_data;

    console.log("Final user_data for backend:", user_data);
    return user_data;

  } catch (error) {
    console.error("Failed to load health data:", error);
    return user_data;
  }
}
let userDataReady = new Promise((resolve) => {
  onAuthStateChanged(auth, async (user) => {
    const data = await loadUserHealthData(user);
    resolve(data);
  });
});

window.userDataReady = userDataReady;
