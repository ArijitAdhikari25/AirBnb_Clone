const Listing = require("../models/listing.js"); 

//** Index route */
module.exports.index=async (req, res) => {
    const allListings=await Listing.find({});
    res.render("listings/index.ejs",{allListings});
  };

    //** New */
module.exports.renderNewForm=(req,res)=>{
  res.render("listings/new.ejs");
};

//** Show route */

module.exports.showListing=async (req,res)=>{
  let {id}=req.params;
  const listing=await Listing.findById(id).populate({path:"reviews",populate:{path:"author"}, }).populate("owner");
  if(!listing)
  {
    req.flash("error","Listing does not exit");
    return res.redirect("/listings");
  }
  console.log(listing);
  res.render("listings/show.ejs",{listing});
};

//*** Crate Route */
module.exports.createListing=async (req,res,next)=>{
    let url=req.file.path;
    let filename=req.file.filename;
 
    const newListing = new Listing(req.body.listing);
    newListing.owner=req.user._id;
    newListing.image={url,filename};
    await newListing.save();
    req.flash("success","New listing saved"); 
   res.redirect("/listings");

};

//**Edit Route */
module.exports.editListing=async (req,res)=>{
  let {id}=req.params;
  const listing=await Listing.findById(id);
   if(!listing)
  {
    req.flash("error","Listing does not exit");
    return res.redirect("/listings");
  }
  let originalImageUrl=listing.image.url;
  originalImageUrl=originalImageUrl.replace("/upload","/upload/h_300");
  res.render("listings/edit.ejs",{listing,originalImageUrl});
};

/*** update */

module.exports.updateListing= async (req,res)=>{
  
  let {id}=req.params; 
 let listing=  await Listing.findByIdAndUpdate(id,{...req.body.listing});
 if(typeof req.file!="undefined"){
  let url=req.file.path;
    let filename=req.file.filename;
    listing.image={url,filename};
    await listing.save();
 }

   req.flash("success","Listing Updated"); 
   res.redirect(`/listings/${id}`);
};

//** Delete route */
module.exports.deleteListing=async (req,res)=>{
  let {id}=req.params;
  let deleteListing=await Listing.findByIdAndDelete(id);
  console.log(deleteListing);
  req.flash("success","Deleted One Listing"); 
  res.redirect("/listings");
};