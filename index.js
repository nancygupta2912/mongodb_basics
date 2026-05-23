const express=require('express');
const mongoose =require('mongoose');

const app=express();
const PORT=8000;

//connection
mongoose
.connect('mongodb://127.0.0.1:27017/youtube-app-1')
.then(()=>console.log("Connected to MongoDB")) 
.catch((err)=>console.log("Mongo Error",err));


//schema
const userSchema=new mongoose.Schema({
  first_name:{
    type:String,
    required:true,
  },
  last_name:{
    type:String,
  },
  email:{
    type:String,
    required:true,
    unique:true,
  },
  jobTitle:{
    type:String,
  },
  gender:{
    type:String,

  }
},
{ timestamps:true}
);


const User=mongoose.model("user",userSchema);



//Middleware
app.use(express.json());
app.use(express.urlencoded({extended:false}));

//Routes
app.get('/users',async(req,res)=>{
  const allDbUsers=await User.find({});
  const html=`
  <ul>
  ${allDbUsers.map((user)=>`<li>${user.first_name} ${user.email} ${user.gender}</li>`).join('')}
  </ul>
  `;
  res.send(html);
});


//REST API
app.get('/api/users',async(req,res)=>{
  const allDbUsers=await User.find({});
  return res.json(allDbUsers);
});


app
  .route("/api/users/:id")
  .get(async(req,res)=>{
  const user=await User.findById(req.params.id);
  if(!user)return res.status(404).json({error:"User not found"});
  return res.json(user);
  })
  .patch(async(req,res)=>{
    await User.findByIdAndUpdate(req.params.id,{last_name:"Kapoor"});
    return res.json({status:"Success"});
  })
  .delete(async(req,res)=>{
    await User.findByIdAndDelete(req.params.id);
    return res.json({status:"Success"});
  })


app.post('/api/users', async (req, res) => {
    try {
        const body = req.body;
        if (
            !body.first_name ||
            !body.last_name ||
            !body.email ||
            !body.gender ||
            !body.job_title
        ) {
            return res.status(400).json({
                error: "All fields are required"
            });
        }

        const result = await User.create({
            first_name: body.first_name,
            last_name: body.last_name,
            email: body.email,
            gender: body.gender,
            jobTitle: body.job_title,
        });

        console.log("Saved User:", result);

        return res.status(201).json({
            status: "Success",
            data: result
        });

    } catch (err) {
        console.log("Mongo Error:", err);

        return res.status(500).json({
            error: err.message
        });
    }
});



app.listen(PORT,()=>console.log(`Server is running on port ${PORT}`));

