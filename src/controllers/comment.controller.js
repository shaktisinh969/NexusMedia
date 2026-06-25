import mongoose from "mongoose"
import {Comment} from "../models/comment.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const getVideoComments = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { page = 1, limit = 10 } = req.query;

  if (typeof videoId !== "string") {
    throw new Error("Invalid videoId type");
  }

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort: { createdAt: -1 },
  };

  const aggregate = await Comment.aggregate([
    { $match: { video: new mongoose.Types.ObjectId(videoId) } },
    {
      $lookup: {
        from: "users",                     // collection name
        localField: "owner",
        foreignField: "_id",
        as: "owner"
      }
    },
    { $unwind: "$owner" },               // flatten the owner array
    {
      $project: {
        content: 1,
        createdAt: 1,
        owner: "$owner.fullName"
      }
    }
  ]);

  const allcomments = await Comment.aggregatePaginate(aggregate, options);

  res.status(200).json(new ApiResponse(200, allcomments, "Comments for this video"));
});

const addComment = asyncHandler(async (req, res) => {
    // TODO: add a comment to a video
    const { comment }  = req.body
    const { videoId } = req.params
    const owner  = req.user._id

    console.log(comment)
    console.log(owner);
    console.log(videoId)

    if(!comment){
        throw new ApiError(401,"write proper comment")
    }

    if(!owner){
      throw new ApiError(500,"user is not logged-in")
    }

    const addedcomment = await Comment.create({
        content : comment,
        videoId,
        owner
    })

    if(!addComment){
        throw new ApiError(500,"something went wrong comment is not adding")
    }

    res.status(201).json(new ApiResponse(201,addedcomment,"commnet has been done successfully"))
})

const updateComment = asyncHandler(async (req, res) => {
    // TODO: update a comment

    const {newcomment} = req.body
    const { videoId } = req.params
    const owner = req.user._id

    if(!newcomment){
        throw new ApiError(401,"write proper comment")
    }
    
    if(!owner){
        throw new ApiError(404,"user is not logged in")
    }


    const updatedComment = await Comment.findOneAndUpdate(
        { videoId: videoId, owner: owner },
        { $set: { content: newcomment } },
        { new: true }
    );

    res.status(201).json(new ApiResponse(201,updatedComment,"comment updated successfully"))

})

const deleteComment = asyncHandler(async (req, res) => {
    // TODO: delete a comment
    const {commentId} = req.params

    if(!commentId){
        throw new ApiError(401,"commentId not found")
    }

    const deletedComment = await Comment.findByIdAndDelete(commentId)

    if(!deletedComment){
        throw new ApiError(500,"comment delet anthi thayi ryi bhai")
    }

    res.status(201).json(new ApiResponse(201,deletedComment,"cmt dlt successfully"))
})

export {
    getVideoComments, 
    addComment, 
    updateComment,
    deleteComment
}
