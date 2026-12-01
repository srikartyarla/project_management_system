import { ApiResponse } from "../utils/ApiResponse.js";
import { Apierror } from "../utils/API-ERROR.js";
import { asynchandler } from "../utils/AsynHandler.js";
import { Project } from "../models/Project.model.js";
import {AvailableUserRole, UserRoleEnum } from "../utils/constants.js"
import { User } from "../models/User.model.js";
import { ProjectMember } from "../models/Project_member.model.js";
import mongoose from "mongoose";



const createProject = asynchandler(async (req, res) => {
  // console.log("CONTROLLER STARTED");

  const { name, description } = req.body;

  // console.log("REQUEST BODY:", req.body);
  // console.log("AUTHENTICATED USER:", req.user?._id);
  const existingProject = await Project.findOne({
    name: name,
    createdBy: new mongoose.Types.ObjectId(req.user._id)
  });
  if(existingProject) {
    throw new Apierror(409  ,[],"", "Project with this name already exists");
  }
  const project = await Project.create({
    name,
    description,
    createdBy: new mongoose.Types.ObjectId(req.user._id),
  });

  // console.log("PROJECT CREATED:", project);

  const projectMember = await ProjectMember.create({
    user: req.user._id,
    project: project._id,
    role: UserRoleEnum.ADMIN,
  });

  // console.log("PROJECT MEMBER CREATED:", projectMember);

  return res
    .status(201)
    .json(new ApiResponse(201, {project,projectMember}, "Project Created Successfully"));
});



const getProjects = asynchandler(async (req,res) => {
  
  const projects = await ProjectMember.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(req.user._id),
      },
    },
    {
      $lookup: {
        from: "projects",
        localField: "project",
        foreignField: "_id",
        as: "project",
        pipeline: [
          {
            $lookup: {
              from: "projectmembers",
              localField: "_id",
              foreignField: "project",
              as: "projectmembers",
            },
          },
          {
            $addFields: {
              members: {
                $size: "$projectmembers",
              },
            },
          },
        ],
      },
    },
    {
      $unwind: "$project",
    },
    {
      $project: {
        _id: 0,
        role: 1,
        project: {
          _id: 1,
          name: 1,
          description: 1,
          createdBy: 1,
          createdAt: 1,
        },
      },
    },
  ]);
  return res
    .status(200)
    .json(new ApiResponse(200, projects, "Projects fetched Successfully"))
});
const getProjectById = asynchandler(async (req,res) => {
  const { projectId } = req.params
  const project = await Project.findById(projectId);
  if (!project)
  {
    throw new Apierror(404,"Project Not Found")
  }
  return res
    .status(200)
    .json(
    new ApiResponse(200,project,"Project retrived Successfully")
  )
});
const updateProject = asynchandler(async (req,res) => {
    const { name, description } = req.body
    const { projectId } = req.params
    const project = await Project.findByIdAndUpdate(
        projectId,
        {
            name,
            description
        },
        {
            new:true
        }
    )
    if (!project) {
      throw new Apierror(404,"Project not Found");
    }
    project.name = name 
    project.description = description
    await project.save();
    return res
        .status(200)
        .json(
            new ApiResponse(200, project, "Project updated succesfully")
    )
});
// const deleteProject = asynchandler(async () => {
//     const { projectId } = req.params
//     const project = await Project.findByIdAndDelete(projectId)
//     if (!project)
//         throw new Apierror(404,"Project Not Found")
//     return res
//     .status(200)
//    .json(new ApiResponse(200,project,"Project deleted Successfully"))
// });
const deleteProject = asynchandler(async (req,res) => {
  const { projectId } = req.params;
  const project = await Project.findById(projectId);
  if (!project) throw new Apierror(404,[],"","Project Not Found");
  await project.deleteOne();
  return res
    .status(200)
    .json(new ApiResponse(200, project, "Project deleted successfully"));
  // If you want to know the details of the project which we deleted, the project which is deleted, still exists in the memory, and we can return to the frontend in the form of a response.
});

const getProjectMembers = asynchandler(async (req,res) => {
  const { projectId } = req.params
  const project = await Project.findById(projectId)
  if (!project)
  {
    throw new Apierror(404,"Project Not Found")
  }
   
  const projectMembers = await ProjectMember.aggregate([
    {
      $match: {
        project: new mongoose.Types.ObjectId(projectId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "user",
        pipeline: [
          {
            $project: {
              _id: 1,
              username: 1,
              avatar:1
            },
          },
        ],
      },
    },
    {
      $addFields: {
        user: {
          $arrayElemAt:["$user",0]
        }
      }
    },
    {
      $project: {
        project: 1,
        user: 1,
        role: 1,
        createdAt: 1,
        updatedAt: 1,
        _id:0
      }
    }
  ]);
  return res
    .status(200)
    .json(
      new ApiResponse(200,projectMembers,"Project members Fetched")
    )
});

const addProjectMembers = asynchandler(async (req, res) => {
  const { email, role } = req.body;
  const { projectId } = req.params;
  const user = await User.findOne({ email });
  if (!user) {
    throw new Apierror(404, "User not Found");
  }
  const projectMember = await ProjectMember.findOneAndUpdate(
    {
      user: new mongoose.Types.ObjectId(user._id),
      project: new mongoose.Types.ObjectId(projectId),
    },
    {
      user: new mongoose.Types.ObjectId(user._id),
      project: new mongoose.Types.ObjectId(projectId),
      role: role,
    },
    {
      new: true,
      upsert: true, //update the document and if document does not exist it will insert the document,where up:update,sert:insert
    },
  );
  return res
    .status(201)
    .json(
      new ApiResponse(201, projectMember, "ProjectMember Added Successfully"),
    );
});

const upadteMemberRole = asynchandler(async (req,res) => {
  const { newRole } = req.body
  const { userId, projectId } = req.params;
  if (!AvailableUserRole.includes(newRole))
  {
    throw new Apierror(404,"Invalid Role")
  }
  let projectMember = await ProjectMember.findOne(
    {
      user:new mongoose.Types.ObjectId(userId),
      project:new mongoose.Types.ObjectId(projectId)
    }
  )
  if (!projectMember)
  {
    throw new Apierror(404,"Project Member Not Found")
  }
 projectMember =  await rojectMember.findByIdAndUpdate(
    projectMember._id,
    {
      role:newRole,
    },
    {
      new:true
    }
  )
  return res
    .status(200)
    .json(
    new ApiResponse(200,projectMember,"Project Member Role updated Successfuly")
  )
 
});


const deletedProjectMember = asynchandler(async (req,res) => {
  const { userId, projectId } = req.params
  let projectMember = await ProjectMember.findOne(
    {
      project:new mongoose.Types.ObjectId(projectId),
      user:new mongoose.Types.ObjectId(userId)
    }
  )
  if (!projectMember)
  {
    throw new Apierror(404,"Project Member Not found")
  }
  projectMember = await ProjectMember.findByIdAndDelete(
    projectMember._id
  )
  return res
    .status(200)
    .json(
    new ApiResponse(200,projectMember,"Project Member Deleted Successfully")
  )
});

export {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  upadteMemberRole,
  getProjectMembers,
  deleteProject,
  deletedProjectMember,
  addProjectMembers,
};
