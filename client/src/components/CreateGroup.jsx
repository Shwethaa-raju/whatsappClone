import React, { useEffect, useState } from "react";
import { FiCheck } from "react-icons/fi"; // Icons
import { showError } from "../utils/toast";
import axios from "axios";

const CreateGroup = ({
  setIsCreatingGroup,
  contacts,
  selectedMembers,
  setSelectedMembers,
  getContactsAndGroups,
  socket,
}) => {
  const [token, setToken] = useState(localStorage.getItem("token"));

  const [groupName, setGroupName] = useState("");

  const resetGroupState = () => {
    setGroupName("");
    setSelectedMembers([]);
    setIsCreatingGroup(false);
  };

  const createGroup = async () => {
    if (!groupName || selectedMembers.length < 1) {
      showError("Enter a group name and select at least 2 members");
      return;
    }

    try {
      const { data } = await axios.post(
        "http://localhost:5000/api/group",
        {
          name: groupName,
          members: selectedMembers,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      resetGroupState();
      await getContactsAndGroups();

      socket.emit("group_created", data);
    } catch (err) {
      showError(err.response?.data?.message || "Group creation failed");
    }
  };

  return (
    <div className="p-2 bg-gray-100 rounded space-y-2">
      <input
        type="text"
        className="w-full px-2 py-1 border rounded"
        placeholder="Group Name"
        value={groupName}
        onChange={(e) => setGroupName(e.target.value)}
      />
      <div id="selectedMembers" className="flex flex-wrap gap-1">
        {selectedMembers.map((id) => {
          const user = contacts.find((c) => c.contactId._id === id);
          console.log(user);
          return (
            <span
              key={id}
              className="bg-blue-100 text-sm px-2 py-1 rounded-full"
            >
              {user.contactId.username}
            </span>
          );
        })}
      </div>
      <button onClick={createGroup}>
        <FiCheck size={20} className="text-green-600" />
      </button>
    </div>
  );
};

export default CreateGroup;
