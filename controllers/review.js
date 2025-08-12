const Listing = require("../models/listing.js"); 
const Reviews = require("../models/review.js");

module.exports.createReview=async(req,res)=>{
    console.log(req.params.id);
   let listing=await Listing.findById(req.params.id);
   
   let newReview=new Reviews(req.body.review);
  newReview.author=req.user._id;

   listing.reviews.push(newReview);

   await newReview.save();
   await listing.save();
   console.log("Sucessfully Saved");
   req.flash("success","New Review Added"); 
   res.redirect(`/listings/${listing._id}`); 
};

// delete review
module.exports.deleteReview=async(req,res)=>{
  let {id,reviewId}=req.params;

  await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}});  // pull is basically use for delete from reviews array
  await Reviews.findByIdAndDelete(reviewId);
 req.flash("success","Delete One Review"); 
  res.redirect(`/listings/${id}`);

};