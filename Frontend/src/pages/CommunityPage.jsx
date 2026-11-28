
import { useCallback, useEffect, useMemo, useState } from "react";
import "../style/community.css";
import Navbar from "../components/landing/Navbar";

import CommunityHero from "../components/community/CommunityHero";
import CommunityStats from "../components/community/CommunityStats";
import CommunityTabs from "../components/community/CommunityTabs";
import RequestList from "../components/community/RequestList";
import ChatList from "../components/community/ChatList";
import ChatWindow from "../components/community/ChatWindow";
import TeamMembersSection from "../components/community/TeamMembersSection";
import CommunityFeed from "../components/community/CommunityFeed";
import "../style/communityFeed.css";


import api from "../api/api";

import {
  getMyJoinRequests,
  getProjectJoinRequests,
  acceptJoinRequest,
  rejectJoinRequest,
  getProjectTeam,
} from "../api/teamApi";

const demoChats = [];

function getTime() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function normalizeProject(project) {
  return {
    ...project,
    _id: project._id || project.id,
    title: project.title || project.name || "Untitled Project",
  };
}

function normalizeRequest(request, projectMap, incoming) {
  const projectId =
    request.projectId?._id ||
    request.projectId ||
    "";

  const project = projectMap.get(String(projectId));

  return {
    ...request,
    id: request._id,
    incoming,
    projectId: String(projectId),
    projectName:
      project?.title ||
      request.project?.title ||
      "Project",
    name: request.name || request.requester?.name,
    username:
      request.username ||
      request.requester?.username ||
      "Campfire member",
  };
}

