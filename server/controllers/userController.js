import User from "../models/User.js"
import { Contact } from "../models/Contacts.js"

export const searchUser = async (req, res, next) => {
    try {
        let phoneNo = req.query.phoneNo
        let currentUserId = req.user.userId

        const contact = await User.findOne({ phoneNo });
        if (!contact) {
            return res.status(404).json({ message: "User not found with this phone number." });
        }
        if (contact._id.toString() === currentUserId) {
            return res.status(400).json({ error: "Cannnot add yourself as a user" });
        }

        const existingContact = await Contact.findOne({
            userId: currentUserId,
            contactId: contact._id,
        });
        if (existingContact) {
            return res.status(200).json("Contact already exists")
        }
        return res.status(200).json(contact)

    } catch (err) {
        console.error("Error searching user:", err);
        return res.status(500).json({ error: "Failed to search users" });
    }
}

export const fetchUserDetails = async (req, res, next) => {
    try {
        const userId = req.user.userId
        const user = await User.findById(userId).select("username isAvatarImageSet avatarImage");
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        return res.status(200).json(user)
    } catch (e) {
        return res.status(500).json({ error: "Failed to fetch user details" });
    }
}
