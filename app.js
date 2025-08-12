if(process.env.NODE_ENV!="production"){
require('dotenv').config();
}


const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js"); 
const path=require("path");
const methodOverride=require("method-override");
const ejsMate=require('ejs-mate');
const wrapAsync=require("./utils/wrapAsync.js");
const ExpressError=require("./utils/ExpressError.js");
const {listingSchema,reviewSchema}=require("./schema.js");
const Reviews = require("./models/review.js"); 
const session=require("express-session");
const MongoStore = require('connect-mongo');
const flash=require("connect-flash");
const passport=require("passport");
const LocalStrategy=require("passport-local");
const User=require("./models/user.js");

const listings=require("./routes/listing.js");
const reviews=require("./routes/review.js");
const user=require("./routes/user.js");




// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderLust";

const dbUrl=process.env.ATLASDB_URL;

main()
  .then(() => {
    console.log("✅ Connected to DB");
  })
  .catch((err) => {
    console.log("❌ MongoDB connection error:", err);
  });

async function main() {
  await mongoose.connect(dbUrl);
}

app.engine("ejs",ejsMate);
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname,"/public")));

// for styoring session in mongo Atlas 
const store=MongoStore.create({
  mongoUrl:dbUrl,
  crypto:{
    secret:process.env.SECRET
  }
})

store.on("error",()=>{
  console.log("ERROR in MONGO SESSION STORE",err);
});

//** Using session */
const sessionOptions={
  store,
  secret:process.env.SECRET,
  resave:false,
  saveUninitialized:true,
  cookie:{
    expires: Date.now()+7*24*60*60*1000,
    maxAge:7*24*60*60*1000,
    httpOnly:true
  }
};

// app.get("/", (req, res) => {
//   res.send("Hi this is my root");
// });


app.use(session(sessionOptions));
app.use(flash()); 

//** middleware for passport */

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

// if you forget then visit passport-local-mongoosejs.com
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


//** Middleware for validate schema to create new listing */
//**-->> the middleware is in middleware.js file */

//** Middleware for validate schema to create review listing */
///**-->> the middleware is in middleware.js file */


//** normal add data */
// app.get("/testListing", async (req, res) => {
//  try
//  {
//   let sampleListing = new Listing({
//     title: "My new Villa",
//     description: "By the beach",
//     price: 2000,
//     location: "Calangute, Goa",  
//     country: "India",
//   });

//   const result = await sampleListing.save();
//   console.log("✅ Saved listing:", result);
//   res.send("Success");
// } catch (err) {
//   console.error("❌ Error saving listing:", err);
//   res.status(500).send("Something went wrong");
// }
// });

//** for flash */
app.use((req,res,next)=>{
  res.locals.sucess=req.flash("success");
  res.locals.error=req.flash("error");
  res.locals.currUser=req.user;
  next();
});

//** for demo passport  */

// app.get("/demouser",async (req,res)=>{
//   let fakeUser=new User({
//     email:"student@gmail.com",
//     username:"delta-student",
//   });

//   let registeredUser=await User.register(fakeUser,"helloworld");

//   res.send(registeredUser);
// })


//** Listing route in route -> listing.js folder  */
app.use("/listings",listings);  //** this is for use routes->listing.js folder */
app.use("/listings/:id/reviews",reviews);

app.use("/",user);

//** Reviews */
/***Post Route */ 
// wrapAsync is used for error handling

  //**review route is in the route->review.js */

//** For invalid page that not in our website */

// 404 Error Handling for unknown routes

// app.all("*", (req, res, next) => {
//   next(new ExpressError(404, "Page Not Found"));
// }); 

// Error Middleware
app.use((err, req, res, next) => {
  const { statusCode = 500, message = "Something went wrong" } = err;
  res.status(statusCode).render("error.ejs",{message});
  // res.status(statusCode).send(message);
});

app.listen(8080, () => {
  console.log("🚀 Server is starting on port 8080");
});
