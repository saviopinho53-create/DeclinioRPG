// =============================================================================
// FIREBASE MODULE (AUTH + CLOUD FIRESTORE WITH DEBOUNCE & REALTIME SYNC)
// =============================================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  deleteDoc,
  collection,
  getDocs,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyByDbb84xMY1EoHzWimbXpOoHxLRxHdIOU",
  authDomain: "declinio-rpg.firebaseapp.com",
  projectId: "declinio-rpg",
  storageBucket: "declinio-rpg.firebasestorage.app",
  messagingSenderId: "227715429031",
  appId: "1:227715429031:web:25d8d1edc8a40a50ec2182"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// Debounce timers per survivor ID to prevent firing Firestore writes on every keystroke
const pendingSaves = new Map();
let activeUnsubscribe = null;

getRedirectResult(auth).catch((err) => {
  console.error("Redirect auth error:", err);
});

export function initFirebaseAuth({ onUserChange, onStatusChange, onCloudSnapshot, onToast }) {
  const setStatus = (msg) => {
    if (typeof onStatusChange === "function") onStatusChange(msg);
  };

  const notify = (msg) => {
    if (typeof onToast === "function") onToast(msg);
  };

  async function saveSurvivorImmediate(uid, survivorObj) {
    if (!uid || !survivorObj || !survivorObj.id) return;
    try {
      setStatus("↻ Salvando na nuvem...");
      const ref = doc(db, "users", uid, "survivors", survivorObj.id);
      // Overwrite full document cleanly so removed fields/items don't linger via merge
      await setDoc(ref, JSON.parse(JSON.stringify(survivorObj)));
      setStatus("☁ Sincronizado com a nuvem");
    } catch (err) {
      console.error("Firestore save error:", err);
      setStatus("⚠ Erro ao sincronizar");
    }
  }

  function scheduleCloudSave(uid, survivorObj, delayMs = 950) {
    if (!uid || !survivorObj || !survivorObj.id) return;
    const id = survivorObj.id;
    const snapshotCopy = JSON.parse(JSON.stringify(survivorObj));

    if (pendingSaves.has(id)) {
      clearTimeout(pendingSaves.get(id));
    }

    setStatus("⋯ Alterações pendentes...");
    const timer = setTimeout(() => {
      pendingSaves.delete(id);
      saveSurvivorImmediate(uid, snapshotCopy);
    }, delayMs);

    pendingSaves.set(id, timer);
  }

  async function deleteSurvivorFromCloud(uid, survivorId) {
    if (!uid || !survivorId) return;
    if (pendingSaves.has(survivorId)) {
      clearTimeout(pendingSaves.get(survivorId));
      pendingSaves.delete(survivorId);
    }
    try {
      setStatus("↻ Removendo da nuvem...");
      const ref = doc(db, "users", uid, "survivors", survivorId);
      await deleteDoc(ref);
      setStatus("☁ Sincronizado com a nuvem");
    } catch (err) {
      console.error("Firestore delete error:", err);
      setStatus("⚠ Erro ao remover");
    }
  }

  async function pullAndMergeSurvivors(uid, localLibrary, deletedIds = [], notifyUser = false) {
    if (!uid) return localLibrary;
    try {
      setStatus("↻ Sincronizando...");
      const colRef = collection(db, "users", uid, "survivors");
      const snap = await getDocs(colRef);
      const deletedSet = new Set(deletedIds || []);

      const cloudMap = new Map();
      snap.forEach((docSnap) => {
        const data = docSnap.data();
        if (data && data.id) {
          if (deletedSet.has(data.id)) {
            deleteDoc(doc(db, "users", uid, "survivors", data.id)).catch(() => {});
          } else {
            cloudMap.set(data.id, data);
          }
        }
      });

      const localToUpload = [];
      (localLibrary || []).forEach((localChar) => {
        if (!localChar || !localChar.id || deletedSet.has(localChar.id)) return;
        const cloudChar = cloudMap.get(localChar.id);
        if (!cloudChar) {
          cloudMap.set(localChar.id, localChar);
          localToUpload.push(localChar);
        } else {
          const localTs = localChar.updatedTimestamp || 0;
          const cloudTs = cloudChar.updatedTimestamp || 0;
          if (localTs > cloudTs) {
            cloudMap.set(localChar.id, localChar);
            localToUpload.push(localChar);
          }
        }
      });

      for (const item of localToUpload) {
        await setDoc(doc(db, "users", uid, "survivors", item.id), JSON.parse(JSON.stringify(item)));
      }

      const merged = Array.from(cloudMap.values()).sort(
        (a, b) => (b.updatedTimestamp || 0) - (a.updatedTimestamp || 0)
      );

      setStatus("☁ Sincronizado com a nuvem");
      if (notifyUser) {
        notify(`Biblioteca sincronizada (${merged.length} sobrevivente(s))!`);
      }
      return merged;
    } catch (err) {
      console.error("Firestore pull error:", err);
      setStatus("⚠ Erro de permissão/rede");
      notify("Erro ao carregar dados do Firestore. Verifique as Regras publicadas.");
      return localLibrary;
    }
  }

  function startRealtimeSync(uid) {
    stopRealtimeSync();
    if (!uid) return;
    const colRef = collection(db, "users", uid, "survivors");
    activeUnsubscribe = onSnapshot(
      colRef,
      (snap) => {
        const docs = [];
        snap.forEach((d) => {
          const data = d.data();
          if (data && data.id) docs.push(data);
        });
        if (typeof onCloudSnapshot === "function") {
          onCloudSnapshot(docs, snap.metadata.hasPendingWrites);
        }
      },
      (err) => {
        console.error("Firestore realtime listener error:", err);
      }
    );
  }

  function stopRealtimeSync() {
    if (typeof activeUnsubscribe === "function") {
      activeUnsubscribe();
      activeUnsubscribe = null;
    }
  }

  const cloudAPI = {
    login: async () => {
      try {
        await signInWithPopup(auth, provider);
      } catch (err) {
        if (err.code === "auth/popup-blocked" || err.code === "auth/cancelled-popup-request") {
          await signInWithRedirect(auth, provider);
        } else {
          console.error("Google login error:", err);
          notify("Não foi possível entrar com Google. Verifique se o domínio está autorizado no Firebase.");
        }
      }
    },
    logout: async () => {
      try {
        stopRealtimeSync();
        await signOut(auth);
        notify("Você saiu da conta Google. Modo local ativo.");
      } catch (err) {
        console.error("Logout error:", err);
      }
    },
    saveSurvivor: scheduleCloudSave,
    saveSurvivorImmediate,
    deleteSurvivor: deleteSurvivorFromCloud,
    pullAll: pullAndMergeSurvivors,
    startRealtimeSync,
    stopRealtimeSync
  };

  onAuthStateChanged(auth, async (user) => {
    if (typeof onUserChange === "function") {
      await onUserChange(user, cloudAPI);
    }
  });

  return cloudAPI;
}
