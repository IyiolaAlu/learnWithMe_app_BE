import mongoose from "mongoose";
import isEmail from 'validator/lib/isEmail';
import bcrypt from 'bcrypt'

const userSchema = new mongoose.Schema({
    profileImage:{type: String, default: null},
    firstName: {type: String, 
        required: [true, 'First Name is required']
    },
    lastName: {type: String, 
        required: [true, 'Last Name is required']
    },
     email: {
        type: String,
        required: [true, 'Enter an Email'],
        validate: [isEmail, "Enter a valid email"],
        unique: true,
        lowercase: true,
    },
     password: {
        type: String,
        required: [true, "Enter a password"],
        minlength: [6, "Minimum password length is 6 character"],
    },
    role: {
        type: String,
        enum: ['student', 'instructor'],
        default: 'student'
    },
    isAdmin: {type: Boolean, default: false}
})

userSchema.pre('save', async function () {
    const salt = await bcrypt.genSalt()
    this.password = await bcrypt.hash(this.password, salt)
})



export default mongoose.model('User', userSchema)