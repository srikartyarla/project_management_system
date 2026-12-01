import mongoose, { Schema } from "mongoose";
const projectNoteSchema = new Schema({
  project:{
        type: Schema.Types.ObjectId,
        required: true,
      ref:"project"
    },
    createdBy: {
        type: Schema.Types.ObjectID,
        ref:"User",
        required: true
    },
    content:{
        type: String,
      required:true,  
    }
    
}, {
    timestamps:true
})
export const projectNote = mongoose.model("note", projectNoteSchema);