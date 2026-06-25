import mongoose, {isValidObjectId} from "mongoose"
import {Like} from "../models/like.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const toggleVideoLike = asyncHandler(async (req, res) => {
    const {videoId} = req.params
    //TODO: toggle like on video

    const likedBy = req.user._id

    if(!isValidObjectId(videoId)){
        throw new ApiError(500,"can find videoId in params")
    }

    if(!likedBy){
        throw new ApiError(401,"req is not logged in")
    }

    const existedLike = await Like.findOne({video:videoId,likedBy:likedBy})

    if(existedLike){
        await Like.findByIdAndDelete(existedLike._id)

        return res.status(201).json(new ApiResponse(201,"","video liked remove successfully"))
    }

    const videoLikedByUser = await Like.create({
        video:videoId,
        likedBy:likedBy
    })

    if(!videoLikedByUser){
        throw new ApiError(500,"internal server problem video is not liking")
    }

    res.status(201).json(new ApiResponse(201,videoLikedByUser,"video liked successfully"))

})

const toggleCommentLike = asyncHandler(async (req, res) => {
    const {commentId} = req.params
    //TODO: toggle like on comment

    const likedBy = req.user._id

    if(!isValidObjectId(commentId)){
        throw new ApiError(500,"can find videoId in params")
    }

    if(!likedBy){
        throw new ApiError(401,"req is not logged in")
    }

    const existedLike = await Like.findOne({comment:commentId,likedBy:likedBy})

    if(existedLike){
        await Like.findByIdAndDelete(existedLike._id)

        return res.status(201).json(new ApiResponse(201,"","cmt like remove successfully"))
    }

    const commentLikedByUser = await Like.create({
        comment:commentId,
        likedBy:likedBy
    })

    if(!commentLikedByUser){
        throw new ApiError(500,"internal server problem video is not liking")
    }

    res.status(201).json(new ApiResponse(201,commentLikedByUser,"cmt liked successfully"))

})

const toggleTweetLike = asyncHandler(async (req, res) => {
    const {tweetId} = req.params
    //TODO: toggle like on tweet

    const likedBy = req.user._id

    if(!isValidObjectId(tweetId)){
        throw new ApiError(500,"can find videoId in params")
    }

    if(!likedBy){
        throw new ApiError(401,"req is not logged in")
    }

    const existedLike = await Like.findOne({tweet:tweetId,likedBy:likedBy})

    if(existedLike){
        await Like.findByIdAndDelete(existedLike._id)

        return res.status(201).json(201,"","video liked remove successfully")
    }

    const tweetLikedByUser = await Like.create({
        tweet:tweetId,
        likedBy:likedBy
    })

    if(!tweetLikedByUser){
        throw new ApiError(500,"internal server problem video is not liking")
    }

    res.status(201).json(new ApiResponse(201,tweetLikedByUser,"video liked successfully"))
}
)

const getLikedVideos = asyncHandler(async (req, res) => {
    //TODO: get all liked videos

    const userid = req.user?._id
    if(!userid){
        throw new ApiError(501,"user is not logged-in")
    }
    
    const allLikedVideos = await Like.aggregate([
        {
            $match:{
                likedBy: new mongoose.Types.ObjectId(String(userid))
            }
        },
        
        {
            $lookup:{
                from:"videos",
                localField:"video",
                foreignField:"_id",
                as:"videoDetail",
                pipeline:[
                    {
                        $project:{
                            title: 1,
                            thumbnail: 1,
                            views: 1,
                            createdAt: 1
                        }
                    }
                ]
            }
        },
        {
            $unwind:"$videoDetail"
        },
        {
            $project:{
                video: 1,
                comment: 1,
                tweet: 1,
                likedBy: 1,
                likedAt: "$createdAt", // Like's timestamp
                title: "$videoDetail.title",
                thumbnail: "$videoDetail.thumbnail",
                views: "$videoDetail.views",
                createdAt: "$videoDetail.createdAt" // Video's timestamp
            }
        }
    ])

    console.log("working 3")
    if(!allLikedVideos){
        throw new ApiError(500,"internal server error can't fetch all liked videos")
    }

    res.status(201).json(new ApiResponse(201,allLikedVideos,"successfully fetched all liked video"))
})

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}