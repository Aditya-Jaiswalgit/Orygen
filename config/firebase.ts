import { initializeApp } from "firebase/app";
import { initializeAuth } from "firebase/auth";
// @ts-ignore
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAKyC9RXuuZQiA7uTyag4svGJRgEfA5Ud0",
  authDomain: "orygen-8cced.firebaseapp.com",
  projectId: "orygen-8cced",
  storageBucket: "orygen-8cced.appspot.com",
  messagingSenderId: "852838412885",
  appId: "1:852838412885:web:194e02dff4ec54564bdadc",
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
export const db = getFirestore(app);
