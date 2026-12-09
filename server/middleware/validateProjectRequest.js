export default function validateProjectRequest(req,res,next){

    const {name}=req.body;

    if(!name || name.trim()===""){

        return res.status(400).json({
            message:"Project name is required"
        });

    }

    next();

}