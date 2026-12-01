import { Router } from "express";
import { validate } from "../middleware/validator.middleware.js";
import { validateProjectPermission } from "../middleware/project.middleware.js";
import { jwtTokenVerfier } from "../middleware/auth.middleware.js"
import { AvailableUserRole, UserRoleEnum } from "../utils/constants.js";
import { createProjectValidator, addMembertoProjectValidator } from "../validators/index.js";
import {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    upadteMemberRole,
    getProjectMembers,
    deleteProject,
    deletedProjectMember,
    addProjectMembers
} from "../controllers/project.controllers.js";
console.log("getProjects:", typeof getProjects);
console.log("getProjectById:", typeof getProjectById);
console.log("getProjectMembers:", typeof getProjectMembers);

console.log(
  "Project permission:",
  typeof validateProjectPermission(AvailableUserRole),
);
const router = Router();
router.use(jwtTokenVerfier)


router.route("/")
    .get(getProjects)
    .post(createProjectValidator(), validate, createProject);

router
  .route("/:projectId")
  .get(validateProjectPermission(AvailableUserRole), getProjectById)
  .put(validateProjectPermission([UserRoleEnum.ADMIN]),createProjectValidator(),validate,updateProject)
  .delete(validateProjectPermission([UserRoleEnum.ADMIN]),deleteProject);


router.route("/:projectId/members")
    .get(getProjectMembers)
    .post(validateProjectPermission([UserRoleEnum.ADMIN]),addMembertoProjectValidator(), validate, addProjectMembers);
    

router.route("/:projectId/members/:userId")
    .put(validateProjectPermission([UserRoleEnum.ADMIN]),upadteMemberRole)
    .delete(validateProjectPermission([UserRoleEnum.ADMIN]),deletedProjectMember);

export default router;