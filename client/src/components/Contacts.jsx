import React, { useEffect, useState } from "react";
import { IoPersonCircle } from "react-icons/io5";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import axios from "axios";

import styled from "styled-components";

export default function Contacts(props) {
  const {
    filteredContacts,
    setCurrentChat,
    loading,
    isCreatingGroup,
    setSelectedMembers,
    selectedMembers,
    setIsGroupChat,
    setCurrentGroup,
  } = props;
  const token = localStorage.getItem("token");

  const changeCurrentChat = (index, contact) => {
    if (isCreatingGroup) {
      setSelectedMembers((prevMembers) => {
        if (!prevMembers.includes(contact.contactId._id)) {
          return [...prevMembers, contact.contactId._id];
        }
        return prevMembers;
      });
      console.log(selectedMembers);
    } else {
      setIsGroupChat(false);
      setCurrentChat(contact);
      setCurrentGroup(null);
    }
  };

  return (
    <>
      {token && (
        <Container>
          {/* <div className="contact-header">
            <div className="current-user">
              <div className="avatar">
                {currentUser?.avatarImage ? (
                  <img src={currentUser.avatarImage} alt="" />
                ) : (
                  <IoPersonCircle />
                )}
              </div>
              <div className="username">
                <h2>{currentUserName}</h2>
              </div>
            </div>
          </div> */}
          <div className="contacts">
            {filteredContacts.map((contact, index) => {
              return (
                <div
                  key={contact.contactId._id}
                  className={"contact"}
                  onClick={() => changeCurrentChat(index, contact)}
                >
                  <div className="avatar">
                    {loading && (
                      <Skeleton
                        circle
                        height="100%"
                        containerClassName="avatar-skeleton"
                      />
                    )}
                    {contact.contactId.avatarImage ? (
                      <img src={contact.contactId.avatarImage} alt="" />
                    ) : (
                      <IoPersonCircle />
                    )}
                  </div>
                  <div className="username">
                    {loading ? (
                      <Skeleton width={70} />
                    ) : (
                      <h3>{contact.contactId.username}</h3>
                    )}
                  </div>
                </div>
              );
            })}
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
