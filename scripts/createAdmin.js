const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const crypto = require("crypto");

function hashPassword(plainText) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.scryptSync(plainText, salt, 64);
  return `${salt}:${derivedKey.toString("hex")}`;
}

const ALL_PERMISSIONS = [
  "manage_products",
  "manage_categories",
  "manage_brands",
  "manage_marketing",
  "manage_orders",
  "manage_shipping",
  "manage_admins",
  "view_analytics",
];

async function main() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) {
    console.error("❌ ملف .env.local غير موجود");
    process.exit(1);
  }

  const envContent = fs.readFileSync(envPath, "utf8");
  const uriMatch = envContent.match(/MONGODB_URI=(.+)/);
  if (!uriMatch) {
    console.error("❌ لم يتم العثور على MONGODB_URI داخل .env.local");
    process.exit(1);
  }

  const emailMatch = envContent.match(/ADMIN_EMAIL=(.+)/);
  const passMatch = envContent.match(/ADMIN_PASSWORD=(.+)/);

  const adminEmail = (
    process.argv[2] || (emailMatch ? emailMatch[1] : "admin@pharmaclick.dz")
  )
    .trim()
    .toLowerCase();
  const adminPassword = (
    process.argv[3] || (passMatch ? passMatch[1] : "nassimadmin")
  ).trim();
  const adminFullName = (
    process.argv[4] || "المدير العام (Super Admin)"
  ).trim();

  const uri = uriMatch[1].trim();

  console.log("🔄 جاري الاتصال بقاعدة بيانات متجر PharmaClick...");
  await mongoose.connect(uri, { dbName: "pharmaclick" });
  console.log(
    `✅ تم الاتصال بنجاح بقاعدة البيانات: [${mongoose.connection.name}]`,
  );

  const AdminSchema = new mongoose.Schema(
    {
      fullName: { type: String, required: true },
      email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
      },
      password: { type: String, required: true },
      phone: { type: String },
      role: {
        type: String,
        enum: ["super_admin", "manager", "staff"],
        default: "super_admin",
      },
      permissions: { type: [String], default: [] },
      isActive: { type: Boolean, default: true },
      lastLoginAt: { type: Date },
    },
    { timestamps: true },
  );

  const Admin = mongoose.models.Admin || mongoose.model("Admin", AdminSchema);

  const hashedPassword = hashPassword(adminPassword);

  let admin = await Admin.findOne({ email: adminEmail });
  if (admin) {
    admin.fullName = adminFullName;
    admin.password = hashedPassword;
    admin.role = "super_admin";
    admin.permissions = ALL_PERMISSIONS;
    admin.isActive = true;
    await admin.save();
    console.log(
      `✨ تم تحديث حساب المسؤول السوبر (Super Admin) بنجاح: [${admin.email}]`,
    );
  } else {
    admin = await Admin.create({
      fullName: adminFullName,
      email: adminEmail,
      password: hashedPassword,
      phone: "0655383701",
      role: "super_admin",
      permissions: ALL_PERMISSIONS,
      isActive: true,
    });
    console.log(
      `🎉 تم إنشاء حساب المسؤول السوبر (Super Admin) بنجاح: [${admin.email}]`,
    );
  }

  console.log("----------------------------------------------------");
  console.log("بيانات الدخول المعتمدة:");
  console.log(`- البريد الإلكتروني: ${adminEmail}`);
  console.log(`- كلمة المرور: ${adminPassword}`);
  console.log(`- الدور الإداري: ${admin.role}`);
  console.log(
    `- عدد الصلاحيات الممنوحة: ${admin.permissions.length} من أصل ${ALL_PERMISSIONS.length}`,
  );
  console.log("----------------------------------------------------");

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("❌ خطأ أثناء إنشاء حساب المسؤول:", err);
  process.exit(1);
});
