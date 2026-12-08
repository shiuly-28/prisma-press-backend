import  httpStatus  from 'http-status';
import {NextFunction, Request, Response, Router } from "express";
import { userController } from "./user.controler";
import config from "../config";
import { jwtUtils } from "../utils/jwt";
import { Role } from "../../prisma/generated/prisma/client";
import { catchAsync } from '../utils/catchAsync';
import { JwtPayload } from 'jsonwebtoken';

const router = Router();

declare global {
    namespace Express {
        interface Request {
            user?: {
                email: string;
                name: string; 
                id: string;
                role: Role
            }
        }
    }
}
router.post("/register", userController.registerUser)

const auth = () => {
    return catchAsync( async (req: Request, res: Response, next: NextFunction) => {
        const token = req.cookies.accessToken ||  req.headers.authorization?.startsWith
        ("Bearer") ? req.headers.authorization?. split("")[1] : req.headers
            .authorization;
        if(!token){
            throw new Error ("you are not logged in, Please log in to access this resource")

        }
        const verifiedToken = jwtUtils.verifyToken( token, config.jwt_access_secret)
       
    })
}

router.get("/me",(req: Request,res: Response, next: NextFunction) =>{
  console.log(req.cookies);
  
  const {accessToken} = req.cookies;
  console.log(accessToken)
  
  const verifiedToken = jwtUtils.verifyToken(accessToken, config.jwt_access_secret)
  console.log(verifiedToken)
  
  if(!verifiedToken.success ){
      throw new Error(verifiedToken.error)
  }

  const {email, name, id, role} = verifiedToken.data as JwtPayload;;

  const requiredRole = [Role.ADMIN, Role.USER, Role.AUTHOR]

  if(!requiredRole.includes(role)){
    return res.status(403).json({
        success: false,
        statusCode: httpStatus.FORBIDDEN,
        message: "Forbidden. you do not have permission  to the  access this resoudce."
    })
  }

  req.user = {
    email,name, id, role
  }
  next();
}, userController.getMyProfile )

export const userRoutes = router;