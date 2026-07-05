import dotenv from "dotenv";
import { v2 as cloudinary } from "cloudinary";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_KEY,
  api_secret: process.env.CLOUD_SECRET,
});

async function test() {
  try {
    const result = await await cloudinary.uploader.upload("./test.jpg");

    console.log(result);
  } catch (error: any) {
  console.log("ERROR:");
  console.log(error);
  console.log(error.message);
  console.log(error.http_code);
}
}

test();