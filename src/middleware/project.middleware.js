import { ProjectMember } from "../models/Project_member.model.js";
import mongoose from "mongoose";
import { asynchandler } from "../utils/AsynHandler.js";
import { Apierror } from "../utils/API-ERROR.js";



export const validateProjectPermission = (roles = []) => {
 return asynchandler(async (req, res,next) => {
    const { projectId } = req.params;
    if (!projectId) {
      throw new Apierror(400, "Project Id is Required");
    }
    const projectmember = await ProjectMember.findOne({
      project: new mongoose.Types.ObjectId(projectId),
      user: new mongoose.Types.ObjectId(req.user._id),
    });
    if (!projectmember) {
      throw new Apierror(404, "Project Member not found");
    }
    const givenRole = projectmember?.role;
    req.user.role = givenRole;
    if (!roles.includes(givenRole))
      throw new Apierror(403, "You do not have access to change the Document");
    next();
  });
};
