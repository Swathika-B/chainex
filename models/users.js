const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  userType: String,
  userRole: String,
  username: String,
  email: String,
  phoneNumber: String,
  phoneNumberCountryCode: String,
  password: String,
  firstname: String,
  lastname: String,
  departmentId: { type: mongoose.Schema.Types.ObjectId, default: null },
  designation: String,
  description: { type: String, default: null },
  profilePicture: { type: String, default: null },
  address: { type: String, default: null },
  status: String,
  createdBy: mongoose.Schema.Types.ObjectId,
  updatedBy: mongoose.Schema.Types.ObjectId,
  createdAt: Date,
  updatedAt: Date,
  ipWhiteListingIps: { type: Array, default: null },
  ipWhiteListingIsEnabled: Boolean,
  supplierIdentity: { type: String, default: null },
  forgotPasswordExpiry: { type: Date, default: null },
  forgotPasswordToken: { type: String, default: null },
  orderlimit: { type: mongoose.Schema.Types.ObjectId, default: null },
  authenticateSecretDetails: { type: Object, default: null }
});

module.exports = mongoose.model('User', userSchema);
