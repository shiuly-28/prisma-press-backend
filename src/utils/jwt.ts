import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";

const createToken = (
  payload: JwtPayload,
  secret: string,
  expiresIn: SignOptions["expiresIn"]
): string => {
  const token = jwt.sign(payload, secret, {
    expiresIn,
  });

  return token;
};

const verifyToken = (token : string, secret : string) => {
   try{
     const verifedToken = jwt.verify(token, secret);
    return verifedToken
   }catch(error : any){
    console.log("Token verification failed:", error)
    throw new Error(error.message)
   }
}

export const jwtUtils = {
  createToken,
  verifyToken
};
