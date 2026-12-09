
import { useMemo, useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const initialMessages = [
  {
    id: 1,
    patient: "Ahmed Mohamed",
    avatar: "AM",
    message: "Hello doctor, I have a question about my medication.",
    time: "10:30 AM",
    date: "Today",
    unread: true,
    messages: [
      {
        id: 1,
        sender: "patient",
        text: "Hello doctor, I have a question about my medication.",
        time: "10:30 AM",
      },
    ],
  },
  {
    id: 2,
    patient: "Sara Ali",
    avatar: "SA",
    message: "Thank you for your help!",
    time: "09:15 AM",
    date: "Today",
    unread: true,
    messages: [
      {
        id: 1,
        sender: "patient",
        text: "Thank you for your help!",
        time: "09:15 AM",
      },
    ],
  },
  {
    id: 3,
    patient: "Mahmoud Hassan",
    avatar: "MH",
    message: "I will visit tomorrow.",
    time: "Yesterday",
    date: "Yesterday",
    unread: false,
    messages: [
      {
        id: 1,
        sender: "patient",
        text: "I will visit tomorrow.",
        time: "Yesterday",
      },
    ],
  },
  {
    id: 4,
    patient: "Mona Ahmed",
    avatar: "MA",
    message: "Can I reschedule my appointment?",
    time: "Yesterday",
    date: "Yesterday",
    unread: false,
    messages: [
      {
        id: 1,
        sender: "patient",
        text: "Can I reschedule my appointment?",
        time: "Yesterday",
      },
    ],
  },
];

const initialDoctorChats = [
  {
    id: 1,
    patient: "Dr. Ahmed Mohamed",
    avatar: "AM",
    message: "Your test results look good. Let me know if you have questions.",
    time: "10:30 AM",
    date: "Today",
    unread: true,
    messages: [
      {
        id: 1,
        sender: "doctor",
        text: "Your test results look good. Let me know if you have questions.",
        time: "10:30 AM",
      },
    ],
  },
  {
    id: 2,
    patient: "Dr. Salma Hassan",
    avatar: "SH",
    message: "Please remember to take your medication on time.",
    time: "Yesterday",
    date: "Yesterday",
    unread: false,
    messages: [
      {
        id: 1,
        sender: "doctor",
        text: "Please remember to take your medication on time.",
        time: "Yesterday",
      },
    ],
  },
];

function Messages() {
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const isArabic = lang === "ar";
  const myRole = user?.role === "patient" ? "patient" : "doctor";

  const [conversations, setConversations] = useState(
    myRole === "patient" ? initialDoctorChats : initialMessages
  );
  const [selectedId, setSelectedId] = useState(1);
  const [search, setSearch] = useState("");
  const [messageText, setMessageText] = useState("");

  const filteredConversations = useMemo(() => {
    return conversations.filter((conversation) =>
      conversation.patient.toLowerCase().includes(search.toLowerCase())
    );
  }, [conversations, search]);

  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedId
  );

  const selectConversation = (id) => {
    setSelectedId(id);

    setConversations((prev) =>
      prev.map((conversation) =>
        conversation.id === id
          ? { ...conversation, unread: false }
          : conversation
      )
    );
  };

  const sendMessage = (e) => {
    e.preventDefault();

    if (!messageText.trim() || !selectedConversation) return;

    const newMessage = {
      id: Date.now(),
      sender: myRole,
      text: messageText.trim(),
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setConversations((prev) =>
      prev.map((conversation) =>
        conversation.id === selectedId
          ? {
              ...conversation,
              message: newMessage.text,
              time: newMessage.time,
              date: "Today",
              messages: [...conversation.messages, newMessage],
            }
          : conversation
      )
    );

    setMessageText("");
  };

  return (
    <div className="doctor-messages-page">
      <PageHeader
        title={isArabic ? "الرسائل" : "Messages"}
        subtitle={
          isArabic
            ? "تواصل مع مرضاك وإدارة المحادثات"
            : "Communicate with your patients and manage conversations"
        }
      />

      <div
        className="card-box overflow-hidden"
        style={{ minHeight: "650px" }}
      >
        <div className="row g-0 h-100">


          <div className="col-md-4 border-end">
            <div className="p-3 border-bottom">
              <h5 className="mb-3">
                {isArabic ? "المحادثات" : "Conversations"}
              </h5>

              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="search"
                  className="form-control"
                  dir="auto"
                  placeholder={
                    myRole === "patient"
                      ? isArabic ? "ابحث عن طبيب..." : "Search doctors..."
                      : isArabic ? "ابحث عن مريض..." : "Search patients..."
                  }
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div>
              {filteredConversations.length === 0 ? (
                <div className="text-center text-secondary p-4">
                  {isArabic ? "لا توجد محادثات" : "No conversations found"}
                </div>
              ) : (
                filteredConversations.map((conversation) => (
                  <button
                    key={conversation.id}
                    type="button"
                    onClick={() => selectConversation(conversation.id)}
                    className="w-100 border-0 border-bottom text-start p-3"
                    style={{
                      background:
                        selectedId === conversation.id
                          ? "var(--primary-soft)"
                          : "var(--card-bg)",
                    }}
                  >
                    <div className="d-flex align-items-center gap-3">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{
                          width: "45px",
                          height: "45px",
                          background: "var(--primary-soft)",
                          color: "var(--primary)",
                          fontWeight: "600",
                        }}
                      >
                        {conversation.avatar}
                      </div>

                      <div className="flex-grow-1 overflow-hidden">
                        <div className="d-flex justify-content-between gap-2">
                          <strong style={{ color: "var(--title)" }} dir="auto">
                            {conversation.patient}
                          </strong>
                          <small className="text-secondary text-nowrap" dir="auto">
                            {conversation.time === "Yesterday"
                              ? t("messages.yesterday")
                              : conversation.time}
                          </small>
                        </div>

                        <div className="d-flex justify-content-between align-items-center gap-2 mt-1">
                          <small className="text-secondary text-truncate" dir="auto">
                            {conversation.message}
                          </small>

                          {conversation.unread && (
                            <span
                              className="rounded-circle flex-shrink-0"
                              style={{
                                width: "9px",
                                height: "9px",
                                background: "var(--primary)",
                              }}
                            ></span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>



          <div className="col-md-8 d-flex flex-column">
            {selectedConversation ? (
              <>
                <div className="p-3 border-bottom d-flex align-items-center gap-3">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center"
                    style={{
                      width: "45px",
                      height: "45px",
                      background: "var(--primary-soft)",
                      color: "var(--primary)",
                      fontWeight: "600",
                    }}
                  >
                    {selectedConversation.avatar}
                  </div>

                  <div>
                    <h6 className="mb-1" dir="auto">
                      {selectedConversation.patient}
                    </h6>
                    <small className="text-secondary">
                      {myRole === "patient"
                        ? isArabic ? "طبيب" : "Doctor"
                        : isArabic ? "مريض" : "Patient"}
                    </small>
                  </div>
                </div>

                <div
                  className="flex-grow-1 p-3"
                  style={{
                    minHeight: "420px",
                    maxHeight: "500px",
                    overflowY: "auto",
                    background: "var(--page-bg)",
                  }}
                >
                  <div className="text-center mb-4">
                    <small className="text-secondary">
                      {isArabic ? "بداية المحادثة" : "Conversation started"}
                    </small>
                  </div>

                  {selectedConversation.messages.map((message) => {
                    const isMine = message.sender === myRole;

                    return (
                      <div
                        key={message.id}
                        className={`d-flex mb-3 ${
                          isMine
                            ? "justify-content-end"
                            : "justify-content-start"
                        }`}
                      >
                        <div
                          className="p-3 rounded-3"
                          style={{
                            maxWidth: "75%",
                            background: isMine ? "var(--primary)" : "var(--card-bg)",
                            color: isMine ? "#fff" : "var(--title)",
                            border: isMine
                              ? "none"
                              : "1px solid var(--line)",
                          }}
                        >
                          <p className="mb-1" dir="auto">{message.text}</p>
                          <small
                            dir="auto"
                            style={{
                              opacity: 0.75,
                              fontSize: "11px",
                            }}
                          >
                            {message.time === "Yesterday"
                              ? t("messages.yesterday")
                              : message.time}
                          </small>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={sendMessage}
                  className="p-3 border-top"
                >
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      dir="auto"
                      placeholder={
                        isArabic
                          ? "اكتب رسالتك هنا..."
                          : "Type your message..."
                      }
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                    />

                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={!messageText.trim()}
                    >
                      <i className="bi bi-send me-1"></i>
                      {isArabic ? "إرسال" : "Send"}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-grow-1 d-flex flex-column justify-content-center align-items-center text-secondary p-4">
                <i className="bi bi-chat-dots fs-1 mb-3"></i>
                <p>
                  {isArabic
                    ? "اختار محادثة لعرض الرسائل"
                    : "Select a conversation to view messages"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Messages;
