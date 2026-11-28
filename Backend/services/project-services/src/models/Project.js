const mongoose = require("mongoose");

const teamMemberSchema = new mongoose.Schema(
  {
    // Stores the User Service user's ID only.
    // No `ref: "User"` because this service does not own the User model.
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    role: {
      type: String,
      default: "member",
      trim: true,
    },

    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },

    requiredSkills: {
      type: [String],
      required: true,
      validate: {
        validator: (skills) => skills.length > 0,
        message: "At least one required skill is needed.",
      },
    },

    teamSize: {
      type: Number,
      required: true,
      min: 1,
    },

    status: {
      type: String,
      enum: ["open", "closed"],
      default: "open",
    },

    // This is an external User Service ID, not a Mongoose User reference.
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    teamMembers: {
      type: [teamMemberSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Project = mongoose.model("Project", projectSchema);

module.exports = Project;