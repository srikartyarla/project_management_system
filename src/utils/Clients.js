export const RolesEnum = {
    ADMIN: "admin",
    PROJECT_ADMIN: "project_admin",
    USER : "user"
}
// This creates an object which describes the roles that support in our application and in future they may extend,instead of using "admin" we use RolesEnum.ADMIN everywhere in the project 
export const AvialbleRolesEnum = Object.values(RolesEnum)
//this is for validation of roles,wheather the role is support by our application or not if not throe error
export const TasksEnum = {
    TODO: "todo",
    DONE: "done",
    IN_PROGRESS : "in_progress"
}
export const AvilableTasksEnum = Object.values(TasksEnum)
