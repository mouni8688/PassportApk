const User = require("../models/User");
const bcrypt = require("bcryptjs");

// REGISTER
// REGISTER
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.render("register", {
        error: "Email already registered. Please login."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email,
      password: hashedPassword,
      role
    });

    return res.redirect("/login");

  } catch (error) {
    console.error(error);
    return res.render("register", {
      error: "Something went wrong. Try again."
    });
  }
};


// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      req.session.message = "User not found. Please register.";
      return res.redirect("/login");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      req.session.message = "Wrong password. Please try again.";
      return res.redirect("/login");
    }

    req.session.user = {
      id: user._id,
      role: user.role
    };

    if (user.role === "student") {
      return res.redirect("/student/status");
    } else {
      return res.redirect("/admin/dashboard");
    }

  } catch (error) {
    console.error(error);
    req.session.message = "Something went wrong. Try again.";
    res.redirect("/login");
  }
};

// FORGOT PASSWORD (DEMO)
exports.forgotPassword = async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    req.session.message = "Email not registered.";
    return res.redirect("/forgot-password");
  }

  req.session.message = "Password reset link sent to your email (demo).";
  res.redirect("/login");
};