export default function CommunityPage() {

  const [activeTab, setActiveTab] = useState("overview");
  const [selectedChat, setSelectedChat] = useState(null);

  const [projects, setProjects] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [teams, setTeams] = useState([]);

  const [chats, setChats] = useState(demoChats);

  const [loading, setLoading] = useState(true);
  const [loadingTeams, setLoadingTeams] = useState(false);
  const [error, setError] = useState("");

  const projectMap = useMemo(() => {
    return new Map(
      projects.map((project) => [
        String(project._id),
        project,
      ])
    );
  }, [projects]);

  // Load project list and sent requests
  const loadInitialData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [projectResponse, requestResponse] =
        await Promise.all([
          api.get("/projects"),
          getMyJoinRequests(),
        ]);

      const rawProjects =
        projectResponse.data.projects ||
        projectResponse.data ||
        [];

      const normalizedProjects = Array.isArray(rawProjects)
        ? rawProjects.map(normalizeProject)
        : [];

      setProjects(normalizedProjects);

      const requests =
        requestResponse.data.joinRequests || [];

      setSentRequests(requests);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Could not load Community data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Fetch incoming requests for projects we have loaded
  // Backend performs the owner authorization check
  useEffect(() => {
    if (!projects.length) {
      setIncomingRequests([]);
      return;
    }

    let cancelled = false;

    const loadIncoming = async () => {
      try {
        const results = await Promise.allSettled(
          projects.map((project) =>
            getProjectJoinRequests(project._id)
          )
        );

        if (cancelled) return;

        const allRequests = results.flatMap((result) => {
          if (result.status !== "fulfilled") return [];

          return (
            result.value.data.joinRequests || []
          );
        });

        const projectLookup = new Map(
          projects.map((project) => [
            String(project._id),
            project,
          ])
        );

        const normalized = allRequests.map((request) =>
          normalizeRequest(
            request,
            projectLookup,
            true
          )
        );

        setIncomingRequests(
          normalized.filter(
            (request) => request.status === "pending"
          )
        );
      } catch (err) {
        console.error("Incoming requests:", err);
      }
    };

    loadIncoming();

    return () => {
      cancelled = true;
    };
  }, [projects]);

  // Load actual team data for projects
  useEffect(() => {
    if (!projects.length) {
      setTeams([]);
      return;
    }

    let cancelled = false;

    const loadTeams = async () => {
      try {
        setLoadingTeams(true);

        const results = await Promise.allSettled(
          projects.map((project) =>
            getProjectTeam(project._id)
          )
        );

        if (cancelled) return;

        const teamData = results.flatMap(
          (result, index) => {
            if (result.status !== "fulfilled") {
              return [];
            }

            const data = result.value.data;

            const members =
              data.team?.members ||
              data.members ||
              [];

            return [
              {
                projectId: projects[index]._id,
                projectName: projects[index].title,
                members,
              },
            ];
          }
        );

        setTeams(teamData);
      } catch (err) {
        console.error("Team loading:", err);
      } finally {
        if (!cancelled) {
          setLoadingTeams(false);
        }
      }
    };

    loadTeams();

    return () => {
      cancelled = true;
    };
  }, [projects]);

  const sent = useMemo(() => {
    return sentRequests.map((request) =>
      normalizeRequest(request, projectMap, false)
    );
  }, [sentRequests, projectMap]);

  const incoming = incomingRequests;

  const accepted = sent.filter(
    (request) => request.status === "accepted"
  );

  const pendingSent = sent.filter(
    (request) => request.status === "pending"
  );

  const handleAccept = async (request) => {
    try {
      await acceptJoinRequest(request._id);

      setIncomingRequests((prev) =>
        prev.filter(
          (item) => item._id !== request._id
        )
      );

      // Refresh teams so the newly accepted member appears
      const teamResponse = await getProjectTeam(
        request.projectId
      );

      const members =
        teamResponse.data.team?.members ||
        teamResponse.data.members ||
        [];

      setTeams((prev) =>
        prev.map((team) =>
          String(team.projectId) ===
          String(request.projectId)
            ? { ...team, members }
            : team
        )
      );

      alert("Join request accepted!");
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Could not accept the request."
      );
    }
  };

  const handleReject = async (request) => {
    try {
      await rejectJoinRequest(request._id);

      setIncomingRequests((prev) =>
        prev.filter(
          (item) => item._id !== request._id
        )
      );

      alert("Request rejected.");
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Could not reject the request."
      );
    }
  };

  const handleSendMessage = (chatId, text) => {
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              messages: [
                ...chat.messages,
                {
                  sender: "You",
                  text,
                  time: getTime(),
                },
              ],
            }
          : chat
      )
    );
  };

  const counts = {
    sent: pendingSent.length,
    incoming: incoming.length,
    accepted: accepted.length,
    chats: chats.length,
  };

  const renderCards = (items, emptyText) => (
    <RequestList
      requests={items}
      emptyText={emptyText}
      onAccept={handleAccept}
      onReject={handleReject}
    />
  );

  const renderOverview = () => (
    <>
      <section className="community-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              INCOMING
            </span>
            <h2>Requests waiting for you</h2>
          </div>

          <button
            className="view-all-btn"
            onClick={() => setActiveTab("pending")}
          >
            View all →
          </button>
        </div>

        {renderCards(
          incoming.slice(0, 2),
          "No new requests at the moment."
        )}
      </section>

      <section className="community-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              OUTGOING
            </span>
            <h2>Requests you've sent</h2>
          </div>

          <button
            className="view-all-btn"
            onClick={() => setActiveTab("sent")}
          >
            View all →
          </button>
        </div>

        {renderCards(
          pendingSent.slice(0, 2),
          "You haven't sent any requests yet."
        )}
      </section>

      <section className="community-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              YOUR NETWORK
            </span>
            <h2>Accepted connections</h2>
          </div>

          <button
            className="view-all-btn"
            onClick={() => setActiveTab("accepted")}
          >
            View all →
          </button>
        </div>

        {renderCards(
          accepted.slice(0, 2),
          "Accepted teammates will appear here."
        )}
      </section>

      <section className="community-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              MESSAGING
            </span>
            <h2>Project group chats</h2>
          </div>

          <button
            className="view-all-btn"
            onClick={() => setActiveTab("chats")}
          >
            View all →
          </button>
        </div>

        <div className="chat-list">
          {chats.map((chat) => (
            <button
              className="chat-list-card"
              key={chat.id}
              onClick={() => {
                setActiveTab("chats");
                setSelectedChat(chat.id);
              }}
            >
              <div className="chat-list-icon">✦</div>

              <div className="chat-list-info">
                <h3>{chat.name}</h3>
                <p>{chat.members.length} team members</p>
              </div>
            </button>
          ))}
        </div>
      </section>
      {/* Community posts*/}
      <CommunityFeed/>
    </>
  );

  return (
    <div className="community-page">

      <Navbar />

      {/* COMMUNITY CONTENT */}

      <div className="community-container">
        <CommunityHero />

        <CommunityStats
          sent={pendingSent.length}
          incoming={incoming.length}
          accepted={accepted.length}
          chats={chats.length}
        />

        <CommunityTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          counts={counts}
        />

        {error && (
          <div className="community-error">
            {error}
          </div>
        )}

        {loading ? (
          <div className="community-loading">
            Loading Community...
          </div>
        ) : (
          <div className="community-content">
            {activeTab === "overview" &&
              renderOverview()}

            {activeTab === "sent" && (
              <section className="community-section">
                <div className="section-heading">
                  <div>
                    <span className="section-eyebrow">
                      OUTGOING
                    </span>
                    <h2>Requests you've sent</h2>
                  </div>
                </div>

                {renderCards(
                  sent,
                  "No outgoing requests."
                )}
              </section>
            )}

            {activeTab === "pending" && (
              <section className="community-section">
                <div className="section-heading">
                  <div>
                    <span className="section-eyebrow">
                      INCOMING
                    </span>

                    <h2>Pending requests</h2>

                    <p className="community-section-description">
                      Accept someone to add them to the
                      project team.
                    </p>
                  </div>
                </div>

                {renderCards(
                  incoming,
                  "You're all caught up."
                )}
              </section>
            )}

            {activeTab === "accepted" && (
              <section className="community-section">
                <div className="section-heading">
                  <div>
                    <span className="section-eyebrow">
                      YOUR NETWORK
                    </span>
                    <h2>Accepted connections</h2>
                  </div>
                </div>

                {renderCards(
                  accepted,
                  "No accepted connections yet."
                )}
              </section>
            )}

            {activeTab === "chats" && (
              <section className="community-section chat-layout">
                <ChatList
                  chats={chats}
                  selectedChat={selectedChat}
                  onSelect={setSelectedChat}
                />

                <ChatWindow
                  chat={chats.find(
                    (chat) =>
                      chat.id === selectedChat
                  )}
                  onSend={handleSendMessage}
                />
              </section>
            )}
          </div>
        )}

        <TeamMembersSection
          teams={teams}
          loading={loadingTeams}
        />
      </div>
    </div>
  );
}
