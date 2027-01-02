import {initializeApp} from 'firebase/app';
import {initializeAuth,indexedDBLocalPersistence,onAuthStateChanged,signInWithEmailAndPassword,signOut,sendPasswordResetEmail,connectAuthEmulator} from 'firebase/auth';
import {initializeFirestore,persistentLocalCache,persistentSingleTabManager,collection,doc,setDoc,deleteDoc,onSnapshot,waitForPendingWrites,terminate,clearIndexedDbPersistence,connectFirestoreEmulator} from 'firebase/firestore';
/* Guarda en el teléfono y sube solo cuando hay señal. Lo compartido va en gastos/ y config/; lo de cada uno en usuarios/{uid}/datos/. */
window.Nube={abrir(c,avisa){
 const app=initializeApp(c),auth=initializeAuth(app,{persistence:indexedDBLocalPersistence});auth.languageCode='es';
 const db=initializeFirestore(app,{ignoreUndefinedProperties:true,localCache:persistentLocalCache({tabManager:persistentSingleTabManager({forceOwnership:true})})});
 if(c.emu){connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(db,'127.0.0.1',8080)}
 let n=0;const sube=p=>{n++;avisa();p.catch(e=>avisa(e)).finally(()=>{n--;avisa()})};
 const col=r=>({doc:i=>({set:async v=>sube(setDoc(doc(r,i),v)),junta:async v=>sube(setDoc(doc(r,i),v,{merge:true})),delete:async()=>sube(deleteDoc(doc(r,i)))}),onSnapshot:(f,er)=>onSnapshot(r,{includeMetadataChanges:r.id==='config'},f,er)});
 return{alCambiar:f=>onAuthStateChanged(auth,f),entrar:(m,k)=>signInWithEmailAndPassword(auth,m,k),olvide:m=>sendPasswordResetEmail(auth,m),
  db:uid=>{sube(waitForPendingWrites(db));return{collection:k=>col(k==='privado'?collection(db,'usuarios',uid,'datos'):collection(db,k))}},faltan:()=>n,
  salir:async()=>{await waitForPendingWrites(db);await signOut(auth);await terminate(db);await clearIndexedDbPersistence(db).catch(()=>{})}}}};
