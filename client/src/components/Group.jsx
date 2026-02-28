import React, { useState, useEffect } from "react";
import axios from "axios";
import { IoPersonCircle } from "react-icons/io5";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import styled from "styled-components";

const Group = ({
  loading,
  setCurrentGroup,
  setIsGroupChat,
  filteredGroups,
  setCurrentChat,
}) => {
  // const [token, setToken] = useState(localStorage.getItem("token"));

  const changeCurrentGroup = (index, group) => {
    setIsGroupChat(true);
    setCurrentGroup(group);
    setCurrentChat(null);
  };

  return (
    <Container>
      <div className="groups">
        {filteredGroups.map((group, index) => {
          return (
            <div
              key={group._id}
              className="group"
              onClick={() => changeCurrentGroup(index, group)}
            >
              <div className="avatar">
                {loading && (
                  <Skeleton
                    circle
                    height="100%"
                    containerClassName="avatar-skeleton"
                  />
                )}
                {group.avatarImage ? (
                  <img src={group.avatarImage} alt="" />
                ) : (
                  <IoPersonCircle />
                )}
              </div>
              <div className="username">
                {loading ? <Skeleton width={70} /> : <h3>{group.name}</h3>}
              </div>
            </div>
          );
        })}
      </div>
    </Container>
  );
};

const Container = styled.div`
  height: auto;
  display: flex;
  flex-direction: column;
  background-color: white;
  overflow: hidden;

  .groups {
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

    .group {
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
export default Group;
