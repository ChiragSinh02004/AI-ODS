import api from "./api";

// ==========================================
// REGISTRATION
// ==========================================

// Step 1: Send OTP to email
export const sendRegistrationOTP = async (email) => {
  const response = await api.post("/users/register/send-otp/", { email });
  return response.data;
};

// Step 2: Verify OTP and create account
export const verifyAndRegister = async (email, otp, name, password, phone = "") => {
  const response = await api.post("/users/register/verify/", {
    email,
    otp,
    name,
    password,
    phone: phone,
  });
  return response.data;
};

// ==========================================
// LOGIN
// ==========================================

export const login = async (email, password) => {
  const response = await api.post("/users/login/", { email, password });
  return response.data;
};

// ==========================================
// FORGOT PASSWORD
// ==========================================

// Step 1: Send OTP for password reset
export const sendForgotPasswordOTP = async (email) => {
  const response = await api.post("/users/forgot-password/send-otp/", { email });
  return response.data;
};

// Step 2: Verify OTP and reset password
export const resetPassword = async (email, otp, newPassword) => {
  const response = await api.post("/users/forgot-password/reset/", {
    email,
    otp,
    new_password: newPassword,
  });
  return response.data;
};

// ==========================================
// USER PROFILE
// ==========================================

export const getCurrentUser = async () => {
  const response = await api.get("/users/me/");
  return response.data;
};

export const updatePhoneNumber = async (phoneNumber) => {
  const response = await api.put("/users/profile/update-phone/", {
    phone_number: phoneNumber,
  });
  return response.data;
};