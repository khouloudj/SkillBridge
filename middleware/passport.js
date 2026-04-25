const User = require("../models/User");
const Company = require("../models/Company");
const Admin = require("../models/Admin");
const JwtStrategy = require("passport-jwt").Strategy;
const ExtractJwt = require("passport-jwt").ExtractJwt;
const passport = require("passport");

const opts = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.SecretOrKey,
};

passport.use(
  new JwtStrategy(opts, async (jwt_payload, done) => {
    try {
      // cherche dans User d'abord
      const user = await User.findById(jwt_payload._id).select("-password");
      if (user) return done(null, user);

      // cherche dans Company
      const company = await Company.findById(jwt_payload._id).select("-password");
      if (company) return done(null, company);

      // cherche dans Admin
      const admin = await Admin.findById(jwt_payload._id).select("-password");
      if (admin) return done(null, admin);

      return done(null, false);
    } catch (error) {
      console.log(error);
      return done(error, false);
    }
  })
);

module.exports = isAuth = () =>
  passport.authenticate("jwt", { session: false });