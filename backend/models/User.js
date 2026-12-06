import mongoose from 'mongoose'
import bcrypt from 'bcrypt'

const userSchema = new mongoose.Schema(
  {
    fullName: {
        type: String,
        required: [true, 'Full name is required'],
        trim: true,
        minlength: [2, 'Full name must be at least 2 characters'],
        maxlength: [60, 'Full name cannot exceed 60 characters'],
    },
    phoneNumber: {
        type: String,
        required: [true, 'Phone number is required'],
        unique: true,
        trim: true,
        match: [
            /^07\d{8}$/,
            'Phone number must be 10 digits and start with 07',
        ],
    },
    // username: {
    //   type: String,
    //   required: [true, 'Username is required'],
    //   unique: true,
    //   trim: true,
    //   lowercase: true,
    //   minlength: [3, 'Username must be at least 3 characters'],
    //   maxlength: [20, 'Username cannot exceed 20 characters'],
    //   match: [
    //     /^[a-z0-9_]+$/,
    //     'Username can only contain lowercase letters, numbers, and underscores',
    //   ],
    // },
    email: {
        type: String,
        required: [true, 'Email is required'],
            unique: true,
        trim: true,
        lowercase: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            'Please enter a valid email address',
        ],
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters'],
        maxlength: [72, 'Password cannot exceed 72 characters'],
        select: false,
    },
    // avatarUrl: {
    //     type: String,
    //     trim: true,
    //     default: 'https://example.com/default-avatar.png',
    //     validate: {
    //         validator: function (value) {
    //         return /^https?:\/\/.+/.test(value);
    //         },
    //         message: 'Avatar must be a valid HTTP or HTTPS URL',
    //     },
    //     },
    //     trebuie verificat cum limitiez/compresez imaginea
    subscribers: {
        type: Number,
        default: 0,
    },
    subscribedTo: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
    ],
    role: {
        type: String,
        enum: {
            values: ['user', 'moderator', 'admin'],
            message: '{VALUE} is not a valid role',
        },
        default: 'user',
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;