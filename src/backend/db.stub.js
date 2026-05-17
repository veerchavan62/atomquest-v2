/**
 * GoalQuest Portal — Database Abstraction Layer
 * Swap STATE.backendMode to activate the correct backend.
 *
 * Supported: 'local' | 'supabase' | 'firebase' | 'appwrite'
 */

// ── Supabase ─────────────────────────────────────────────────────────────────
// import { createClient } from '@supabase/supabase-js'
// const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)

// ── Firebase ──────────────────────────────────────────────────────────────────
// import { initializeApp } from 'firebase/app'
// import { getFirestore, doc, setDoc, collection, getDocs, onSnapshot } from 'firebase/firestore'
// const fbApp = initializeApp({ apiKey, authDomain, projectId, ... })
// const firestore = getFirestore(fbApp)

// ── Appwrite ──────────────────────────────────────────────────────────────────
// import { Client, Databases } from 'appwrite'
// const appwriteClient = new Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID)
// const databases = new Databases(appwriteClient)
// const DB_ID = 'goalquest'

const DB = {
  mode: 'local', // change to 'supabase' | 'firebase' | 'appwrite'

  async save(table, id, data) {
    if (this.mode === 'local') return
    if (this.mode === 'supabase') {
      // const { error } = await supabase.from(table).upsert({ id, ...data })
      // if (error) console.error('[Supabase] save error', error)
      console.log(`[Supabase] WRITE ${table}/${id}`)
    }
    if (this.mode === 'firebase') {
      // await setDoc(doc(firestore, table, id), data)
      console.log(`[Firebase] WRITE ${table}/${id}`)
    }
    if (this.mode === 'appwrite') {
      // await databases.updateDocument(DB_ID, table, id, data)
      console.log(`[Appwrite] WRITE ${table}/${id}`)
    }
  },

  async load(table) {
    if (this.mode === 'local') return null
    if (this.mode === 'supabase') {
      // const { data, error } = await supabase.from(table).select('*')
      // return data
      console.log(`[Supabase] READ ${table}`)
      return null
    }
    if (this.mode === 'firebase') {
      // const snap = await getDocs(collection(firestore, table))
      // return snap.docs.map(d => ({ id: d.id, ...d.data() }))
      console.log(`[Firebase] READ ${table}`)
      return null
    }
    if (this.mode === 'appwrite') {
      // const r = await databases.listDocuments(DB_ID, table)
      // return r.documents
      console.log(`[Appwrite] READ ${table}`)
      return null
    }
  },

  /**
   * Real-time subscription — key for Shared KPI actual sync.
   * When primary owner saves Q1 actual → all recipients' sheets update live.
   */
  async subscribe(table, callback) {
    if (this.mode === 'local') return
    if (this.mode === 'supabase') {
      // supabase.channel(table)
      //   .on('postgres_changes', { event: '*', schema: 'public', table }, payload => callback(payload.new))
      //   .subscribe()
      console.log(`[Supabase] SUBSCRIBE ${table}`)
    }
    if (this.mode === 'firebase') {
      // onSnapshot(collection(firestore, table), snap =>
      //   callback(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
      console.log(`[Firebase] SUBSCRIBE ${table}`)
    }
    if (this.mode === 'appwrite') {
      // appwriteClient.subscribe(`databases.${DB_ID}.collections.${table}.documents`, callback)
      console.log(`[Appwrite] SUBSCRIBE ${table}`)
    }
  }
}

export default DB
