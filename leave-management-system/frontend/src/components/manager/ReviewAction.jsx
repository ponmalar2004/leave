import React, { useState } from 'react';
import './ReviewAction.css';

const ReviewAction = () => {
  const [comment, setComment] = useState("");

  const handleAction = (decision) => {
    // For now, this just shows an alert. 
    // Later, this will send data to your "node server.js"
    alert(`Decision: ${decision}\nComment: ${comment}`);
  };

  return (
    <div className="review-container">
      <h3>Review Decision</h3>
      <p>Select an action for the selected leave request:</p>
      
      <textarea 
        placeholder="Add manager remarks here..."
        className="review-textarea"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />

      <div className="review-actions">
        <button 
          onClick={() => handleAction('Approved')}
          className="btn-approve"
        >
          Approve
        </button>
        <button 
          onClick={() => handleAction('Rejected')}
          className="btn-reject"
        >
          Reject
        </button>
      </div>
    </div>
  );
};

export default ReviewAction;
