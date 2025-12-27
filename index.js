const connect = require("./config/connectDb");
connect();

const path = require("path");

const express = require("express");
const app = express();

app.use(express.static(path.join(__dirname, "public")));

// for user routes
const userRoute = require('./routes/userRoutes');
app.use('/',userRoute);









app.listen(3000,()=>{
    console.log("server running on port 3000");
});











