const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') }); 

const pgp = require('pg-promise')();
const dbUrl = process.env.database_url;

if (!dbUrl) {
  throw new Error('Database URL not found. Check your .env file!');
}

const db = pgp(dbUrl);
console.log('Database URL:', dbUrl);

db.connect().then(()=>{
  console.log("connected")
})
.catch((error)=>{
  
})

module.exports = { db };
