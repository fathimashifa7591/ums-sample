
const User = require('../models/userModel');

const loadRegister = async(req,res)=>{
     try { 
         
       res.render('users/registration');
    } catch (error){
         console.log(error.message);
    }
};
  
const insertUser = async(req,res)=>{
     try{
         const user = new User({
           name:req.body.name,
           email:req.body.email,
           mobile:req.body.mno,
           image:req.file.filename,
           password:req.body.password,
           is_admin:0
         });
     

       console.log(user);
        
      const userData = await user.save();

      
      if(userData){
           console.log(req.body);

          res.render('users/registration',{massage:"your registration has been succusfully.please varify your mail."});
      }else{
          res.render('users/registration',{massage:"your registration has been failed"});
      }
      

     }catch (error){
          console.log(error.message);
     }
}                    
                        

module.exports= {
     loadRegister,
     insertUser
}
   