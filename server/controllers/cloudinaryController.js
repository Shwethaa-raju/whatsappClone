import cloudinary from "../config/cloudinary.js";

const handleUpload = async (file) => {
    const res = await cloudinary.uploader.upload(file, {
        resource_type: "auto",
    });
    return res;
}

export const uploadController = async (req, res) => {
    try {
        const b64 = Buffer.from(req.file.buffer).toString("base64");
        let dataURI = "data:" + req.file.mimetype + ";base64," + b64;
        const cldRes = await handleUpload(dataURI);
        res.json(cldRes);
    }
    catch (error) {
        console.log("Error occured in cloudinary upload : ", error);
        res.send({ message: error.message, });
    }
}
