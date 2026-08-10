import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error("Provide a department password of at least 10 characters.");
  console.error('Example: npm run password:hash -- "A-strong-department-password"');
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
console.log(hash);
