import mongoose from 'mongoose'

const commentSchema = new mongoose.Schema(
  {
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    text: {
        type: String,
        required: [true, 'Comment text is required'],
        trim: true,
        minlength: [1, 'Comment cannot be empty'],
        maxlength: [500, 'Comment cannot exceed 500 characters'],
        },
  },
  {
    timestamps: true,
  }
);

function normalizeTags(value) {
  if (!value) return [];

  const rawList = Array.isArray(value) ? value : String(value).split(',');

  const cleaned = rawList
    .map((tag) => tag.replace(/[^a-zA-Z0-9]/g, '').toUpperCase())
    .filter(Boolean)

  return [...new Set(cleaned)]
}

const postSchema = new mongoose.Schema(
  {
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Author is required'],
    },
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        minlength: [3, 'Title must be at least 3 characters'],
        maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
        type: String,
        trim: true,
        maxlength: [2000, 'Description cannot exceed 2000 characters'],
        default: '',
    },
    videoUrl: {
        type: String,
        required: [true, 'Video URL is required'],
        trim: true,
        validate: {
            validator: (value) => /^https?:\/\/.+/.test(value),
            message: 'Video must be a valid HTTP or HTTPS URL',
      },
    },
    publicId: {
      type: String,
      trim: true,
      default: '',
    },
    placeholderPhoto: {
        type: String,
        trim: true,
        default: 'https://example.com/default-vlog-thumbnail.png',
        validate: {
            validator: (value) => /^https?:\/\/.+/.test(value),
            message: 'Placeholder photo must be a valid HTTP or HTTPS URL',
      },
    },
    views: {
        type: Number,
        default: 0,
        min: [0, 'Views cannot be negative'],
    },
    likes: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
    ],
    comments: [commentSchema],
    tags: {
        type: [String],
        default: [],
        set: normalizeTags,
        validate: [
            {
            validator: (arr) => arr.every((tag) => /^[A-Z0-9]+$/.test(tag)),
            message: 'Each tag must contain only uppercase letters and numbers',
            },
            {
            validator: (arr) => arr.length <= 5,
            message: 'You can add up to 5 tags per vlog',
            },
        ],
    },
  },
  {
    timestamps: true, 
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

postSchema.virtual('likeCount').get(function () {
    return this.likes ? this.likes.length : 0;
});

postSchema.virtual('commentCount').get(function () {
    return this.comments ? this.comments.length : 0;
});

// postSchema.index({ author: 1, createdAt: -1 });
// postSchema.index({ tags: 1 });
// postSchema.index({ createdAt: -1 });

const Vlog = mongoose.model('Vlog', postSchema);
export default Vlog;