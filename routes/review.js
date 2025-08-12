const express=require("express");
const router =express.Router({mergeParams:true});    
const Listing = require("../models/listing.js"); 
const wrapAsync=require("../utils/wrapAsync.js");

const Reviews = require("../models/review.js");
const {isLoggedIn,validateReview,isReviewAuthor}=require("../middleware.js");
const reviewController=require("../controllers/review.js");

// create review
router.post("/",isLoggedIn,validateReview,wrapAsync(reviewController.createReview));

// Delete review route
router.delete("/:reviewId",isLoggedIn,isReviewAuthor,wrapAsync(reviewController.deleteReview));

module.exports=router;

