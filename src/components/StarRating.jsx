import React from 'react';
import './StarRating.css';

function StarRating({ rating, onRatingChange, interactive = false, size = 'medium' }) {
  const stars = [1, 2, 3, 4, 5];

  const handleClick = (starValue) => {
    if (interactive && onRatingChange) {
      onRatingChange(starValue);
    }
  };

  const handleMouseEnter = (starValue) => {
    if (interactive && onRatingChange) {
      onRatingChange(starValue);
    }
  };

  const handleMouseLeave = () => {
    if (interactive && onRatingChange) {
      onRatingChange(rating);
    }
  };

  return (
    <div className={`star-rating star-rating-${size}`}>
      {stars.map((star) => (
        <span
          key={star}
          className={`star ${star <= rating ? 'filled' : ''} ${interactive ? 'interactive' : ''}`}
          onClick={() => handleClick(star)}
          onMouseEnter={() => handleMouseEnter(star)}
          onMouseLeave={handleMouseLeave}
        >
          ★
        </span>
      ))}
    </div>
  );
}

export default StarRating;
