const express=require("express");
const router =express.Router();
const Listing = require("../models/listing.js"); 
const wrapAsync=require("../utils/wrapAsync.js");

const {isLoggedIn,isOwner,validateListing}=require("../middleware.js");
const listingControllers=require("../controllers/listing.js");
const multer=require('multer');
const {storage}=require("../cloudConfig.js"); 
const upload=multer({storage});



router.route("/")
.get(wrapAsync (listingControllers.index))
.post(isLoggedIn,
    upload.single("listing[image]"),validateListing,wrapAsync (listingControllers.createListing));

//** New */
router.get("/new",isLoggedIn,listingControllers.renderNewForm);

router.route("/:id")
.get(wrapAsync (listingControllers.showListing))
.put(isLoggedIn,isOwner,upload.single("listing[image]"),validateListing,wrapAsync (listingControllers.updateListing))
.delete(isLoggedIn, isOwner,wrapAsync (listingControllers.deleteListing));


//** Index route */
// router.get("/", wrapAsync (listingControllers.index));  -> in router.route




//** Show route */
// router.get("/:id",wrapAsync (listingControllers.showListing));

//*** Crate Route */
// router.post("/",isLoggedIn,validateListing, wrapAsync (listingControllers.createListing)); -> router.route
 
//**Edit Route */
router.get("/:id/edit",isLoggedIn,isOwner,wrapAsync (listingControllers.editListing));

/*** update */
// router.put("/:id",isLoggedIn,isOwner,validateListing,wrapAsync (listingControllers.updateListing));


//** Delete route */
// router.delete("/:id",isLoggedIn, isOwner,wrapAsync (listingControllers.deleteListing));

module.exports=router;