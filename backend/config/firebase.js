import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Service Account Key load karo
const serviceAccountPath = path.join(__dirname, '../Servicekey.json');
const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));

// Firebase initialize karo
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

export const auth = admin.auth();

<<<<<<< HEAD
export default {admin,auth};  
=======
export { admin };
export default auth;
>>>>>>> 353260a26c29ed50ec9565298e9ad8da8da28f9f
