"use client";

import { useEffect, useRef, useState } from "react";
import "./style.scss";
import { useRouter } from "next/navigation";
import ApiClient from "../../methods/api/apiClient";
import crendentialModel from "../../models/credential.model";
import methodModel from "@/methods/methods";
import axios from "axios";
import { ConnectSocket, SocketURL } from "./socket";
import moment from "moment";
import environment from "@/environment";
import { Navbar, Dropdown, Button, Modal } from "react-bootstrap";
import Zoom from "react-medium-image-zoom";
import "react-medium-image-zoom/dist/styles.css";
import loader from "@/methods/loader";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import Layout from "../components/global/layout";

export default function Chat() {
  const user = crendentialModel.getUser();
  const router = useRouter();
  const [chat, setChat] = useState([]);
  const [picLoader, setPicLoader] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [settingData, setSettingData] = useState([]);
  const [id, setId] = useState("");
  const [chatMsg, setChatMsg] = useState("");
  const [roomId, setRoomId] = useState("");
  const [chatWith, setChatWith] = useState("");
  const [filters, setFilter] = useState({ search: "" });
  const [isImage, setImage] = useState(false);
  const [chatList, setChatList] = useState([]);
  const [status, setStatus] = useState("");
  const [isOnline, setIsOnline] = useState(false);
  const [affiliate, setAffiliate] = useState([]);
  const [activeData, setActiveData] = useState([]);
  const [show, setShow] = useState(false);
  const [addMembers, setAddMembers] = useState();
  const [addMembershow, setAddMemberShow] = useState(false);
  const [chatMembers, setChatMembers] = useState([]);
  const [nextpage, setnextPage] = useState(false);
  const [group, setGroup] = useState({
    image: "",
    group_name: "",
    users: [
      {
        user_id: user?.id,
        role: "admin",
      },
    ],
  });
  const [onlineUserId, setOnlineUserId] = useState(null);
  const [offlineUserId, setOfflineUserId] = useState(null);
  const imageExtensions = ["jpg", "jpeg", "png", "gif", "bmp"];
  const [submitGroup, setSummitGroup] = useState(false);
  const [filteredArray, setFilteredArray] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [uploadModalShow, setUploadModalShow] = useState(false);
  const [uploadType, setUploadType] = useState("");
  const [showAffiliatesModal, setShowAffiliatesModal] = useState(false);
  const [affiliatesSearch, setAffiliatesSearch] = useState("");
  const [allAffiliates, setAllAffiliates] = useState([]);
  const [activeAffiliateId, setActiveAffiliateId] = useState(null);
  const activeAffiliateRef = useRef(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredAffiliates, setFilteredAffiliates] = useState([]);
  const [originalArray, setOriginalArray] = useState([]);
  const [filteredArrayAdd, setFilteredArrayAdd] = useState([]);

  console.log(filteredAffiliates, "filteredAffiliates");

  useEffect(() => {
    setOriginalArray(allAffiliates);
  }, [allAffiliates]);

  useEffect(() => {
    if (originalArray.length > 0) {
      setFilteredArrayAdd(originalArray);
    }
  }, [originalArray]);

  useEffect(() => {
    setFilteredAffiliates(allAffiliates || []);
  }, [allAffiliates]);

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);

    if (term === "") {
      setFilteredAffiliates(allAffiliates || []);
    } else {
      const affiliates = allAffiliates || [];
      const filtered = affiliates
        .map((affiliate) => ({
          ...affiliate,
          // Add a score for sorting (2: starts with term, 1: contains term)
          matchScore: affiliate.fullName.toLowerCase().startsWith(term)
            ? 2
            : affiliate.fullName.toLowerCase().includes(term)
            ? 1
            : 0,
        }))
        .filter((affiliate) => affiliate.matchScore > 0)
        .sort((a, b) => b.matchScore - a.matchScore);

      setFilteredAffiliates(filtered.map(({ matchScore, ...rest }) => rest));
    }
  };

  const handleAffiliatesModalShow = () => {
    getAllAffiliates();
    setShowAffiliatesModal(true);
  };

  const handleUserId = (id) => {
    localStorage.setItem("chatId", id);
    setActiveAffiliateId(id);
    window.location.reload();
  };

  ConnectSocket.on("user-online", (data) => {
    // console.log(data,"daataaOnline")
    setOnlineUserId(data?.data?.user_id);
  });
  ConnectSocket.on("user-offline", (data) => {
    // console.log(data,"daataaOffline")
    setOfflineUserId(data?.data?.user_id);
  });
  const filteredChatList = chatList?.filter((itm) => {
    if (!itm?.isGroupChat) {
      return itm?.room_members[0]?.user_name
        ?.toLowerCase()
        .includes(searchText.toLowerCase());
    } else {
      return itm?.room_name?.toLowerCase().includes(searchText.toLowerCase());
    }
  });

  const sortFilterData = [...filteredChatList].sort((a, b) => {
    const aName = a.isGroupChat
      ? a.room_name?.toLowerCase() || ""
      : a.room_members[0]?.user_name?.toLowerCase() || "";
    const bName = b.isGroupChat
      ? b.room_name?.toLowerCase() || ""
      : b.room_members[0]?.user_name?.toLowerCase() || "";

    const aStart = aName.startsWith(searchText) ? 0 : 1;
    const bStart = bName.startsWith(searchText) ? 0 : 1;

    if (aStart !== bStart) {
      return aStart - bStart;
    }
    return aName.localeCompare(bName, undefined, { sensitivity: "base" });
  });

  const getAllAffiliates = () => {
    ApiClient.get(
      `users/list?role=${
        user?.role == "brand" ? "affiliate" : "brand"
      }&isDeleted=false`
    ).then((res) => {
      if (res.success) {
        setAllAffiliates(res?.data?.data);
      }
    });
  };

  useEffect(() => {
    getAllAffiliates();
    ConnectSocket.connect();
  }, []);

  useEffect(() => {
    ApiClient.get("settings").then((res) => {
      if (res.success) {
        setSettingData(res?.data);
      }
    });
  }, []);

  useEffect(() => {
    filterArrays();
  }, [affiliate, chatMembers]);

  const filterArrays = () => {
    const secondArrayIds = chatMembers.map((item) => item.user_id);

    const filtered = allAffiliates.filter(
      (item) => !secondArrayIds.includes(item.id)
    );

    setFilteredArray(filtered);
  };

  const activeUser = activeData?.room_members?.flatMap((data) => {
    return {
      user_id: data?.user_id,
      user_image: data?.user_image,
      user_name: data?.user_name,
      room_name: activeData?.room_name,
      room_id: activeData?.room_id,
      isOnline: data?.isOnline,
    };
  });

  // console.log(activeUser, "activeData----------------")

  const uploadGroupImage = (e) => {
    // setForm({ ...form, baseImg: e.target.value })
    let files = e.target.files;
    let file = files.item(0);
    // loader(true)
    setPicLoader(true);
    ApiClient.postFormData("upload/image?modelName=users", {
      file: file,
      modelName: "users",
    }).then((res) => {
      if (res.data) {
        let image = res?.data?.fullpath;
        setGroup({ ...group, image: `images/users/${image}` });
      }
      setPicLoader(false);
    });
  };

  useEffect(() => {
    const id = localStorage.getItem("chatId");
    setId(id);
  }, []);

  const handleInputChange = (e) => {
    const { name, value, checked } = e.target;

    if (name === "group_name") {
      setGroup({
        ...group,
        [name]: value,
      });
    } else {
      let updatedUsers;
      if (checked) {
        updatedUsers = [...group.users, { user_id: value }];
      } else {
        updatedUsers = group.users.filter((user) => user.user_id !== value);
      }

      setGroup({
        ...group,
        users: updatedUsers,
      });
    }
  };

  const handleAddMemberInputChange = (e) => {
    const { name, value, checked } = e.target;

    let updatedUsers;

    if (checked) {
      updatedUsers = addMembers?.updatedUsers
        ? [...addMembers.updatedUsers, value]
        : [value];
    } else {
      updatedUsers = addMembers?.updatedUsers?.filter((id) => id !== value);
    }

    setAddMembers({
      ...addMembers,
      updatedUsers: updatedUsers,
    });
  };

  const getAffiliate = (p = {}) => {
    ApiClient.get(
      `users/list?role=affiliate&createBybrand_id=${user?.id}&isDeleted=false`
    ).then((res) => {
      if (res.success) {
        setAffiliate(res?.data?.data);
      }
    });
  };

  useEffect(() => {
    getAffiliate();
  }, [id]);

  const bootemel = useRef();
  const scrollToBottom = () => {
    bootemel?.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat, id]);

  useEffect(() => {
    if (activeAffiliateRef.current) {
      activeAffiliateRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [activeAffiliateId, chatList]);

  // useEffect(() => {
  //   let proposaldataa = JSON.parse(localStorage.getItem("proposal"));

  //   setProposalData(proposaldataa);
  // }, []);

  const deleteChatEveryone = (msgId) => {
    let payload = {
      type: "delete_for_everyone",
      message_id: msgId,
    };

    ConnectSocket.emit("delete-message", payload);
    const updatedMessages = chat.filter((message) => message._id !== msgId);
    setChat(updatedMessages);
  };

  const deleteChatForme = (msgId) => {
    let payload = {
      type: "delete_for_me",
      message_id: msgId,
    };

    ConnectSocket.emit("delete-message", payload);
    const updatedMessages = chat.filter((message) => message._id !== msgId);
    setChat(updatedMessages);
  };

  const TypingStatus = () => {
    let payload = {
      typing: true,
    };

    ConnectSocket.emit("typing", payload);
  };

  const profileData = () => {
    if (id) {
      ApiClient.get(`user/detail`, { id: id }).then((res) => {
        if (res.success) {
          // console.log({ details: res.data });
          setChatWith({ ...res.data });
        }
      });
    }
  };

  useEffect(() => {
    profileData();
  }, [chat, id]);

  const getChatList = (p = {}) => {
    let url = `${SocketURL}chat/user/recent-chats/all?user_id=${
      user?.id
    }&login_user_id=${user?.id}&search=${!p?.search ? "" : p?.search}&support=false`;
    axios.get(url, filters).then((res) => {
      if (res.data.success) {
        setChatList(res?.data?.data?.data);
      }
    });
  };

  const getGroupListMember = (id) => {
    if (id) {
      let url = `${SocketURL}chat/user/room-members/all?room_id=${id}&isGroupChat=true`;
      axios.get(url).then((res) => {
        if (res.data.success) {
          setChatMembers(res?.data?.data?.data);
        }
      });
    }
  };

  const deleteGroup = () => {
    let url = `${SocketURL}chat/user/group?room_id=${roomId}`;
    axios.delete(url).then((res) => {
      if (res.data.success) {
        toast.success("Leaved Group Successfully");
        getChatList();
        handleAddMemberClose();
        setRoomId("");
      }
    });
  };

  useEffect(() => {
    getGroupListMember();
  }, []);

  // const getChatGroupList = (p = {}) => {
  //   let url = `${SocketURL}chat/user/recent-chats/all?user_id=${user?.id}&login_user_id=${user?.id}&isGroupChat=true&search=${filters?.search}`
  //   axios.get(url, filter).then((res) => {
  //     if (res.data.success) {
  //       setChatGroupList(res?.data?.data?.data);
  //     }
  //   });
  // };

  const deleteMember = (userId, roomId) => {
    const payload = {
      user_id: userId,
      room_id: roomId,
    };
    let url = `${SocketURL}chat/user/group/remove-member`;
    axios.put(url, payload).then((res) => {
      if (res?.data?.success) {
        toast.success("Delete Group Successfully");
        getGroupListMember(roomId);
        getChatList();
      }
    });
  };

  const remove = () => {
    let url = "chat/user/group/remove-member";

    const payload = {
      user_id: user?.id,
      room_id: roomId,
    };

    Swal.fire({
      title: "Are you sure?",
      text: "You want to Leave this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Yes, Leave it!",
    }).then((result) => {
      if (result.isConfirmed) {
        loader(true);
        axios.put(SocketURL + url, payload).then((res) => {
          // console.log(res?.data?.success, "]]]]]]]")
          if (res?.data?.success) {
            toast.success("Leaved Group Successfully");
            loader(false);
            getChatList();
            handleAddMemberClose();
            setRoomId("");
          }
        });
      }
    });
  };

  useEffect(() => {
    if (!activeUser) {
      setActiveData(chatWith);
    }
  }, [chat]);

  const filter = (p = {}) => {
    setFilter({ ...filters, ...p });
    getChatList({ ...p });
  };

  useEffect(() => {
    if (!user?.access_token) {
      router.push("/login");
    }
  }, []);

  const getDay = (time) => {
    let today = new Date();

    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    let todayform = moment(today).format("DD-MM-YYYY");
    let Yesterdayform = moment(yesterday).format("DD-MM-YYYY");
    let dateform = moment(time).format("DD-MM-YYYY");

    let date =
      todayform == dateform
        ? "Today"
        : Yesterdayform == dateform
        ? "Yesterday"
        : dateform;

    return date;
  };

  const isURL = (text) => {
    const containsDocuments = text?.includes("documents/");
    return containsDocuments;
  };

  useEffect(() => {
    const handleReceiveMessage = (newdata) => {
      console.log("[Socket] receive-message:", newdata);
      const data = newdata?.data || newdata;
      const payload = {
        sender_name: data?.sender_name,
        sender_image: data?.image,
        chat_file: data?._doc?.chat_file,
        content: data?._doc?.content ?? data?.content,
        createdAt: data?._doc?.createdAt ?? data?.createdAt,
        invitation_id: data?._doc?.invitation_id ?? data?.invitation_id,
        media: data?._doc?.media ?? data?.media,
        room_id: data?._doc?.room_id ?? data?.room_id,
        sender: data?._doc?.sender ?? data?.sender,
        type: data?._doc?.type ?? data?.type,
        updatedAt: data?._doc?.updatedAt ?? data?.updatedAt,
        _id: data?._doc?._id ?? data?._id,
      };
      const incomingRoomId = data?._doc?.room_id || data?.room_id;
      if (localStorage.getItem("roomId") == incomingRoomId) {
        setChat((prevChat) => [...prevChat, payload]);
      }
    };

    ConnectSocket.on("receive-message", handleReceiveMessage);
    return () => {
      ConnectSocket.off("receive-message", handleReceiveMessage);
    };
  }, []);

  useEffect(() => {
    ConnectSocket.on(`delete-message`, (data) => {
      userMessage(data?.data?.room_id, data?.data?.user_id);
      getChatList();
    });
  }, []);

  useEffect(() => {
    ConnectSocket.emit("user-online", {
      user_id: user?.id,
      ...(user?.sub_domain ? { tenant: user.sub_domain } : {}),
    });
    ConnectSocket.on(`user-online`, (data) => {
      const newdata = data?.data?.user_id;
      setIsOnline(true);
      setStatus(newdata);
    });
  }, []);

  const joinRoom = (jId) => {
    const payload = {
      room_id: jId,
      user_id: user.id,
      ...(user?.sub_domain ? { tenant: user.sub_domain } : {}),
    };
    ConnectSocket.emit("join-room", payload);
  };

  const uploadImage = (e) => {
    let files = e.target.files;
    if (!files || files.length === 0) return;

    let file = files[0];
    const fileExtension = file?.name?.split(".").pop().toLowerCase();
    let isImage = imageExtensions.includes(fileExtension);

    // Check file size
    const maxSize = isImage ? 5 * 1024 * 1024 : 10 * 1024 * 1024; // 5MB for images, 10MB for docs
    if (file.size > maxSize) {
      toast.error(
        `File too large! Maximum size is ${isImage ? "5MB" : "10MB"}`
      );
      return;
    }

    setImage(true);

    let url = isImage
      ? "upload/image?modelName=users"
      : "upload/document?modelName=documents";

    ApiClient.postFormData(url, { file: file })
      .then((res) => {
        if (res.success) {
          let image = res.data.fullpath;
          const payload = {
            room_id: roomId,
            type: "TEXT",
            sender: user.id,
            content: isImage
              ? `images/users/${image}`
              : `documents/${res?.data?.imagePath}`,
            fileName: file.name,
          };
          ConnectSocket.emit(`send-message`, payload);
          setChatMsg("");
        }
        setImage(false);
      })
      .catch((err) => {
        setImage(false);
        toast.error("Upload failed. Please try again.");
      });
  };

  const handelSubmit = (e) => {
    e.preventDefault();

    if (!chatMsg?.trim()) {
      return;
    }

    const payload = {
      room_id: roomId,
      type: "TEXT",
      sender: user.id,
      content: chatMsg,
      // proposal_id: proposaldata?._id,
      // campaign_id: proposaldata?.campaign_id,
      // chat_file:fileName
    };
    ConnectSocket.emit(`send-message`, payload);
    setChatMsg("");
  };

  const userMessage = (roomuid, u_id) => {
    axios
      .get(
        `${SocketURL}chat/user/message/all?room_id=${roomuid}&user_id=${
          u_id || id
        }&login_user_id=${user?.id}`
      )
      .then((res) => {
        if (res?.data.success) {
          setChat(res.data.data.data);
          // chatRef.current = res.data.data.data;
        }
      });
  };

  const getData = () => {
    if (id) {
      const payload = {
        chat_by: user?.id,
        chat_with: id,
      };
      // loader(true);

      axios.post(`${SocketURL}chat/user/join-group`, payload).then((res) => {
        if (res?.data?.success) {
          const data = res.data;
          // // console.log(res?.data,"=----------")
          setRoomId(res.data.data.room_id);
          userMessage(data.data.room_id, data?.room_members?.[0]?.user_id);
          joinRoom(data.data.room_id);
          localStorage.setItem("roomId", data.data.room_id);
          // loader(false);
        }
      });
    }
  };

  useEffect(() => {
    getChatList();
    // getChatGroupList()
  }, [chatMsg, id]);

  useEffect(() => {
    getData();
  }, [id]);

  // modal

  const handleClose = () => setShow(false);
  const handleShow = () => {
    setShow(true);
    setSearchTerm("");
    getAllAffiliates();
  };

  const handleGroup = () => {
    if (!group?.group_name) {
      setSummitGroup(true);
      return;
    }
    loader(true);
    axios.post(`${SocketURL}chat/user/group/create`, group).then((res) => {
      if (res?.data?.success) {
        //  getData()
        // getChatGroupList()
        getChatList();
        setGroup([]);
        setnextPage(false);
        loader(false);
      }
    });
    loader(false);
    handleClose();
  };

  const addMember = () => {
    const payload = {
      group_id: activeData?.room_id || roomId,
      admin_id: activeData?.user_id || activeData?._id || activeData?.id,
      users: addMembers?.updatedUsers,
    };

    axios
      .post(`${SocketURL}chat/user/group/add-member`, payload)
      .then((res) => {
        if (res?.data?.success) {
          //  getData()
          getChatList();
          // getChatGroupList()
          setAddMembers({});
          setnextPage(false);
        }
      });
    handleAddMemberClose();
  };

  const handleAddMemberClose = () => {
    setAddMemberShow(false);
  };

  const handleAddMemberGroup = () => {
    setAddMemberShow(true);
    getGroupListMember();
    getAllAffiliates();
  };

  // const handleUserId = (id) => {
  //   localStorage.setItem("chatId", id)
  //   window.location.reload()
  // }

  return (
    <>
      {/* <Header settingData={settingData} /> */}
      <Layout title="Chat" description="Chat" name={"Chats"}>
        <div className="px-2 chat-bg-main">
          <div className="chat-bg">
            <div className="row h-100">
              <div className="col-lg-5">
                {/* original all chata */}
                <div className="conversations mb-4  d-lg-block ">
                  <div className="card p-2 h-100">
                    <div
                      className="card-header pl-0 pr-0 p-0 d-flex justify-content-between align-items-center"
                      id="headingOne"
                    >
                      <div className="pointer">
                        <h3 class="about_head mb-0">
                          {" "}
                          <i
                            onClick={() => router.back()}
                            className="fa  fa-angle-left mr-1"
                          ></i>{" "}
                          All Chats{" "}
                        </h3>
                      </div>
                      <div className="msg_info  hide_icon_Group b-none">
                        {(user?.role == "brand" ||
                          user?.role == "white_lable" ||
                          user?.role == "admin" ||
                          Boolean(user?.sub_domain)) && (
                          <button
                            className=" btn-primary py-1 btn-sm"
                            onClick={handleShow}
                          >
                            Create a Group
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="card-body h-100 p-0 ">
                      <div className="search_chat">
                        {/* <form method="get"> */}
                        <div
                          className="search_chat"
                          style={{ display: "flex", alignItems: "center" }}
                        >
                          <div
                            className="form-group position-relative"
                            style={{ flex: 1 }}
                          >
                            <input
                              type="text"
                              placeholder="Search"
                              className="from-control search_design"
                              id="searchright"
                              value={searchText}
                              onChange={(e) => setSearchText(e.target.value)}
                            />
                            <span className="mglass">
                              <img src="../../../assets/img/search.svg" />
                            </span>
                          </div>
                          <button
                            className="btn mb-2"
                            title="All Members"
                            onClick={() => setShowAffiliatesModal(true)}
                            style={{ whiteSpace: "nowrap" }} // Prevents button text from wrapping
                          >
                            <i className="material-icons svg_iconbx">forum</i>
                          </button>
                        </div>
                        {/* </form> */}
                      </div>

                      <div className="card-body p-0">
                        <ul className="persons-list">
                          {sortFilterData?.length > 0 ? (
                            sortFilterData?.map((itm, indx) => {
                              const isActive =
                                itm?.room_id == roomId ||
                                itm?.room_members?.[0]?.user_id ===
                                  activeAffiliateId;

                              return (
                                <li
                                  ref={isActive ? activeAffiliateRef : null}
                                  className={
                                    isActive
                                      ? "person-list-inner chat_active"
                                      : "person-list-inner"
                                  }
                                  key={indx}
                                  onClick={
                                    isImage
                                      ? ""
                                      : () => {
                                          setActiveData(itm);
                                          localStorage.setItem(
                                            "roomId",
                                            itm?.room_id
                                          );
                                          // handleUserId(itm?.user_id || itm?.room_members[0]?.user_id);
                                          userMessage(
                                            itm?.room_id,
                                            itm?.room_members[0]?.user_id
                                          );
                                          setRoomId(itm?.room_id);
                                          joinRoom(itm?.room_id);
                                          getGroupListMember(itm?.room_id);
                                        }
                                  }
                                >
                                  <div className="d-flex gap-3  align-items-center">
                                    <div className="profile-img">
                                      {!itm?.isGroupChat ? (
                                        itm &&
                                        itm?.room_members &&
                                        itm?.room_members[0]?.user_image ? (
                                          <img
                                            src={`${environment.api}${itm?.room_members[0]?.user_image}`}
                                            height={50}
                                            width={50}
                                          />
                                        ) : (
                                          <img
                                            src="../../../assets/img/person.jpg"
                                            height={50}
                                            width={50}
                                          />
                                        )
                                      ) : itm?.image ? (
                                        <img
                                          src={`${environment.api}${itm?.image}`}
                                          height={50}
                                          width={50}
                                        />
                                      ) : (
                                        <img
                                          src="../../../assets/img/person.jpg"
                                          height={50}
                                          width={50}
                                        />
                                      )}
                                      {(!itm?.room_name &&
                                        itm &&
                                        itm?.room_members &&
                                        itm?.room_members[0]?.isOnline ==
                                          "true") ||
                                      itm?.room_members[0]?.user_id ==
                                        onlineUserId ? (
                                        <i
                                          className="fa fa-circle circle_icon"
                                          aria-hidden="true"
                                        />
                                      ) : (
                                        ""
                                      )}
                                    </div>
                                    <div className="conversation-list-content">
                                      {!itm?.isGroupChat ? (
                                        <h4>
                                          {methodModel?.capitalizeFirstLetter(
                                            itm &&
                                              itm?.room_members &&
                                              itm?.room_members[0]?.user_name
                                          )}
                                        </h4>
                                      ) : (
                                        <h4>
                                          {methodModel?.capitalizeFirstLetter(
                                            itm?.room_name
                                          )}
                                        </h4>
                                      )}
                                      {!itm?.isGroupChat && (
                                        <span>
                                          {itm?.last_message?.content.includes(
                                            "images/users"
                                          ) ||
                                          itm?.last_message?.content.includes(
                                            "documents/"
                                          )
                                            ? "images"
                                            : itm?.last_message?.content}
                                        </span>
                                      )}
                                      {itm?.isGroupChat &&
                                        itm?.room_members?.length >= 1 && (
                                          <span>
                                            {itm?.room_members?.length + 1}{" "}
                                            members
                                          </span>
                                        )}
                                    </div>
                                  </div>
                                </li>
                              );
                            })
                          ) : (
                            <div className="text-center">
                              <p>No chat found</p>
                            </div>
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>

                {/* original all chata */}

                {/* offcanvas code  */}

                <div
                  className="offcanvas offcanvas-start d-lg-none"
                  data-bs-scroll="true"
                  data-bs-backdrop="false"
                  tabindex="-1"
                  id="offcanvasScrolling"
                  aria-labelledby="offcanvasScrollingLabel"
                >
                  <div className="offcanvas-header d-flex justify-content-end">
                    <button
                      type="button"
                      class="btn-close"
                      data-bs-dismiss="offcanvas"
                      aria-label="Close"
                    ></button>
                  </div>
                  <div class="offcanvas-body">
                    <div className="conversations mb-4 d-block  d-lg-none">
                      <div className="card p-3">
                        <div className="card-body p-0">
                          <div className="search_chat">
                            {/* <form method="get"> */}
                            <div
                              className="search_chat"
                              style={{ display: "flex", alignItems: "center" }}
                            >
                              <div
                                className="form-group position-relative"
                                style={{ flex: 1 }}
                              >
                                <input
                                  type="text"
                                  placeholder="Search"
                                  className="from-control search_design"
                                  id="searchright"
                                  value={searchText}
                                  onChange={(e) =>
                                    setSearchText(e.target.value)
                                  }
                                />
                                <span className="mglass">
                                  <img src="../../../assets/img/search.svg" />
                                </span>
                              </div>
                              <button
                                className="btn mb-2"
                                title="All Members"
                                onClick={() => setShowAffiliatesModal(true)}
                                style={{ whiteSpace: "nowrap" }} // Prevents button text from wrapping
                              >
                                <i className="material-icons svg_iconbx">
                                  forum
                                </i>
                              </button>
                            </div>
                            {/* </form> */}
                          </div>

                          <div className="card-body p-0">
                            <ul className="persons-list">
                              {sortFilterData?.length > 0 ? (
                                sortFilterData?.map((itm, indx) => {
                                  const isActive =
                                    itm?.room_id == roomId ||
                                    itm?.room_members?.[0]?.user_id ===
                                      activeAffiliateId;

                                  return (
                                    <li
                                      ref={isActive ? activeAffiliateRef : null}
                                      className={
                                        isActive
                                          ? "person-list-inner chat_active"
                                          : "person-list-inner"
                                      }
                                      key={indx}
                                      onClick={
                                        isImage
                                          ? ""
                                          : () => {
                                              setActiveData(itm);
                                              localStorage.setItem(
                                                "roomId",
                                                itm?.room_id
                                              );
                                              // handleUserId(itm?.user_id || itm?.room_members[0]?.user_id);
                                              userMessage(
                                                itm?.room_id,
                                                itm?.room_members[0]?.user_id
                                              );
                                              setRoomId(itm?.room_id);
                                              joinRoom(itm?.room_id);
                                              getGroupListMember(itm?.room_id);
                                            }
                                      }
                                    >
                                      <div className="d-flex gap-3  align-items-center">
                                        <div className="profile-img">
                                          {!itm?.isGroupChat ? (
                                            itm &&
                                            itm?.room_members &&
                                            itm?.room_members[0]?.user_image ? (
                                              <img
                                                src={`${environment.api}${itm?.room_members[0]?.user_image}`}
                                                height={50}
                                                width={50}
                                              />
                                            ) : (
                                              <img
                                                src="../../../assets/img/person.jpg"
                                                height={50}
                                                width={50}
                                              />
                                            )
                                          ) : itm?.image ? (
                                            <img
                                              src={`${environment.api}${itm?.image}`}
                                              height={50}
                                              width={50}
                                            />
                                          ) : (
                                            <img
                                              src="../../../assets/img/person.jpg"
                                              height={50}
                                              width={50}
                                            />
                                          )}
                                          {(!itm?.room_name &&
                                            itm &&
                                            itm?.room_members &&
                                            itm?.room_members[0]?.isOnline ==
                                              "true") ||
                                          itm?.room_members[0]?.user_id ==
                                            onlineUserId ? (
                                            <i
                                              className="fa fa-circle circle_icon"
                                              aria-hidden="true"
                                            />
                                          ) : (
                                            ""
                                          )}
                                        </div>
                                        <div className="conversation-list-content">
                                          {!itm?.isGroupChat ? (
                                            <h4>
                                              {methodModel?.capitalizeFirstLetter(
                                                itm &&
                                                  itm?.room_members &&
                                                  itm?.room_members[0]
                                                    ?.user_name
                                              )}
                                            </h4>
                                          ) : (
                                            <h4>
                                              {methodModel?.capitalizeFirstLetter(
                                                itm?.room_name
                                              )}
                                            </h4>
                                          )}
                                          {!itm?.isGroupChat && (
                                            <span>
                                              {itm?.last_message?.content.includes(
                                                "images/users"
                                              ) ||
                                              itm?.last_message?.content.includes(
                                                "documents/"
                                              )
                                                ? "images"
                                                : itm?.last_message?.content}
                                            </span>
                                          )}
                                          {itm?.isGroupChat &&
                                            itm?.room_members?.length >= 1 && (
                                              <span>
                                                {itm?.room_members?.length + 1}{" "}
                                                members
                                              </span>
                                            )}
                                        </div>
                                      </div>
                                    </li>
                                  );
                                })
                              ) : (
                                <div className="text-center">
                                  <p>No chat found</p>
                                </div>
                              )}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* off canvas code  */}
              </div>
              {roomId ? (
                <div className="col-lg-7">
                  <div className="create-group-wrapper d-flex justify-content-between align-items-start d-lg-none ">
                    <img
                      src="/assets/img/togglebtn.svg"
                      data-bs-toggle="offcanvas"
                      data-bs-target="#offcanvasScrolling"
                      aria-controls="offcanvasScrolling"
                      alt=""
                      className="img-fluid d-lg-none"
                    />

                    <div
                      className="card-header pl-0 pr-0 p-0 d-flex gap-2 mobile-screen  flex-column align-items-center border-bottom border-0"
                      id="headingOne"
                    >
                      <div className="pointer">
                        <h3 class="about_head mb-0">
                          {" "}
                          <i
                            onClick={() => router.back()}
                            className="fa  fa-angle-left mr-1"
                          ></i>{" "}
                          All Chats mobile{" "}
                        </h3>
                      </div>
                      <div className="msg_info  hide_icon_Group b-none">
                        {(user?.role == "brand" ||
                          user?.role == "white_lable" ||
                          user?.role == "admin" ||
                          Boolean(user?.sub_domain)) && (
                          <button
                            className=" btn-primary py-1 btn-sm"
                            onClick={handleShow}
                          >
                            Create a Group
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="chat-section">
                    <div className="person-chat d-flex bgwhitedata">
                      <div className="person-chat-head d-flex w-100 justify-content-between align-items-baseline">
                        {activeUser ? (
                          <div className="d-flex ">
                            <div className="open-chat-img">
                              {/* <img src={"../../../assets/img/girl.png"} />   */}
                              <img
                                // onClick={()=>router.push(`${`chat/userDetail/${activeUser[0]?.user_id}`}`)}
                                src={
                                  !activeUser[0]?.room_name
                                    ? activeUser[0]?.user_image
                                      ? `${environment.api}${activeUser[0]?.user_image}`
                                      : "../../../assets/img/person.jpg"
                                    : activeData?.image
                                    ? `${environment.api}${activeData?.image}`
                                    : "../../../assets/img/person.jpg"
                                }
                                height={45}
                                width={55}
                              />
                            </div>
                            <div className="open-chat-detail">
                              <h5>
                                {" "}
                                {activeData?.room_name
                                  ? methodModel?.capitalizeFirstLetter(
                                      activeData?.room_name
                                    )
                                  : methodModel?.capitalizeFirstLetter(
                                      activeUser?.[0]?.user_name
                                    )}
                              </h5>
                              {!activeData?.room_name ? (
                                <span>
                                  {(activeUser?.[0]?.isOnline === true ||
                                    activeUser?.[0]?.isOnline === "true" ||
                                    activeUser?.[0]?.user_id == onlineUserId) &&
                                  activeUser?.[0]?.user_id != offlineUserId
                                    ? "online"
                                    : "offline"}
                                </span>
                              ) : (
                                <>
                                  {chatMembers?.length >= 2 && (
                                    <span>{chatMembers?.length} members</span>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="d-flex align-items-center">
                            <div className="open-chat-img">
                              {/* <img src={"../../../assets/img/girl.png"} />   */}
                              <img
                                src={
                                  chatWith?.image
                                    ? `${environment.api}${chatWith?.image}`
                                    : "../../../assets/img/person.jpg"
                                }
                                height={45}
                                width={55}
                              />
                            </div>
                            <div className="open-chat-detail">
                              <h5>
                                {" "}
                                {methodModel?.capitalizeFirstLetter(
                                  chatWith?.fullName
                                )}
                              </h5>
                              {!activeData?.room_name && (
                                <span>
                                  {activeUser?.[0]?.isOnline
                                    ? "online"
                                    : "offline"}
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                        {activeData?.room_name ? (
                          <div className="rightmembers">
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => handleAddMemberGroup()}
                            >
                              {" "}
                              Group Info
                            </button>
                          </div>
                        ) : (
                          <></>
                        )}
                      </div>
                    </div>
                    <div className="chat-body">
                      <ul className="chat-body-detail ">
                        {chat?.length > 0 ? (
                          chat.map((itm, indx) => {
                            let isTrue = user?.id == itm?.sender;
                            const fileExtension = itm?.content
                              ?.split(".")
                              .pop()
                              .toLowerCase();
                            let isImage =
                              imageExtensions.includes(fileExtension);
                            const date = new Date(itm.updatedAt);
                            const timeWithoutSeconds = date.toLocaleTimeString(
                              [],
                              { hour: "2-digit", minute: "2-digit" }
                            );
                            return (
                              <li
                                className={`b-bottom p-0 p-md-2 ${
                                  isTrue ? "text_right" : " text_left"
                                }`}
                                key={indx}
                              >
                                <div
                                  className="chat-body-inner d-flex justify-content-between flex-wrap"
                                  ref={bootemel}
                                >
                                  <div className="img_profile_u d-flex ">
                                    <img
                                      src={
                                        itm?.sender_image
                                          ? `${environment.api}${itm?.sender_image}`
                                          : "../../../assets/img/person.jpg"
                                      }
                                      onClick={() =>
                                        router.push(
                                          `${`chat/userDetail/${itm?.sender}`}`
                                        )
                                      }
                                    />
                                    <div className="inner_chat_msg">
                                      <div className="d-flex">
                                        <h4>
                                          {methodModel?.capitalizeFirstLetter(
                                            itm?.sender_name
                                          )}
                                          <span>
                                            {getDay(itm.updatedAt)}{" "}
                                            {timeWithoutSeconds}
                                          </span>
                                        </h4>
                                      </div>

                                      <div className="msg_showing ml-2">
                                        <div className="mt-2">
                                          <span className="ellipschat">
                                            {isImage ? (
                                              <>
                                                <Zoom>
                                                  <img
                                                    width={"50px"}
                                                    height={"50px"}
                                                    src={`${environment?.api}${itm?.content}`}
                                                    alt=""
                                                  />
                                                </Zoom>
                                                {itm.fileName}
                                              </>
                                            ) : isURL(itm.content) ? (
                                              <>
                                                <div className="pdf_btn">
                                                  <div className="pdf_inner_layout ">
                                                    <span className="pdficon">
                                                      <i
                                                        class="fa fa-file-text-o"
                                                        aria-hidden="true"
                                                      ></i>
                                                    </span>
                                                  </div>

                                                  <div className="hoverdonload ">
                                                    {isURL(itm.content) ? (
                                                      <a
                                                        href={`${environment?.api}${itm.content}`}
                                                        download="document.pdf"
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                      >
                                                        <i className="fa fa-download"></i>
                                                      </a>
                                                    ) : null}
                                                  </div>
                                                </div>
                                                {itm.fileName}
                                              </>
                                            ) : (
                                              itm.content
                                            )}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  <div className=" addbx">
                                    <div className="msg_info person-chat hide_icon_delete b-none">
                                      <Dropdown className="p-0">
                                        <Dropdown.Toggle
                                          className="p-0 btnremove"
                                          variant=""
                                          id=""
                                        >
                                          <i
                                            class="fa fa-ellipsis-v"
                                            aria-hidden="true"
                                          ></i>
                                        </Dropdown.Toggle>

                                        <Dropdown.Menu className="chat_dropdwon">
                                          <Dropdown.Item
                                            onClick={() =>
                                              deleteChatForme(itm._id)
                                            }
                                          >
                                            <i className="fa fa-trash fs12"></i>{" "}
                                            Delete For Me
                                          </Dropdown.Item>
                                          <Dropdown.Item
                                            onClick={() =>
                                              deleteChatEveryone(itm._id)
                                            }
                                          >
                                            <i className="fa fa-trash fs12"></i>{" "}
                                            Delete For Everyone
                                          </Dropdown.Item>
                                        </Dropdown.Menu>
                                      </Dropdown>
                                    </div>
                                  </div>
                                </div>
                              </li>
                            );
                          })
                        ) : (
                          <p className="no-data-chat">No Message</p>
                        )}
                      </ul>

                      {isImage && (
                        <div className="image_loader">
                          <div class="loader"></div>
                        </div>
                      )}
                    </div>
                    <div className="chat-footer align-items-baseline">
                      <div className=" position-relative w-100 set_message">
                        <textarea
                          type="text"
                          className="form-control-chat"
                          placeholder="Type a message..."
                          value={chatMsg}
                          onChange={(e) => {
                            setChatMsg(e.target.value);
                          }}
                          onInput={(e) => {
                            e.target.style.height = "40px"; // Reset height
                            e.target.style.height = `${Math.min(
                              e.target.scrollHeight,
                              250
                            )}px`; // Adjust height dynamically
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              handelSubmit(e);
                            }
                          }}
                          disabled={
                            chat?.length > 0 &&
                            chat[0]?.rooms_details?.blocked_admin
                              ? true
                              : false
                          }
                        />
                        {/* <label className="pointer-upload-chart">
                        <input
                          id="bannerImage"
                          type="file"
                          className="d-none"
                          accept="file/*"
                          onChange={(e) => {
                            uploadImage(e);
                          }}
                          disabled={chat?.length > 0 && chat[0]?.rooms_details?.blocked_admin ? true : false}
                        />
                        <i class="fa fa-paperclip" aria-hidden="true"></i>

                      </label> */}
                        <label
                          className="pointer-upload-chart"
                          onClick={() => setUploadModalShow(true)}
                        >
                          <i class="fa fa-paperclip" aria-hidden="true"></i>
                        </label>
                      </div>
                      <button
                        className="px-2"
                        type="submit"
                        onClick={(e) => handelSubmit(e)}
                        disabled={
                          chat?.length > 0 &&
                          chat[0]?.rooms_details?.blocked_admin
                            ? true
                            : false
                        }
                      >
                        <i className="fa send_msg fa-paper-plane"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="col-lg-7">
                  <div className="h600 text-center d-flex justify-content-center align-items-center">
                    <i className="fa fa-comments mr-2"></i>
                    No chat Active
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        {/* group modal open */}
        <Modal show={show} onHide={handleClose} className="shadowboxmodal">
          <Modal.Body>
            <div className="d-flex justify-content-center align-items-center bb1 new-modal-header">
              <p className="fw600 popup-heading">Create New Group</p>
              <p onClick={handleClose} className="new-pop-up-cros-btn">
                <div className="new-pop-up-cros-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="25"
                    height="25"
                    viewBox="0 0 62 62"
                    fill="none"
                  >
                    <rect
                      width="62"
                      height="62"
                      rx="31"
                      fill="white"
                      fill-opacity="0.16"
                    />
                    <path
                      d="M42.1674 38.3819C43.2775 39.5475 43.2775 41.4603 42.1674 42.6259C41.0573 43.7914 39.264 43.7914 38.1254 42.6259L31.0949 35.2139L23.8746 42.6259C22.7645 43.7914 20.9427 43.7914 19.8326 42.6259C18.7225 41.4603 18.7225 39.5475 19.8326 38.3819L27.0815 31L19.8326 23.618C18.7225 22.4525 18.7225 20.5398 19.8326 19.3742C20.9427 18.2086 22.736 18.2086 23.8746 19.3742L31.0949 26.7859L38.1254 19.3742C39.2641 18.2086 41.0573 18.2086 42.1674 19.3742C43.2775 20.5398 43.2775 22.4526 42.1674 23.618L35.1082 31L42.1674 38.3819Z"
                      fill="white"
                      fill-opacity="0.7"
                    />
                  </svg>
                </div>
                {/* <i className="fa fa-times"></i> */}
              </p>
            </div>

            <div className="mt-4 mb-2">
              <div className="col-12 col-sm-12 col-md-12">
                <div className="profile-edit-sec">
                  <div className="user-profile-edit">
                    <div className="text-center mb-3 upload-img-wrapper">
                      <label className="new-profile-img ">
                        <img
                          src={group.image || methodModel.userImg(group.image)}
                          className="profileuserimg   rounded-full"
                          alt="Group preview"
                        />
                      </label>

                      <div className="samebtn_width">
                        {picLoader ? (
                          <div className="text-success text-center top_loading">
                            Uploading...{" "}
                            <i className="fa fa-spinner fa-spin"></i>
                          </div>
                        ) : (
                          <div>
                            <label className="new-edit-btn">
                              <input
                                id="bannerImage"
                                type="file"
                                className="d-none"
                                accept="image/*"
                                onChange={uploadGroupImage}
                              />

                              <div className="new-edit-btn-icon">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="25"
                                  height="25"
                                  viewBox="0 0 52 52"
                                  fill="none"
                                >
                                  <g clip-path="url(#clip0_2177_177)">
                                    <path
                                      d="M26 52C40.3594 52 52 40.3594 52 26C52 11.6406 40.3594 0 26 0C11.6406 0 0 11.6406 0 26C0 40.3594 11.6406 52 26 52Z"
                                      fill="#00BAFF"
                                    />
                                    <path
                                      d="M35.0547 24.1252L35.0405 24.111L27.8742 16.9397C27.8742 16.9397 19.1398 25.6741 14.9311 29.9702C14.407 30.5044 14.0099 31.2478 13.7743 31.9669C13.0837 34.0784 12.5119 36.2325 11.8761 38.3653C11.7055 38.9371 11.74 39.4409 12.1879 39.8674C12.6104 40.2737 13.0857 40.2879 13.6341 40.1234C15.6654 39.514 17.7098 38.9341 19.7502 38.3501C20.7995 38.046 21.7506 37.472 22.5087 36.6855C26.5184 32.6514 35.0547 24.1252 35.0547 24.1252Z"
                                      fill="white"
                                    />
                                    <path
                                      d="M39.2378 15.2151L36.7871 12.7644C36.1586 12.1364 35.3066 11.7837 34.4182 11.7837C33.5298 11.7837 32.6777 12.1364 32.0492 12.7644L29.2715 15.5391L36.4611 22.7307L39.2388 19.953C39.8666 19.3244 40.2192 18.4722 40.219 17.5838C40.2188 16.6954 39.8659 15.8434 39.2378 15.2151Z"
                                      fill="white"
                                    />
                                  </g>
                                  <defs>
                                    <clipPath id="clip0_2177_177">
                                      <rect
                                        width="52"
                                        height="52"
                                        fill="white"
                                      />
                                    </clipPath>
                                  </defs>
                                </svg>
                              </div>

                              {/* <i
                                className="fa fa-pencil-square-o mr-2"
                                aria-hidden="true"
                              ></i> */}

                              {/* {group.imag e ? "Change" : "Upload"} Image */}
                            </label>
                          </div>
                        )}
                        <div>
                          {group.image && (
                            <label
                              className=""
                              onClick={() => setGroup({ ...group, image: "" })}
                            >
                              <p className="mb-0 remove-img">remove img</p>
                            </label>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-4">
                <div className="groupnameadd new-group-pop-up-input">
                  <label for="name" className="group-label">
                    Group Name
                  </label>
                  <input
                    placeholder="Enter your Group Name"
                    type="text"
                    className="form-control"
                    id="group_name"
                    name="group_name"
                    value={group.group_name}
                    onChange={handleInputChange}
                  />
                  {submitGroup && !group.group_name && (
                    <div className="invalid-feedback d-block">
                      Group name is required
                    </div>
                  )}
                </div>

                {/* Search input for affiliates */}
                <div className="mt-3  new-group-pop-up-input">
                  <label for="name" className="group-label">
                    Add Members
                  </label>
                  <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Search People"
                    value={searchTerm}
                    onChange={handleSearch}
                  />
                </div>

                <div className="mb-2 new-available-members d-flex align-items-center gap-3 justify-content-center justify-content-sm-start ">
                  <p>Available Members</p>
                  <button className="button" type="btn">
                    1 Selected
                  </button>
                </div>

                <div className="mt-3 gorupinner create-group-popup">
                  <div>
                    {filteredAffiliates.length > 0 ? (
                      filteredAffiliates.map((data, index) => (
                        <div
                          key={data.id}
                          className="w-100 mb-3 d-flex pointer pb-2 align-items-center new-group-members"
                        >
                          <input
                            id={`affiliate-${data.id}`}
                            className="mr-0 creategroupimput"
                            type="checkbox"
                            name="users"
                            value={data.id}
                            checked={group.users?.some(
                              (user) => user.user_id === data.id
                            )}
                            onChange={handleInputChange}
                          />

                          <label htmlFor={`affiliate-${data.id}`}>
                            {data.fullName}
                            <img
                              className="mr-2"
                              width="40"
                              src={
                                data.image
                                  ? `${environment.api}${data.image}`
                                  : "../../../assets/img/person.jpg"
                              }
                              alt={data.fullName}
                            />
                          </label>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-3">
                        No affiliates found matching your search
                      </div>
                    )}
                  </div>
                </div>

                <div className="buttons_close addmnebers d-flex justify-content-center align-items-center mt-4">
                  {/* <button
                    className="btn btn-primary widthsame closebg mr-0"
                    onClick={handleClose}
                  >
                    Close
                  </button> */}

                  <Button
                    variant=""
                    className="new-close-btn"
                    onClick={handleGroup}
                  >
                    Create Group
                  </Button>
                </div>
              </div>
            </div>
          </Modal.Body>
        </Modal>

        {/* add member modal open */}
        <Modal
          show={addMembershow}
          onHide={handleAddMemberClose}
          className="shadowboxmodal"
        >
          <Modal.Body>
            <div>
              <div className="d-flex justify-content-between align-items-center bb1 pb-3">
                <p className="fw600 mb-0">
                  {chatMembers && chatMembers[0]?.room_name}
                </p>
                {user?.role == "brand" ? (
                  <button
                    onClick={() => deleteGroup()}
                    className="deletebtn btn-sm p-2"
                  >
                    Delete group
                  </button>
                ) : (
                  <button
                    onClick={() => remove()}
                    className="deletebtn btn-sm p-2"
                  >
                    Leave Group
                  </button>
                )}
              </div>

              {!nextpage ? (
                <div>
                  <div className="my-4">
                    {chatMembers.map((data) => {
                      return (
                        <div className="d-flex align-items-center justify-content-between mb-3 pb-3 bb1">
                          <div className="d-flex align-items-center">
                            <img
                              className="mr-2"
                              width="50"
                              src="../../../assets/img/person.jpg"
                            />
                            <h6 className="m-0"> {data?.user_name}</h6>
                          </div>
                          <p className="m-0">
                            {data?.role && (
                              <span>{`-${methodModel.capitalizeFirstLetter(
                                data?.role
                              )}`}</span>
                            )}
                          </p>
                          {data?.role != "admin" && user?.role == "brand" && (
                            <a
                              onClick={() =>
                                deleteMember(data?.user_id, data?.room_id)
                              }
                            >
                              <i title="delete member" class="fa fa-trash"></i>
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {user?.role == "brand" && (
                    <div className="buttons_close addmnebers d-flex justify-content-center align-items-center mt-4">
                      <button
                        className="btn btn-primary widthsame closebg mr-0"
                        onClick={handleAddMemberClose}
                      >
                        Close
                      </button>
                      <Button
                        variant="primary"
                        className="widthsame"
                        onClick={() => setnextPage(true)}
                      >
                        Add member
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-4 gorupinner">
                  <div>
                    <div className="hedingmains mb-4">
                      <h6>Add Members</h6>
                    </div>

                    {/* Add search input here */}
                    <div className="mb-4">
                      <input
                        type="text"
                        placeholder="Search members..."
                        className="form-control"
                        onChange={(e) => {
                          const searchTerm = e.target.value.toLowerCase();
                          const filtered = originalArray.filter((user) =>
                            user.fullName.toLowerCase().includes(searchTerm)
                          );
                          setFilteredArrayAdd(filtered);
                        }}
                      />
                    </div>

                    {filteredArrayAdd && filteredArrayAdd.length > 0 ? (
                      filteredArrayAdd.map((data, index) => {
                        return (
                          <div className="w-100 mb-3 d-flex pointer bb1_grey pb-2 align-items-center">
                            <label htmlFor={index}>
                              <input
                                id={index}
                                className="mr-3"
                                type="checkbox"
                                name="users"
                                value={data?.id}
                                checked={addMembers?.updatedUsers?.some(
                                  (id) => id === data?.id
                                )}
                                onChange={handleAddMemberInputChange}
                              />
                              <img
                                className="mr-2"
                                width="40"
                                src="../../../assets/img/person.jpg"
                              />
                              {data?.fullName}
                            </label>
                          </div>
                        );
                      })
                    ) : originalArray.length === 0 ? (
                      <div className="text-center">Loading members...</div>
                    ) : (
                      <div className="text-center">No members found</div>
                    )}
                  </div>
                  <div className="d-flex justify-content-center align-items-center mt-4">
                    <button
                      className="btn btn-primary widthsame closebg mr-0"
                      onClick={() => setnextPage(false)}
                    >
                      Back
                    </button>
                    <Button
                      variant="primary"
                      disabled={
                        addMembers?.updatedUsers?.length > 0 ? false : true
                      }
                      className="widthsame"
                      onClick={addMember}
                    >
                      Add member
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </Modal.Body>
        </Modal>

        {/* Upload Options Modal */}
        <Modal
          show={uploadModalShow}
          onHide={() => setUploadModalShow(false)}
          centered
        >
          <Modal.Header closeButton>
            <Modal.Title>Upload File</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="upload-options">
              <div className="mb-3">
                <h5>Choose file type to upload:</h5>
                <div className="d-flex justify-content-around mt-4">
                  {/* Image Upload */}
                  <div>
                    <input
                      id="imageUploadInput"
                      type="file"
                      className="d-none"
                      accept="image/*"
                      onChange={(e) => {
                        setUploadType("image");
                        uploadImage(e);
                        setUploadModalShow(false);
                      }}
                    />
                    <label
                      htmlFor="imageUploadInput"
                      className="btn btn-primary"
                    >
                      <i className="fa fa-image mr-2"></i> Image
                    </label>
                  </div>

                  {/* Document Upload */}
                  <div>
                    <input
                      id="documentUploadInput"
                      type="file"
                      className="d-none"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => {
                        setUploadType("document");
                        uploadImage(e);
                        setUploadModalShow(false);
                      }}
                    />
                    <label
                      htmlFor="documentUploadInput"
                      className="btn btn-secondary"
                    >
                      <i className="fa fa-file-text mr-2"></i> Document
                    </label>
                  </div>
                </div>
              </div>
              <div className="file-requirements mt-4">
                <p className="text-muted small">
                  <strong>Requirements:</strong>
                  <br />
                  Images: JPG, PNG, GIF (Max 5MB)
                  <br />
                  Documents: PDF, DOC, DOCX (Max 10MB)
                </p>
              </div>
            </div>
          </Modal.Body>
        </Modal>

        {/* All Affiliates Modal */}
        <Modal
          show={showAffiliatesModal}
          onHide={() => setShowAffiliatesModal(false)}
          className="shadowboxmodal"
        >
          <Modal.Body>
            <div className="d-flex justify-content-between align-items-center all-affiliates-popup">
              <p className="fw600">All Affiliates  </p>
              <p onClick={() => setShowAffiliatesModal(false)} className="">
                <i className="fa fa-times"></i>
              </p>
            </div>

            <div className="mt-3 mc-campaign-dropdown   all-afflitates-content-scroller px-4 pb-2">
              <div className="form-group position-relative mb-3">
                <input
                  type="text"
                  placeholder="Search affiliates..."
                  className="form-control"
                  value={affiliatesSearch}
                  onChange={(e) => setAffiliatesSearch(e.target.value)}
                />
              </div>

              <div
                className="affiliates-list"
                style={{ maxHeight: "400px", overflowY: "auto" }}
              >
                {allAffiliates
                  .filter(
                    (affiliate) =>
                      affiliate.fullName
                        ?.toLowerCase()
                        .includes(affiliatesSearch.toLowerCase()) ||
                      affiliate.email
                        ?.toLowerCase()
                        .includes(affiliatesSearch.toLowerCase())
                  )
                  .map((affiliate, index) => (
                    <div
                      key={index}
                      className="d-flex align-items-center justify-content-between p-2 border-bottom pointer hover-bg"
                      onClick={() => {
                        handleUserId(affiliate.id);
                        setShowAffiliatesModal(false);
                      }}
                    >
                      <div className="d-flex align-items-center">
                        <img
                          src={
                            affiliate.image
                              ? `${environment.api}${affiliate.image}`
                              : "../../../assets/img/person.jpg"
                          }
                          width="40"
                          height="40"
                          className="rounded-circle mr-3 object-fit-cover" 
                        />
                        <div>
                          <h6 className="mb-0">{affiliate.fullName}</h6>
                          <small className="text-muted">
                            {affiliate.email}
                          </small>
                        </div>
                      </div>
                      <i className="fa fa-comment-o"></i>
                    </div>
                  ))}
              </div>
            </div>
          </Modal.Body>
        </Modal>
      </Layout>
    </>
  );
}
