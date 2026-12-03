import  httpStatus  from 'http-status';
import {NextFunction, Request, Response, Router } from "express";
import { userController } from "./user.controler";
import config from "../config";
import { jwtUtils } from "../utils/jwt";
import { Role } from "../../prisma/generated/prisma/client";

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

router.get("/me",(req: Request,res: Response, next: NextFunction) =>{
  console.log(req.cookies);
  const {accessToken} = req.cookies;
  console.log(accessToken)
  
  const verifiedToken = jwtUtils.verifyToken(accessToken, config.jwt_access_secret)
  console.log(verifiedToken)
  
  
  if(typeof verifiedToken === "string"){
      throw new Error(verifiedToken)
  }

  const {email, name, id, role} = verifiedToken;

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