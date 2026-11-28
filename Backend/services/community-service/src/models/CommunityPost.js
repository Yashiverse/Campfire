const mongoose = require("mongoose");

const communityPostSchema = new mongoose.Schema(
  {
    // Stores the User Service user's ID only.
    // No ref because this service does not own the User model.
    author: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },

    category: {
      type: String,
      enum: ["discussion", "idea", "help", "showcase"],
      default: "discussion",
    },
  },
  {
    timestamps: true,
  }
);

const CommunityPost = mongoose.model("CommunityPost", communityPostSchema);

module.exports = CommunityPost;