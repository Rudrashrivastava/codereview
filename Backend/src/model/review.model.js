import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        code: {
            type: String,
            required: true,
        },
        language: {
            type: String,
            default: "javascript",
            trim: true,
        },
        review: {
            type: String,
            required: true,
        },
        error: {
            type: String,
            default: null,
        },
    },
    { timestamps: true }
);

const reviewModel = mongoose.model("Review", reviewSchema);

export default reviewModel;
