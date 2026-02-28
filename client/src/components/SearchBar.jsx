// components/SearchBar.jsx
import React, { useState } from "react";
import { FiSearch, FiX } from "react-icons/fi";
import styled from "styled-components";
import axios from "axios";

const SearchBar = ({
  contacts,
  query,
  setQuery,
  setNewContact,
  setFilteredContacts,
  filteredContacts,
  groups,
  filteredGroups,
  setFilteredGroups,
}) => {
  const [searchText, setSearchText] = useState("");
  const token = localStorage.getItem("token");

  const isValidPhoneNumber = (number) => {
    const regex = /^(\+91)?[6-9]\d{9}$/;
    return regex.test(number);
  };

  const searchUserFromServer = async (text) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/users/search?phoneNo=${text}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log(res.data);
      setNewContact(res.data);
    } catch (err) {
      console.error("Search failed", err);
    }
  };

  const handleSearch = (text) => {
    console.log(text);
    setSearchText(text);
    setNewContact(null);

    if (!text.trim()) {
      setFilteredContacts(contacts);
      setFilteredGroups(groups);
    } else {
      let local = contacts.filter(
        (contact) =>
          contact.contactId.username
            .toLowerCase()
            .includes(text.toLowerCase()) ||
          String(contact.contactId.phoneNo) === String(text)
      );

      let localGroups = groups.filter((group) =>
        group.name.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredContacts(local);
      setFilteredGroups(localGroups);

      if ((!local || local.length === 0) && isValidPhoneNumber(text)) {
        searchUserFromServer(text);
      }
    }
  };

  const handleClear = () => {
    setQuery("");
    handleSearch("");
  };

  const handleChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    handleSearch(value);
  };

  return (
    <Wrapper>
      <div className="search-bar">
        <FiSearch className="icon-left" />
        <input
          type="text"
          placeholder="Search contacts..."
          value={query}
          onChange={handleChange}
        />

        {query && <FiX className="icon-right" onClick={handleClear} />}
      </div>
    </Wrapper>
  );
};

export default SearchBar;

const Wrapper = styled.div`
  padding: 0.5rem 1rem;
  background-color: #f0f0f0;

  .search-bar {
    position: relative;
    display: flex;
    align-items: center;
    background-color: white;
    border-radius: 10px;
    padding: 0.4rem 0.6rem;

    input {
      flex: 1;
      border: none;
      outline: none;
      background: transparent;
      padding-left: 1.8rem;
      padding-right: 1.8rem;
      font-size: 0.9rem;
    }

    .icon-left {
      position: absolute;
      left: 10px;
      color: gray;
      font-size: 1rem;
    }

    .icon-right {
      position: absolute;
      right: 10px;
      color: gray;
      font-size: 1rem;
      cursor: pointer;
    }
  }
`;
