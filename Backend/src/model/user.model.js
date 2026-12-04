import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const refreshTokenSchema = new mongoose.Schema(
    {
        tokenHash: {
            type: String,
            required: true,
            index: true,
        },
        familyId: {
            type: String,
            default: "",
        },
        createdAt: {
            type: Date,
            default: Date.now,
        },
        userAgent: {
            type: String,
            default: "",
        },
        ipAddress: {
            type: String,
            default: "",
        },
    },
    { _id: true }
);

const otpSubSchema = new mongoose.Schema(
    {
        codeHash: {
            type: String,
            default: null,
        },
        expiresAt: {
            type: Date,
            default: null,
        },
        attempts: {
            type: Number,
            default: 0,
        },
    },
    { _id: false }
);

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            trim: true,
            unique: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            required: function () {
                return this.authProvider === "local";
            },
            minlength: 6,
            default: null,
        },
        authProvider: {
            type: String,
            enum: ["local", "google", "github"],
            default: "local",
        },
        googleId: {
            type: String,
            default: null,
            index: true,
        },
        githubId: {
            type: String,
            default: null,
            index: true,
        },
        avatar: {
            type: String,
            default: "",
        },
        verified: {
            type: Boolean,
            default: false,
        },
        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user",
        },
        emailOtp: {
            type: otpSubSchema,
            default: () => ({}),
        },
        loginOtp: {
            type: otpSubSchema,
            default: () => ({}),
        },
        resetPasswordOtp: {
            type: otpSubSchema,
            default: () => ({}),
        },
        refreshTokens: [refreshTokenSchema],
    },
    { timestamps: true }
);

// Hash password before saving
userSchema.pre("save", async function () {
    if (!this.isModified("password") || !this.password) return;
    this.password = await bcrypt.hash(this.password, 10);
});

// Compare plain password against bcrypt hash
userSchema.methods.comparePassword = function (candidatePassword) {
    if (!this.password) return Promise.resolve(false);
    return bcrypt.compare(candidatePassword, this.password);
};

const userModel = mongoose.model("User", userSchema);

export default userModel;
