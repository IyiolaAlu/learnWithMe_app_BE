import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        default: 0,
        required: true
    },
    thumbnail: {
        type: String,
        default: null
    },
    instructor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    sections: [
        {
            title: {type: String, required: true},
            lessons: [{
                title: {type: String, required: true},
                videoUrl: {type: String, required: true},
            }]
        }
    ],
    published: {
        type: Boolean,
        default: false
    }

}, { timestamps: true })

export default mongoose.model('Course', courseSchema)