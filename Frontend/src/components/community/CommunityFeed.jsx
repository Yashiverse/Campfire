import { useEffect, useState } from "react";
import {
  getCommunityPosts,
  createCommunityPost,
  updateCommunityPost,
  deleteCommunityPost,
} from "../../api/communityApi";

const categories = ["discussion", "idea", "help", "showcase"];

function getCurrentUserId() {
  try {
    const token = localStorage.getItem("token");
    if (!token) return null;

    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload._id || payload.id || payload.userId || payload.sub || null;
  } catch {
    return null;
  }
}

function getAuthorId(post) {
  if (!post.author) return null;
  if (typeof post.author === "string") return post.author;
  return post.author._id || post.author.id || null;
}

function formatDate(date) {
  if (!date) return "";
  return new Date(date).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getAuthorLabel(post) {
  if (post.author?.name) return post.author.name;
  if (post.author?.username) return post.author.username;

  const id = getAuthorId(post);
  return id ? `Member ${id.slice(-6)}` : "Campfire Member";
}

export default function CommunityFeed() {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("discussion");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [editingPost, setEditingPost] = useState(null);

  const currentUserId = getCurrentUserId();

  const loadPosts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getCommunityPosts();
      setPosts(response.data.posts || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Couldn't load community posts."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim()) {
      setError("Write something before posting.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      if (editingPost) {
        await updateCommunityPost(editingPost._id, content.trim(), category);
      } else {
        await createCommunityPost(content.trim(), category);
      }

      setContent("");
      setCategory("discussion");
      setEditingPost(null);
      await loadPosts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong while saving your post."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (post) => {
    setEditingPost(post);
    setContent(post.content);
    setCategory(post.category || "discussion");
    setError("");

    document
      .getElementById("community-post-composer")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingPost(null);
    setContent("");
    setCategory("discussion");
    setError("");
  };

  const handleDelete = async (postId) => {
    const confirmed = window.confirm("Delete this post permanently?");
    if (!confirmed) return;

    try {
      setError("");
      await deleteCommunityPost(postId);
      setPosts((prev) => prev.filter((post) => post._id !== postId));
    } catch (err) {
      setError(
        err.response?.data?.message || "Couldn't delete this post."
      );
    }
  };

  return (
    <section className="community-feed-section">
      <div className="community-feed-heading">
        <div>
          <span className="community-feed-eyebrow">THE COMMUNITY</span>
          <h2>Community Feed</h2>
          <p>Ideas, questions, progress and conversations.</p>
        </div>

        <button
          className="community-refresh-btn"
          onClick={loadPosts}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      <form
        id="community-post-composer"
        className="community-post-composer"
        onSubmit={handleSubmit}
      >
        <div className="composer-top">
          <div className="composer-avatar">✦</div>
          <div>
            <h3>{editingPost ? "Edit your post" : "Share with the community"}</h3>
            <p>
              {editingPost
                ? "Make changes to your post."
                : "What's on your mind?"}
            </p>
          </div>
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share an idea, ask for help, show what you're building..."
          maxLength={2000}
          rows={5}
        />

        <div className="composer-footer">
          <div className="composer-controls">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </option>
              ))}
            </select>

            <span className="character-count">{content.length}/2000</span>
          </div>

          <div className="composer-buttons">
            {editingPost && (
              <button
                type="button"
                className="composer-cancel-btn"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              className="composer-submit-btn"
              disabled={submitting || !content.trim()}
            >
              {submitting
                ? "Saving..."
                : editingPost
                  ? "Save Changes"
                  : "Publish Post"}
            </button>
          </div>
        </div>
      </form>

      {error && <div className="community-feed-error">{error}</div>}

      <div className="community-feed-list">
        {loading ? (
          <div className="community-feed-loading">Loading community...</div>
        ) : posts.length === 0 ? (
          <div className="community-feed-empty">
            <span>✦</span>
            <h3>It's quiet here. For now.</h3>
            <p>Start the conversation with the first post.</p>
          </div>
        ) : (
          posts.map((post) => {
            const authorId = getAuthorId(post);
            const isOwner =
              currentUserId &&
              authorId &&
              String(currentUserId) === String(authorId);

            return (
              <article className="community-feed-post" key={post._id}>
                <div className="feed-post-header">
                  <div className="feed-post-avatar">
                    {getAuthorLabel(post).charAt(0).toUpperCase()}
                  </div>

                  <div className="feed-post-author">
                    <h3>{getAuthorLabel(post)}</h3>
                    <span>{formatDate(post.createdAt)}</span>
                  </div>

                  <span className={`feed-post-category ${post.category}`}>
                    {post.category || "discussion"}
                  </span>
                </div>

                <p className="feed-post-content">{post.content}</p>

                {isOwner && (
                  <div className="feed-post-actions">
                    <button onClick={() => handleEdit(post)}>Edit</button>
                    <button
                      className="feed-delete-btn"
                      onClick={() => handleDelete(post._id)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}