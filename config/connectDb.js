const mongoose = require("mongoose");
const dbConnect = async ()=>{
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/user-management-system");
        console.log("Connection Successful");        
    } catch (error) {
        console.log("Connection Failed :",error.message);
    }
}
module.exports = dbConnect;