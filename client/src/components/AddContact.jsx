import React, { useEffect, useState } from "react";
import { IoPersonCircle } from "react-icons/io5";
import { FaUserPlus } from "react-icons/fa";
import styled from "styled-components";
import axios from "axios";

export default function AddContact(props) {
  const { newContact, setNewContact, setQuery, getContactsAndGroups } = props;
  const token = localStorage.getItem("token");

  const addNewContact = async () => {
    console.log("Add new contact called");
    const res = await axios.post(
      "http://localhost:5000/api/contacts/add-contact",
      { contactId: newContact._id },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    console.log(res);
    setNewContact(null);
    setQuery("");
    await getContactsAndGroups();
  };

  return (
    <>
      {newContact && (
        <Container>
          <div className="contacts">
            <div key={newContact._id} className="contact">
              <div className="avatar">
                {newContact.avatarImage ? (
                  <img src={newContact.avatarImage} alt="" />
                ) : (
                  <IoPersonCircle />
                )}
              </div>
              <div className="username">
                <h3>{newContact.username}</h3>
              </div>
              <div
                className="add-icon"
                onClick={addNewContact}
                title="Add Contact"
              >
                <FaUserPlus />
              </div>
            </div>
          </div>
        </Container>
      )}
    </>
  );
}

const Container = styled.div`
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: white;
  overflow: hidden;

  .contact-header {
    padding: 0.75rem 1rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: #ededed;
  }

  .contacts {
    flex: 1;
    overflow-y: auto;
    padding: 0.5rem 0;

    &::-webkit-scrollbar {
      width: 0.2rem;
    }
    &::-webkit-scrollbar-thumb {
      background-color: #ffffff39;
      border-radius: 1rem;
    }

    .contact {
      background-color: #ffffff34;
      min-height: 3rem;
      cursor: pointer;
      width: 100%;
      padding: 0.4rem;
      display: flex;
      gap: 1rem;
      align-items: center;
      transition: 0.3s ease-in-out;

      .avatar {
        img {
          height: 3rem;
          width: 3rem;
          border-radius: 50%;
        }
        svg {
          color: #a0a0a0;
          font-size: 3rem;
        }
      }

      .username h3 {
        color: black;
      }
    }

    .selected {
      background-color: lightgrey;
    }
  }

  .current-user {
    padding: 0.5rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    background-color: #f0f0f0;

    .avatar img {
      height: 2rem;
    }

    .username h2 {
      color: grey;
    }

    button {
      border: none;
      background: none;
      cursor: pointer;
    }
  }

  @media screen and (min-width: 720px) and (max-width: 1080px) {
    .username h2 {
      font-size: 1rem;
    }
  }
`;
