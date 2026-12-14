import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { User, IUser } from "../models/User";
import { UserRole } from "../types";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  phone?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export const initAdminUser = async (): Promise<void> => {
  try {
    const adminEmail = (process.env.ADMIN_EMAIL || "admin@tawtheeq.edu").trim().toLowerCase();
    const adminPassword = (process.env.ADMIN_PASSWORD || "AdminPassword123!").trim();

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(adminPassword, salt);

    const existing = await User.findOne({ email: adminEmail });
    if (!existing) {
      await User.create({
        name: "Shaykh Al-Admin (Director)",
        email: adminEmail,
        passwordHash,
        role: "ADMIN",
        phone: "+966500000000",
      });
      console.log(`[Database] Initialized default admin user: ${adminEmail}`);
    } else {
      existing.role = "ADMIN";
      existing.passwordHash = passwordHash;
      await existing.save();
      console.log(`[Database] Synchronized default admin credentials: ${adminEmail}`);
    }
  } catch (err: any) {
    console.error(`[Database] Error initializing default admin: ${err.message}`);
  }
};

export const registerUser = async (input: RegisterInput) => {
  const email = input.email.trim().toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    const error: any = new Error("User with this email already exists");
    error.statusCode = 409;
    throw error;
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(input.password.trim(), salt);

  const user = await User.create({
    name: input.name.trim(),
    email,
    passwordHash,
    role: input.role || "STUDENT",
    phone: input.phone?.trim(),
  });

  const secret: jwt.Secret = process.env.JWT_SECRET || "tawtheeq_jwt_super_secret_key_1446_ah";
  const token = jwt.sign(
    { userId: user._id.toString(), role: user.role, email: user.email },
    secret,
    { expiresIn: (process.env.JWT_EXPIRES_IN || "7d") as any }
  );

  return { user, token };
};

export const loginUser = async (input: LoginInput) => {
  const email = input.email.trim().toLowerCase();
  const password = input.password.trim();

  const user = await User.findOne({ email });
  if (!user) {
    const error: any = new Error("Invalid credentials - user does not exist");
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    const error: any = new Error("Invalid credentials - incorrect password");
    error.statusCode = 401;
    throw error;
  }

  const secret: jwt.Secret = process.env.JWT_SECRET || "tawtheeq_jwt_super_secret_key_1446_ah";
  const token = jwt.sign(
    { userId: user._id.toString(), role: user.role, email: user.email },
    secret,
    { expiresIn: (process.env.JWT_EXPIRES_IN || "7d") as any }
  );

  return { user, token };
};

export const getUserById = async (id: string) => {
  return User.findById(id);
};

export const requestPasswordReset = async (emailInput: string) => {
  const email = emailInput.trim().toLowerCase();
  const user = await User.findOne({ email });

  if (!user) {
    const error: any = new Error("No account found with that email address");
    error.statusCode = 404;
    throw error;
  }

  const rawCode = String(crypto.randomInt(100000, 999999));
  const tokenHash = crypto.createHash("sha256").update(rawCode).digest("hex");

  user.resetPasswordToken = tokenHash;
  user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
  await user.save();

  const hasEmailTransport = Boolean(process.env.SMTP_HOST);
  // If no SMTP transport is configured, provide one-time code for self-service verification on non-admin accounts
  // or when not in strict SMTP mode so the reset workflow can be completed end-to-end.
  const canExposePreview = !hasEmailTransport && (user.role !== "ADMIN" || process.env.NODE_ENV !== "production");

  return {
    message: hasEmailTransport
      ? "A 6-digit password reset code has been sent to your email."
      : user.role === "ADMIN" && process.env.NODE_ENV === "production"
      ? "Reset code generated. Please contact the system administrator or configure SMTP to receive admin reset codes."
      : "Verification code generated (email delivery is not configured on this server).",
    ...(canExposePreview ? { resetCode: rawCode } : {}),
    expiresInMinutes: 15,
  };
};

export const resetPasswordWithToken = async (emailInput: string, tokenInput: string, newPassword: string) => {
  const email = emailInput.trim().toLowerCase();
  const tokenHash = crypto.createHash("sha256").update(tokenInput.trim()).digest("hex");

  const user = await User.findOne({
    email,
    resetPasswordToken: tokenHash,
    resetPasswordExpires: { $gt: new Date() },
  });

  if (!user) {
    const error: any = new Error("Invalid or expired password reset verification code");
    error.statusCode = 400;
    throw error;
  }

  const salt = await bcrypt.genSalt(10);
  user.passwordHash = await bcrypt.hash(newPassword.trim(), salt);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  return { message: "Password has been reset successfully. You can now log in with your new password." };
};
