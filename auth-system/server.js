require('dotenv').config();
const app = require("./src/app");
const connectToDb = require('./config/database')
connectToDb()
app.listen(3000, (req, res) => {
  console.log("Server hasbeen started at the port 3000");
});