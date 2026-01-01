
const User = require('../models/userModel');

const bcrypt = require('bcrypt');
const nodemailer = require("nodemailer");

const config = require("../config/config");

const randomstring = require("randomstring");

const securePassword = async(password)=>{
     try{
          const passwordHash = await bcrypt.hash(password, 10);
          return passwordHash;
     } catch (error) {
          console.log(error.message);
     }
}
 
//for send mail
const sendVerifyMail = async(name, email , user_id)=>{
     try {

         const transporter = nodemailer.createTransport({
          host:'smtp.gmail.com',
          port:587,
          secure:false,
          requireTLS:true,
          auth:{
               user:config.emailUser,
               pass:config.emailPassword
          }
     
         });
const mailOptions ={
     from  :config.emailUser,
     to:email,
     subject: 'For verification mail',
     html:'<p>Hii '+name+' ,please click here to <a href="http://127.0.0.1:3000/verify?id='+user_id+'"> verify </a> your mail.</p>'    
}
transporter.sendMail(mailOptions,function(error,info){
     if(error){
          console.log(error);
     } else{
          console.log("Email has been sent:- ",info.response);
     }
})
      

} catch (error){

     }
}

//for Reset password for mail
const sendResetPasswordMail = async(name, email , token)=>{
     try {

         const transporter = nodemailer.createTransport({
          host:'smtp.gmail.com',
          port:587,
          secure:false,
          requireTLS:true,
          auth:{
               user:config.emailUser,
               pass:config.emailPassword
          }
     
         });
const mailOptions ={
     from  :config.emailUser,
     to:email,
     subject: 'For Reset Password',
     html:'<p>Hii '+name+' ,please click here to <a href="http://127.0.0.1:3000/forget-password?token='+token+'"> Reset </a> your password.</p>'    
}
transporter.sendMail(mailOptions,function(error,info){
     if(error){
          console.log(error);
     } else{
          console.log("Email has been sent:- ",info.response);
     }
})
      

} catch (error){

     }
}


const loadRegister = async(req,res)=>{
     try { 
         
       res.render('users/registration');
    } catch (error){
         console.log(error.message);
    }
};
  
const insertUser = async(req,res)=>{
     try{
          const spassword = await securePassword(req.body.password);
         const user = new User({
           name:req.body.name,
           email:req.body.email,
           mobile:req.body.mno,
           image:req.file.filename,
           password:spassword,
           is_admin:0
         });
     

     
        
      const userData = await user.save();

      
      if(userData){
          sendVerifyMail(req.body.name,req.body.email, userData._id)

          res.render('users/registration',{message:"your registration has been succusfully.please verify your mail."});
      }else{
          res.render('users/registration',{message:"your registration has been failed"});
      }
      

     }catch (error){
          console.log(error.message);
     }
}                    
     

const verifyMail = async(req,res)=>{
     try{
          const updateInfo = await User.updateOne({_id:req.query.id},{$set:{ is_verified:1}});

          console.log(updateInfo);
        

          res.render("users/email-verified");

     }catch (error){
          console.log(error.message);
     }
}



//login user methods started

const loginLoad = async(req,res)=>{
     try{
          res.render('users/login');

     } catch{
          console.log("error.message");
     }
}


const verifyLogin = async(req,res)=>{
     try{
         const email = req.body.email;
         const  password = req.body.password;


const userData = await User.findOne({email:email});

if(userData){
   const passwordMatch =  await bcrypt.compare(password,userData.password);
       if(passwordMatch){
          if(userData.is_verified === 0){
               res.render('users/login',{message:"Please verify your mail"});

          } else{
               req.session.user_id = userData._id;
               res.redirect('/home');
          }
  
       } else{
          res.render('users/login',{message: "Email and password is incorrect"});

       }

}else{
     res.render('users/login',{message: "Email and password is incorrect"});
}

     } catch{

          console.log(error.message);
     }
}


const loadhome = async(req,res)=>{
     try{
         const userData = await User.findById({ _id:req.session.user_id });
          res.render('users/home', user:userData );
     } catch{
          console.log('error.message');
     }
      
}
   
const userLogout = async(req,res)=>{
     try{

          req.session.destroy();
          res.redirect('/');


     } catch(error){
          console.log(error.message);
     }
}




//forget password code start
const forgetLoad = async(req,res)=>{
     try{
          res.render('users/forget');

     } catch(error){
          console.log(error.message);
     }
}

const forgetverify= async(req,res)=>{
     try{
          const email = req.body.email;
          const userData = await User.findOne({email:email});
          if(userData){
               if(userData.is_verified === 0){
                    res.render('users/forget',{message:"please verify your mail."});
               }else{
                     const randomstring = randomstring.generate();
                     await User.updateOne({email:email},{$set:{ token:randomstring }});
                     sendResetPasswordMail(userData.name,userData.email,randomstring);
                     res.render('users/forget',{message:"please check your mail to reset your password."});

               }

          }else{
               res.render('users/forget',{message:"User email is incorrect."});
          }

     } catch(error){
          console.log(error.message);
     }
}

const forgetPasswordLoad = async(req,res)=>{
     try{
          const token = req.query.token;
          const tokenData = await User.findOne({token:token});
          if(tokenData){
               res.render('users/forget-password',{user_id:tokenData._id});
          }
          
          else{
               res.render('404',{massage:"Token is invalid."});
          }




     } catch (error){
          console.log(error.message);
     }


}

const resetpassword = async(req,res)=>{
     try{
          const password = req.body.password;
          const user_id = req.body.user_id;

          const secure_password = await securePassword(password);
          const updatedData = await User.findByIdAndUpdate({_id:user_id},{ $set:{ password:secure_password, token:'' }});
 
          res.redirect("/login");

     } catch(error){
          console.log(error.message);

     }
}

//for verification 
const verificationLoad = async(req,res)=>{
     try{
          res.render('users/verification');

     } catch(error){
          console.log(error.message);
     }
}


const sentVerificationLink = async(req,res)=>{
     try{
          const email = req.body.email;
          const userData = await User.findOne({email:email});
          if(userData){
               sendVerifyMail(userData.name,userData.email,userData._id);
               res.render('users/verification',{message:"Reset verification mail sent to your id.please check"});

          }     
          else{
               res.render('users/verification',{message:"Thid email is not exist"});
          }


          
     } catch(error){
          console.log(error.message);
     }
}


module.exports= {
     loadRegister,
     insertUser,
     verifyMail,
     loginLoad,
     verifyLogin,
     loadhome,
     forgetLoad,
     forgetverify,
     forgetPasswordLoad,
     resetpassword,
     verificationLoad,
     sentVerificationLink
}
   