const express = require("express");
const authRouter = express.Router();
const userModel = require("../models/user.model");
const crypto = require("crypto");
const jwt = require('jsonwebtoken')
/**
 * Post api/auth/register
 */

authRouter.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  const isUserAlreadyExists = await userModel.findOne({ email });
  if (isUserAlreadyExists) {
    return res.status(409).json({ 
      message: "User is already with the given mail id",
    });
  }
  const user = await userModel.create({
    name,
    email,
    password: crypto.createHash("sha256").update(password).digest("hex"),
  })
  const token = jwt.sign({
    id:user._id,
  },process.env.JWT_SECRET,{expiresIn:"1h"})
  res.cookie("token",token) //yaha "token" ka mtlb token k naam se token ko set 
  res.status(201).json({
    message:"User registerd successfully",
    user:{ 
        name:user.name,
        email:user.email,
    }
  })
});

/**
 * one more api
 */

authRouter.get('/get-me',async(req,res)=>{
  const token = req.cookies.token
  const decoded = jwt.verify(token,process.env.JWT_SECRET)
  // console.log(decoded);
  const user = await userModel.findById(decoded.id)
  res.json({
    name:user.name,
    email:user.email,
  })
})


authRouter.post('/login',async (req,res)=>{
  const {email,password} = req.body
  const user = await userModel.findOne({email})
  if(!user){
    return res.status(404).json({
      message:"User not found"
    })
  }
  const hash =crypto.createHash('sha256').update(password).digest('hes')
  console.log(hash  )
  const isPasswordValid = user.password
  if(hash === user.password){
    return res.status(401).json({
      message:"Invalid Password"
    })
  }
  const token = jwt.sign({
    id:user._id,
  },process.env.JWT_SECRET,{expiresIn :"1h"})
  res.cookie("token",token)
  res.json({
    message:"User Logged in Successfuly",
    user:{
      name:user.name,
      email:user.email,
    }
  })
})


module.exports = authRouter;