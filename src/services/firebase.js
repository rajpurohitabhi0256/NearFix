// ═══════════════════════════════════════════════════════════════════════════════
// FIREBASE CONFIG — YAHAN APNA CONFIG DAALO
// Firebase Console → Project Settings → Your Apps → Web App → Copy your config
// ═══════════════════════════════════════════════════════════════════════════════
import { initializeApp } from 'firebase/app'
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth'
import {
  getFirestore,
  collection, doc, addDoc, updateDoc, deleteDoc,
  getDocs, getDoc, query, where, orderBy,
  serverTimestamp, onSnapshot,
} from 'firebase/firestore'

const firebaseConfig = {
  apiKey:            "AIzaSyAjUwPaMIR-l0bY-SmeC70DoYj6biQRP-A",
  authDomain:        "samio-8cd77.firebaseapp.com",
  projectId:         "samio-8cd77",
  storageBucket:     "samio-8cd77.firebasestorage.app",
  messagingSenderId: "673928876443",
  appId:             "1:673928876443:web:8e21e1715ab04b0f30d13e",
}

// ─── Initialize ───────────────────────────────────────────────────────────────
let _app  = null
let _auth = null
let _db   = null

try {
  _app  = initializeApp(firebaseConfig)
  _auth = getAuth(_app)
  _db   = getFirestore(_app)
} catch (e) {
  console.warn('[Firebase] Not initialized — replace firebaseConfig in firebase.js')
}

export const auth = _auth
export const db   = _db

// ─── Auth functions ───────────────────────────────────────────────────────────

export const signInWithEmail = (email, password) => {
  if (!_auth) throw new Error('Firebase is not configured.')
  return signInWithEmailAndPassword(_auth, email, password)
}

export const logOut = () => {
  if (!_auth) return Promise.resolve()
  return signOut(_auth)
}

export const onAuthChange = (callback) => {
  if (!_auth) {
    setTimeout(() => callback(null), 0)
    return () => {}
  }
  return onAuthStateChanged(_auth, callback)
}

// ─── User Profile ─────────────────────────────────────────────────────────────

export const createUserProfile = async (uid, data) => {
  if (!_db) return
  const ref = doc(_db, 'users', uid)
  try {
    await updateDoc(ref, { ...data, updatedAt: serverTimestamp() })
  } catch {
    const { setDoc } = await import('firebase/firestore')
    await setDoc(ref, { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  }
}

// ─── Clients ──────────────────────────────────────────────────────────────────

export const addClient = (uid, data) => {
  if (!_db) throw new Error('Firebase not configured')
  return addDoc(collection(_db, 'clients'), {
    ...data, uid, status: data.status || 'active',
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  })
}

export const updateClient = (id, data) => {
  if (!_db) throw new Error('Firebase not configured')
  return updateDoc(doc(_db, 'clients', id), { ...data, updatedAt: serverTimestamp() })
}

export const deleteClient = (id) => {
  if (!_db) throw new Error('Firebase not configured')
  return deleteDoc(doc(_db, 'clients', id))
}

export const getClients = async (uid) => {
  if (!_db) return []
  try {
    const snap = await getDocs(
      query(collection(_db, 'clients'), where('uid', '==', uid), orderBy('createdAt', 'desc'))
    )
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  } catch { return [] }
}

export const subscribeClients = (uid, cb) => {
  if (!_db) return () => {}
  const q = query(collection(_db, 'clients'), where('uid', '==', uid), orderBy('createdAt', 'desc'))
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), () => cb([]))
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export const getDashboardStats = async (uid) => {
  if (!_db) return null
  try {
    const ref  = doc(_db, 'stats', uid)
    const snap = await getDoc(ref)
    if (snap.exists()) return snap.data()
    const seed = {
      totalRevenue: 0, totalClients: 0, activeProjects: 0, pendingTasks: 0,
      revenueHistory: [],
      trafficSources: [],
      recentActivity: [],
    }
    const { setDoc } = await import('firebase/firestore')
    await setDoc(ref, seed)
    return seed
  } catch { return null }
}

// ─── Provider Verification ────────────────────────────────────────────────────

export const seedProviders = async () => {
  if (!_db) throw new Error('Firebase not configured')
  const sample = [
    { name: 'Dr. Arjun Mehta',      serviceType: 'General Physician', location: 'Mumbai, MH',    phone: '+91-9820000001', email: 'arjun@clinic.in',   registrationDate: '2026-03-10' },
    { name: 'Riya Sharma Dental',   serviceType: 'Dentist',           location: 'Delhi, DL',     phone: '+91-9810000002', email: 'riya@dental.in',    registrationDate: '2026-03-14' },
    { name: 'Sunita Physio Center', serviceType: 'Physiotherapy',     location: 'Bengaluru, KA', phone: '+91-9900000003', email: 'sunita@physio.in',  registrationDate: '2026-03-18' },
  ]
  for (const p of sample) {
    await addDoc(collection(_db, 'providers'), {
      ...p, status: 'pending', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    })
  }
}

export const subscribePendingProviders = (cb) => {
  if (!_db) return () => {}
  const q = query(
    collection(_db, 'providers'),
    where('status', '==', 'pending'),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), () => cb([]))
}

export const getAllProviders = async () => {
  if (!_db) return []
  try {
    const snap = await getDocs(query(collection(_db, 'providers'), orderBy('createdAt', 'desc')))
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  } catch { return [] }
}

export const approveProvider = (id) => {
  if (!_db) throw new Error('Firebase not configured')
  return updateDoc(doc(_db, 'providers', id), {
    status: 'active', approvedAt: serverTimestamp(), updatedAt: serverTimestamp(),
  })
}

export const rejectProvider = (id, reason = '') => {
  if (!_db) throw new Error('Firebase not configured')
  return updateDoc(doc(_db, 'providers', id), {
    status: 'rejected', rejectedAt: serverTimestamp(), updatedAt: serverTimestamp(),
    ...(reason ? { rejectionReason: reason } : {}),
  })
}

// ─── BOOKINGS (from NEARFIX frontend → Firestore) ────────────────────────────

/** Real-time listener for ALL bookings (admin sees everything) */
export const subscribeAllBookings = (cb) => {
  if (!_db) return () => {}
  const q = query(collection(_db, 'bookings'), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (err) => { console.error('[subscribeAllBookings]', err); cb([]) }
  )
}

/** Accept a booking → status: 'accepted' */
export const acceptBooking = (id) => {
  if (!_db) throw new Error('Firebase not configured')
  return updateDoc(doc(_db, 'bookings', id), {
    status: 'accepted',
    acceptedAt: serverTimestamp(),
    updatedAt:  serverTimestamp(),
  })
}

/** Reject a booking → status: 'rejected' */
export const rejectBooking = (id, reason = '') => {
  if (!_db) throw new Error('Firebase not configured')
  return updateDoc(doc(_db, 'bookings', id), {
    status: 'rejected',
    rejectedAt: serverTimestamp(),
    updatedAt:  serverTimestamp(),
    ...(reason ? { rejectionReason: reason } : {}),
  })
}

export { serverTimestamp, collection, doc, getDocs, query, where, orderBy }
