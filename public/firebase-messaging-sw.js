/**
 * Firebase Cloud Messaging Service Worker
 * * ไฟล์นี้ต้องวางไว้ที่ Root Directory ของโปรเจกต์ (เช่น /public/firebase-messaging-sw.js)
 * เพื่อให้เบราว์เซอร์สามารถลงทะเบียน Service Worker ได้ถูกต้องตาม Scope
 */

// นำเข้า Firebase SDK (เวอร์ชัน Compat เพื่อความเสถียรใน Service Worker)
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

// กำหนดค่า Firebase Configuration (ต้องตรงกับใน index.html)
const firebaseConfig = {
  apiKey: "AIzaSyCule8j_WFbAlznHi8TkenA-NCCeBtSyrw",
  authDomain: "kbbb-5676b.firebaseapp.com",
  projectId: "kbbb-5676b",
  storageBucket: "kbbb-5676b.firebasestorage.app",
  messagingSenderId: "252965638517",
  appId: "1:252965638517:web:51be5fb87dea64fe5a433c"
};

// ตรวจสอบว่า Firebase ยังไม่ถูก Initialize
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const messaging = firebase.messaging();

/**
 * จัดการข้อความเมื่อแอปทำงานในพื้นหลัง (Background Messaging)
 * จะทำงานเมื่อผู้ใช้ไม่ได้เปิดหน้าเว็บทิ้งไว้ หรือย่อหน้าต่างลง
 */
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] ได้รับข้อความในพื้นหลัง:', payload);
  
  const notificationTitle = payload.notification?.title || 'ข้อความใหม่';
  const notificationOptions = {
    body: payload.notification?.body || 'คุณได้รับข้อมูลใหม่จากระบบ',
    icon: '/firebase-logo.png', // มั่นใจว่ามีไฟล์ icon อยู่ที่รูทของโปรเจกต์
    badge: '/badge-icon.png',    // ไอคอนขนาดเล็กบนแถบสถานะ (Android)
    tag: 'fcm-notification',    // ป้องกันการแสดงแจ้งเตือนซ้ำซ้อน
    renotify: true,
    data: {
      // ส่ง URL ไปยังหน้าที่จะเปิดเมื่อคลิก (ถ้ามีส่งมาจาก Data Payload)
      url: payload.data?.url || self.location.origin 
    }
  };

  return self.registration.showNotification(notificationTitle, notificationOptions);
});

/**
 * จัดการเหตุการณ์เมื่อผู้ใช้คลิกที่การแจ้งเตือน
 */
self.addEventListener('notificationclick', (event) => {
  event.notification.close(); // ปิดแถบการแจ้งเตือนทันทีที่คลิก

  const urlToOpen = event.notification.data.url;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // 1. ตรวจสอบว่ามีหน้าเว็บเปิดไว้อยู่แล้วหรือไม่
      for (let i = 0; i < windowClients.length; i++) {
        let client = windowClients[i];
        // ถ้าเจอหน้าเว็บที่เปิด URL เดียวกัน ให้ Focus ไปที่หน้านั้น
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }
      // 2. ถ้าไม่พบหน้าเว็บที่เปิดอยู่ ให้เปิดหน้าต่างใหม่ไปยัง URL นั้น
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});

// ติดตั้ง Service Worker ทันทีเมื่อมีการอัปเดต
self.addEventListener('install', () => {
  self.skipWaiting();
});