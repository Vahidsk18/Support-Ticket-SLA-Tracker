import { useState } from "react";
import { gql } from "graphql-request";
import { graphqlClient } from "../lib/graphql";

const ADD_COMMENT = gql`
  mutation AddComment(
    $ticketId: ID!
    $content: String!
  ) {
    addComment(
      ticketId: $ticketId
      content: $content
    ) {
      id
      content
      createdAt
      author {
        id
        name
        email
        role
      }
    }
  }
`;

interface AddCommentResponse {
  addComment: {
    id: string;
    content: string;
    createdAt: string;
    author: {
      id: string;
      name: string;
      email: string;
      role: string;
    };
  };
}

interface AddCommentProps {
  ticketId: string;
  onCommentAdded: () => void;
}

function AddComment({
  ticketId,
  onCommentAdded
}: AddCommentProps) {
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async () => {
    if (!content.trim()) {
      setMessage("Comment cannot be empty.");
      return;
    }

    try {
      setMessage("");

      await graphqlClient.request<AddCommentResponse>(
        ADD_COMMENT,
        {
          ticketId,
          content: content.trim()
        }
      );

      setContent("");
      setMessage("Comment added successfully.");

      onCommentAdded();
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : "Failed to add comment"
      );
    }
  };

  return (
    <div>
      <h3>Add Comment</h3>

      <textarea
        placeholder="Write a comment..."
        value={content}
        onChange={(event) =>
          setContent(event.target.value)
        }
      />

      <br />

      <button onClick={handleSubmit}>
        Add Comment
      </button>

      {message && <p>{message}</p>}
    </div>
  );
}

export default AddComment;