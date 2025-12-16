const express=require("express");
const router=express.Router();
const {home}=require("../controllers/Auth");
const{login}=require("../controllers/Auth");
const{analyzeCV} = require('../controllers/cvAnalyzer')
router.post("/",home);
router.post("/login",login);
router.post('/analyzeCV', analyzeCV);

module.exports=router;