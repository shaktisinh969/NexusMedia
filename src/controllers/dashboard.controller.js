import mongoose from "mongoose"
import { Video } from "../models/video.model.js"
import { Subscription } from "../models/subscription.model.js"
import { Like } from "../models/like.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const getChannelStats = asyncHandler(async (req, res) => {
    // TODO: Get the channel stats like total video views, total subscribers, total videos, total likes etc.

    console.log("dash 0")

    const userId = req.user?._id
    console.log("dash 1")
    if (!userId) {
        throw new ApiError(500, "user is not logged-in")
    }
    console.log("dash 2")

    //total videos views
    const allVideos = await Video.find({ owner: userId })
    const totalViews = allVideos.reduce((sum, video) => sum + (video.views || 0), 0);

    console.log("dash 3")

    //aggregation pipeline
    /*
    const result = await Video.aggregate([
            { $match: { owner: new mongoose.Types.ObjectId(userId) } },
            {
                $group: {
                _id: null,
                totalViews: { $sum: "$views" }
                }
            }
    ]);

    const totalViews = result[0]?.totalViews || 0;
    */

    //total subscriber
    const allChannelSubscriber = await Subscription.find({ channel: userId })
    const totalSubscribers = allChannelSubscriber.length
    console.log("dash 4")


    //total videos
    const totalVideos = allVideos.length
    console.log("dash 5")


    //total video likes
    const videoIds = allVideos.map(video => video._id);
    const likeAggregation = await Like.aggregate([
        {
            $match: {
                video: { $in: videoIds } // ✅ use directly
            }
        },
        {
            $group: {
                _id: "$video",
                likeCount: { $sum: 1 }
            }
        }
    ]);

    const totalVideoLikes = likeAggregation.reduce((sum, v) => sum + v.likeCount, 0);
    console.log("dash 6")


    const dashboardResult = {
        "totalVideoViews": totalViews,
        "totalSubscriber": totalSubscribers,
        "totalVideos": totalVideos,
        "totalVideoLikes": totalVideoLikes
    }
    console.log("dash 7")


    res.status(201).json(new ApiResponse(201, dashboardResult, "ths the dashboard result"))

})

const getChannelVideos = asyncHandler(async (req, res) => {
    // TODO: Get all the videos uploaded by the channel

    const userId = req.user._id

    if (!mongoose.Types.ObjectId.isValid(userId)) {
        throw new ApiError(401, "user is not logged-in")
    }

    const allUploadedVideos = await Video.aggregate([
        {
            $match: {
                owner: new mongoose.Types.ObjectId(String(userId)),
                isPublished: true
            }
        },
        {
            $project: {
                _id: 1,
                videoFile: 1,
                thumbnail: 1,
                title: 1,
                duration: 1,
                views: 1,
                createdAt: 1 // optional, but useful for sorting or display
            }
        }
    ])

    res.status(200).json(new ApiResponse(200, allUploadedVideos, "Uploaded videos fetched successfully"));

})

export {
    getChannelStats,
    getChannelVideos
}