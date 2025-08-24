import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: "AIzaSyChMMTbsBKa6AaqY7YEcMNuFvhXurXXPps",
  authDomain: "systemm-7e1d1.firebaseapp.com",
  projectId: "systemm-7e1d1",
  storageBucket: "systemm-7e1d1.firebasestorage.app",
  messagingSenderId: "444389013727",
  appId: "1:444389013727:web:ebdfc62b043a3e38e8d16a",
  measurementId: "G-68D3SF457S"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export default app
