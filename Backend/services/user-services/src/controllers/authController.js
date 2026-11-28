const bcrypt = require("bcryptjs");

const User = require("../models/User");
const generateToken = require("../utils/generateToken");

const registerUser = async (req, res) => {
  try {
    const { name, username, email, password } = req.body;

    // 1. Check required fields
    if (!name || !username || !email || !password) {
      return res.status(400).json({
        message: "Name, username, email, and password are required.",
      });
    }

    // 2. Check whether email or username already exists
    const existingUser = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { username: username.toLowerCase() },
      ],
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email or username already exists.",
      });
    }

    // 3. Hash password — never save plain passwords
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Save user in MongoDB
    const user = await User.create({
      name,
      username,
      email,
      password: hashedPassword,
    });

    // 5. Send user data and login token back
    res.status(201).json({
      message: "User registered successfully.",
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Registration failed.",
      error: error.message,
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    res.status(200).json({
      message: "Login successful.",
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Login failed.",
      error: error.message,
    });
  }
};

const socialLogin = async (req, res) => {
  try {
    const { provider, email, name, avatar, username: customUsername } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required for social authentication.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    let user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      const baseRaw = customUsername || name || normalizedEmail.split("@")[0];
      const baseUsername =
        baseRaw.toLowerCase().replace(/[^a-z0-9]/g, "") || "creator";
      let usernameCandidate = baseUsername;
      let counter = 1;

      while (await User.findOne({ username: usernameCandidate })) {
        usernameCandidate = `${baseUsername}${counter++}`;
      }

      const randomSecret = Math.random().toString(36).slice(-8) + Date.now();
      const hashedPassword = await bcrypt.hash(randomSecret, 10);

      user = await User.create({
        name: name || normalizedEmail.split("@")[0],
        username: usernameCandidate,
        email: normalizedEmail,
        password: hashedPassword,
        profileImage: avatar || "",
        githubUrl:
          provider === "github"
            ? `https://github.com/${usernameCandidate}`
            : "",
      });
    }

    res.status(200).json({
      message: `${
        provider === "github" ? "GitHub" : "Google"
      } authentication successful.`,
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Social authentication failed.",
      error: error.message,
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  socialLogin,
};