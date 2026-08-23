const User = require("../models/user");
const validate = require("../utils/validator");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Submission = require("../models/submission");
const redisClient = require("../config/redis");

const register = async (req, res) => {
  try {
    // validate the data;
    validate(req.body);
    const { firstName, emailId, password } = req.body;
    req.body.password = await bcrypt.hash(password, 10);

    //

    const user = await User.create(req.body);
    const token = jwt.sign(
      { _id: user._id, emailId: emailId, role: user.role },
      process.env.JWT_KEY,
      { expiresIn: 60 * 60 },
    );
    const reply = {
      firstName: user.firstName,
      emailId: user.emailId,
      _id: user._id,
      role: user.role,
    };
    res.cookie("token", token, { maxAge: 60 * 60 * 1000 });
    res.status(201).json({
      user: reply,
      message: "Registered Successfully",
    });
  } catch (err) {
    res.status(400).send("Error here: " + err);
  }
};

const login = async (req, res) => {
  try {
    const { emailId, password } = req.body;

    if (!emailId) throw new Error("Invalid Credentials");
    if (!password) throw new Error("Invalid Credentials");

    const user = await User.findOne({ emailId });

    const match = await bcrypt.compare(password, user.password);

    if (!match) throw new Error("Invalid Credentials");

    const token = jwt.sign(
      { _id: user._id, emailId: emailId, role: user.role },
      process.env.JWT_KEY,
      { expiresIn: 60 * 60 },
    );
    const reply = {
      firstName: user.firstName,
      emailId: user.emailId,
      _id: user._id,
      role: user.role,
    };
    res.cookie("token", token, { maxAge: 60 * 60 * 1000 });
    res.status(200).json({
      user: reply,
      message: "Logged In Succeessfully",
    });
  } catch (err) {
    res.status(401).send("Error: " + err);
  }
};

// logOut feature

const logout = async (req, res) => {
  try {
    const { token } = req.cookies;
    const payload = jwt.decode(token);

    // Delete demo account on logout
    const user = req.result;
    if (user?.isDemo) {
      await User.findByIdAndDelete(user._id);
      console.log("demo user")
    }


    //I will add Token to Redis blockList at set expiry
    await redisClient.set(`token:${token}`, "Blocked");
    await redisClient.expireAt(`token:${token}`, payload.exp);

    //clean the Cookies for the user, this is actuall loging out
    res.cookie("token", null, { expires: new Date(Date.now()) });
    res.send("Logged Out Succesfully");
  } catch (err) {
    res.status(503).send("Error: " + err);
  }
};

//adminregistration
const adminRegister = async (req, res) => {
  try {
    // validate the data;
    //   if(req.result.role!='admin')
    //     throw new Error("Invalid Credentials");
    // i will use middleware to verify role
    validate(req.body);
    const { firstName, emailId, password } = req.body;

    req.body.password = await bcrypt.hash(password, 10);
    req.body.role = "admin";

    const user = await User.create(req.body);
    //console.log(user);
    const token = jwt.sign(
      { _id: user._id, emailId: emailId, role: "admin" },
      process.env.JWT_KEY,
      { expiresIn: 60 * 60 },
    );
    res.cookie("token", token, { maxAge: 60 * 60 * 1000 });
    res.status(201).send("Registered as admin");
  } catch (err) {
    res.status(400).send("Error: " + err);
  }
};

const deleteProfile = async (req, res) => {
  try {
    const userId = req.result._id;

    await User.findByIdAndDelete(userId);

    // await Submissions.deleteMany({userId});

    res.status(200).send("Deleted Successfully");
  } catch (err) {
    res.status(500).send("Server Error: " + err);
  }
};

const createDemoUser = async (req, res) => {
  try {
    // Generate a unique demo identity
    const randomId = Math.random().toString(36).substring(2, 10);

    const firstName = `Demo_${randomId}`;
    const emailId = `demo_${randomId}@codeforge.demo`;

    // Generate a random password
    const password = Math.random().toString(36).slice(-12);

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Demo account expires after 2 hours
    const demoExpiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000);

    const user = await User.create({
      firstName,
      emailId,
      password: hashedPassword,
      role: "user",
      isDemo: true,
      demoExpiresAt,
    });

    // Create JWT using the same mechanism as normal login/register
    const token = jwt.sign(
      {
        _id: user._id,
        emailId: user.emailId,
        role: user.role,
      },
      process.env.JWT_KEY,
      {
        expiresIn: 60 * 60,
      }
    );

    const reply = {
      firstName: user.firstName,
      emailId: user.emailId,
      _id: user._id,
      role: user.role,
    };

    res.cookie("token", token, {
      maxAge: 60 * 60 * 1000,
    });

    res.status(201).json({
      user: reply,
      message: "Demo account created successfully",
    });
  } catch (err) {
    res.status(400).send("Error creating demo account: " + err.message);
  }
};

module.exports = { register, login, logout, adminRegister, deleteProfile , createDemoUser };
