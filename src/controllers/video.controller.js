import mongoose, { isValidObjectId } from "mongoose"
import { Video } from "../models/video.model.js"
import { User } from "../models/user.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"


const getAllVideos = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    query,
    sortBy = "createdAt",
    sortType = "desc",
    userId
  } = req.query;

  const filter = {
    isPublished: true
  };

  if (query) {
    filter.title = { $regex: query, $options: "i" };
  }

  if (userId && isValidObjectId(userId)) {
    filter.owner = userId;
  }

  const sortOrder = sortType === "asc" ? 1 : -1;
  const sortOptions = {};
  sortOptions[sortBy] = sortOrder;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const videos = await Video.find(filter)
    .sort(sortOptions)
    .limit(parseInt(limit))
    .select("title videoFile thumbnail views duration createdAt")
    .populate("owner", "fullName username avatar");

  const total = await Video.countDocuments(filter);
  
  res.status(200).json(
    new ApiResponse(
      200,
      {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        videos
      },
      "Fetched all videos successfully"
    )
  );
});

const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description } = req.body
    // TODO: get video, upload to cloudinary, create video

    const userId = req.user?._id

    if (!userId) {
        throw new ApiError(401, "user is not logged-in")
    }

    if (!title || !description) {
        throw new ApiError(401, "title and description are mandetory fields")
    }

    const videoFileLocalPath = req.files?.videoFile[0].path
    const thumbnailLocalPath = req.files?.thumbnail[0].path

    if (!videoFileLocalPath || !thumbnailLocalPath) {
        throw new ApiError(400, "videofile orthumbnail is not properly uploading")

    }

    const videoFile = await uploadOnCloudinary(videoFileLocalPath)
    const thumbnail = await uploadOnCloudinary(thumbnailLocalPath)

    if (!videoFile || !thumbnail) {
        throw new ApiError(400, "videofile or thumbanil is required")
    }

    const createdVideo = await Video.create({
        videoFile: videoFile.url,
        thumbnail: thumbnail.url,
        title,
        description,
        duration: videoFile.duration,
        isPublished: true,
        owner: userId
    })

    if (!createdVideo) {
        throw new ApiError(500, "server is not crating video why??")
    }

    res.status(200).json(
        new ApiResponse(201, createdVideo, "video has been uploaded successfully")
    )

})

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    //TODO: get video by id

    if (!isValidObjectId(videoId)) {
        throw new ApiError(500, "Video-Id is not in proper formate")
    }

    const video = await Video.findById(videoId)

    res.status(201).json(new ApiResponse(201, video, "this the video os the params id"))
})

const updateVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    //TODO: update video details like title, description, thumbnail

    const { title, description, thumbnail } = req.body

    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "videoId is not in proper formate")
    }

    const existedVideo = await Video.findById(videoId)
    if (!existedVideo) {
        throw new ApiError(400, "video not found")
    }

    const updateData = {}

    updateData.title = (typeof title === "string" && title.trim() !== "")
        ? title
        : existedVideo.title;

    updateData.description = (typeof description === "string" && description.trim() !== "")
        ? description
        : existedVideo.description;

    updateData.thumbnail = (typeof thumbnail === "string" && thumbnail.trim() !== "")
        ? thumbnail
        : existedVideo.thumbnail;


    const updatedVideo = await Video.findByIdAndUpdate(videoId,
        { $set: updateData },
        { new: true }
    )

    res.status(201).json(new ApiResponse(201, updatedVideo, "videoupdated succesfully"))

})

const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    //TODO: delete video

    if (!isValidObjectId(videoId)) {
        throw new ApiError(500, "wrong videoId")
    }

    const deletedVideo = await Video.findByIdAndDelete(videoId)

    if (!deletedVideo) {
        throw new ApiError(500, "error in deleteing video by server")
    }

    return res.status(201).json(new ApiResponse(201, deletedVideo, "video delete successfully"))
})

const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    if (!isValidObjectId(videoId)) {
        throw new ApiError(500, "wrong videoId")
    }

    const video = await Video.findById(videoId)

    if (!video) {
        throw new ApiError(400, "video not found")
    }

    video.isPublished = !video.isPublished
    const message = video.isPublished ? "video published successfully" : "video unpublished successfully"
    await video.save({ validateBeforeSave: true })

    res.status(201).json(new ApiResponse(201, video, message))
})

export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}
