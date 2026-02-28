import Group from '../models/Group.js';

export const createGroup = async (req, res) => {
  try {
    const { name, members } = req.body;

    if (!name || !members || members.length < 1) {
      return res.status(400).json({ message: 'Group name and at least 2 members required' });
    }

    const group = await Group.create({
      name,
      members: [...members, req.user.userId],
      admin: req.user.userId,
    });

    res.status(201).json(group);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getUserGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user.userId });
    res.json(groups);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
