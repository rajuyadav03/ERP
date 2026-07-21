import React from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  max?: number;
  size?: number;
}

const StarRating: React.FC<StarRatingProps> = ({ rating, max = 5, size = 16 }) => {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }, (_, i) => (
        <Star
          key={i}
          size={size}
          className={i < rating ? 'text-warning fill-warning' : 'text-muted-foreground/30'}
        />
      ))}
    </div>
  );
};

export default StarRating;
