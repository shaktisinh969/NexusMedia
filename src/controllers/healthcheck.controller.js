import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"


const healthcheck = asyncHandler(async (req, res) => {
    //TODO: build a healthcheck response that simply returns the OK status as json with a message
    const user = req.user._id

    if(!user){
        throw new ApiError(500,"user is not logged-in")
    }

    res.status(201).json(new ApiResponse(201,{"work":"okay"},"eveything is working properly"))
})

export {
    healthcheck
    }
    